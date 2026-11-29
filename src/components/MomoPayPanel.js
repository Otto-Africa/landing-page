import React, { useCallback, useEffect, useRef, useState } from "react";
import PaymentResult from "./pay/PaymentResult";
import {
  cancelDirectDebit,
  detectGhanaNetwork,
  fetchDirectDebitStatus,
  GH_NETWORKS,
  initiateDirectDebit,
  maskPhone,
  newIdempotencyKey,
} from "../utils/collectDirectDebitApi";
import "./pay/pay.css";

const POLL_MS = 4000;
const POLL_MAX = 30;

const NETWORK_LOGO = {
  MTN: "/img/pay/mtn.png",
  VOD: "/img/pay/telecel.png",
  AT: "/img/pay/airtel.png",
};

/**
 * Pay a collect with mobile money, no Scan account needed: number and
 * network → confirm → approve the prompt on the phone. Shared by merchant
 * collects (/pay) and customer collects (/split). The page shows the paid
 * screen: this calls [onPaid] with what was used.
 *
 * @param {object} props
 * @param {string} props.collectId collect public id (col_…)
 * @param {string} props.payeeName who receives the money
 * @param {string|null} props.amountDisplay e.g. "GHS 30.00"
 * @param {Array<[string, string]>} [props.extraRows] confirm rows before Amount
 * @param {(paid: {method: "MOMO", label: string}) => void} props.onPaid
 * @param {(busy: boolean) => void} [props.onBusyChange] true while a result screen shows
 */
const MomoPayPanel = ({
  collectId,
  payeeName,
  amountDisplay,
  extraRows = [],
  onPaid,
  onBusyChange,
}) => {
  const [phone, setPhone] = useState("");
  const [network, setNetwork] = useState("");
  const [payPhase, setPayPhase] = useState("entry");
  const [debitRequestId, setDebitRequestId] = useState("");
  const [payError, setPayError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const idempotencyRef = useRef("");
  const pollRef = useRef(null);

  useEffect(() => {
    onBusyChange?.(payPhase === "waiting" || payPhase === "failed");
  }, [onBusyChange, payPhase]);

  const networkLabel =
    GH_NETWORKS.find((n) => n.code === network)?.label || network;
  const paidWith = `${networkLabel} ${maskPhone(phone)}`;

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => stopPolling, [stopPolling]);

  const fail = useCallback(
    (message) => {
      stopPolling();
      setPayPhase("failed");
      setPayError(message);
    },
    [stopPolling],
  );

  const startPolling = useCallback(
    (requestId) => {
      stopPolling();
      let attempts = 0;
      pollRef.current = setInterval(async () => {
        attempts += 1;
        if (attempts > POLL_MAX) {
          fail("We didn't get your approval in time. No money was taken.");
          return;
        }
        try {
          const status = await fetchDirectDebitStatus(collectId, requestId);
          if (status.status === "approved") {
            stopPolling();
            onPaid({ method: "MOMO", label: paidWith });
          } else if (status.status === "declined" || status.status === "failed") {
            fail(status.reason || "Payment was not approved. No money was taken.");
          } else if (status.status === "expired") {
            fail("The prompt expired before it was approved. No money was taken.");
          }
        } catch (_) {
          // keep polling
        }
      }, POLL_MS);
    },
    [collectId, fail, onPaid, paidWith, stopPolling],
  );

  const onPhoneChange = (value) => {
    setPhone(value);
    const detected = detectGhanaNetwork(value);
    if (detected) setNetwork(detected);
  };

  const handleEntryContinue = (e) => {
    e.preventDefault();
    if (!phone.trim() || !network) return;
    setPayError("");
    setPayPhase("confirm");
  };

  const handleConfirmPay = async () => {
    setSubmitting(true);
    setPayError("");
    if (!idempotencyRef.current) idempotencyRef.current = newIdempotencyKey();
    try {
      const result = await initiateDirectDebit(
        collectId,
        phone.trim(),
        network,
        idempotencyRef.current,
      );
      setDebitRequestId(result.debitRequestId);
      if (result.status === "approved") {
        onPaid({ method: "MOMO", label: paidWith });
        return;
      }
      setPayPhase("waiting");
      startPolling(result.debitRequestId);
    } catch (err) {
      // A new key next time: this attempt may have been refused for good.
      idempotencyRef.current = "";
      setPayError(
        err instanceof Error
          ? err.message
          : "We could not start the payment. Check your number and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelWaiting = async () => {
    stopPolling();
    if (debitRequestId) {
      try {
        await cancelDirectDebit(collectId, debitRequestId);
      } catch (_) {}
    }
    setPayPhase("entry");
    idempotencyRef.current = newIdempotencyKey();
  };

  if (payPhase === "waiting") {
    return (
      <PaymentResult
        tone="pending"
        headline="Check your phone"
        detail={
          <>
            Approve <strong>{amountDisplay}</strong> to {payeeName} when the{" "}
            {networkLabel} prompt appears on {maskPhone(phone)}.
          </>
        }
      >
        <p className="pay-hint">Keep this page open. It updates by itself.</p>
        <button type="button" className="pay-btn ghost" onClick={handleCancelWaiting}>
          Cancel payment
        </button>
      </PaymentResult>
    );
  }

  if (payPhase === "failed") {
    return (
      <PaymentResult tone="failed" headline="Payment not completed" detail={payError}>
        <button
          type="button"
          className="pay-btn primary"
          onClick={() => {
            setPayPhase("entry");
            setPayError("");
            idempotencyRef.current = newIdempotencyKey();
          }}
        >
          Try again
        </button>
      </PaymentResult>
    );
  }

  if (payPhase === "confirm") {
    return (
      <div className="pay-step">
        <h2 className="pay-step-title">Confirm and send the prompt</h2>
        <dl className="pay-summary">
          <div className="pay-summary-row">
            <dt>To</dt>
            <dd>{payeeName}</dd>
          </div>
          {extraRows.map(([label, value]) => (
            <div className="pay-summary-row" key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          {amountDisplay && (
            <div className="pay-summary-row">
              <dt>Amount</dt>
              <dd>{amountDisplay}</dd>
            </div>
          )}
          <div className="pay-summary-row">
            <dt>Pay from</dt>
            <dd className="pay-with">
              {NETWORK_LOGO[network] && <img src={NETWORK_LOGO[network]} alt="" />}
              {paidWith}
            </dd>
          </div>
        </dl>
        <p className="pay-hint">
          {networkLabel} will send a prompt to this number. Enter your MoMo PIN
          there to pay.
        </p>
        {payError && <p className="pay-error" role="alert">{payError}</p>}
        <button
          type="button"
          className="pay-btn primary"
          disabled={submitting}
          onClick={handleConfirmPay}
        >
          {submitting ? "Sending prompt…" : `Pay ${amountDisplay || ""}`.trim()}
        </button>
        <button
          type="button"
          className="pay-btn ghost"
          disabled={submitting}
          onClick={() => {
            setPayPhase("entry");
            setPayError("");
          }}
        >
          Change number
        </button>
      </div>
    );
  }

  return (
    <form className="pay-step" onSubmit={handleEntryContinue}>
      <h2 className="pay-step-title">Your mobile money number</h2>
      <label className="pay-label" htmlFor="pay-phone">
        Number
      </label>
      <input
        id="pay-phone"
        className="pay-input"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="024 000 0000"
        value={phone}
        onChange={(ev) => onPhoneChange(ev.target.value)}
        required
      />
      <p className="pay-label">Network</p>
      <div className="pay-networks">
        {GH_NETWORKS.map((n) => (
          <button
            key={n.code}
            type="button"
            aria-pressed={network === n.code}
            className={`pay-network${network === n.code ? " selected" : ""}`}
            onClick={() => setNetwork(n.code)}
          >
            {NETWORK_LOGO[n.code] && <img src={NETWORK_LOGO[n.code]} alt="" />}
            {n.label}
          </button>
        ))}
      </div>
      {payError && <p className="pay-error" role="alert">{payError}</p>}
      <button
        type="submit"
        className="pay-btn primary"
        disabled={!phone.trim() || !network}
      >
        Continue
      </button>
    </form>
  );
};

export default MomoPayPanel;
