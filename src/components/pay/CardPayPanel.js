import React, { useCallback, useEffect, useRef, useState } from "react";
import PaymentResult from "./PaymentResult";
import {
  cancelDirectDebit,
  fetchDirectDebitStatus,
  initiateCardPayment,
  newIdempotencyKey,
} from "../../utils/collectDirectDebitApi";
import "./pay.css";

const POLL_MS = 4000;
// Card checkout can take a while: about 15 minutes of polling.
const POLL_MAX = 225;

/**
 * Pay a customer's collect by debit card: the card form is FCL's hosted
 * checkout, opened in a new tab; this tab waits and shows the result.
 *
 * @param {object} props
 * @param {string} props.collectId
 * @param {string} props.payeeName
 * @param {string} props.amountDisplay
 * @param {(paid: {method: "CARD", label: string}) => void} props.onPaid
 * @param {(busy: boolean) => void} [props.onBusyChange] true while a result screen shows
 */
const CardPayPanel = ({ collectId, payeeName, amountDisplay, onPaid, onBusyChange }) => {
  const [phase, setPhase] = useState("start");
  const [checkoutUrl, setCheckoutUrl] = useState("");
  const [requestId, setRequestId] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const keyRef = useRef("");
  const pollRef = useRef(null);

  useEffect(() => {
    onBusyChange?.(phase === "waiting" || phase === "failed");
  }, [onBusyChange, phase]);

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
      setPhase("failed");
      setError(message);
    },
    [stopPolling],
  );

  const startPolling = useCallback(
    (id) => {
      stopPolling();
      let attempts = 0;
      pollRef.current = setInterval(async () => {
        attempts += 1;
        if (attempts > POLL_MAX) {
          fail("The card payment wasn't finished in time. No money was taken.");
          return;
        }
        try {
          const status = await fetchDirectDebitStatus(collectId, id);
          if (status.status === "approved") {
            stopPolling();
            onPaid({ method: "CARD", label: "Debit card" });
          } else if (["declined", "failed", "expired"].includes(status.status)) {
            fail(status.reason || "The card payment wasn't completed. No money was taken.");
          }
        } catch (_) {}
      }, POLL_MS);
    },
    [collectId, fail, onPaid, stopPolling],
  );

  const start = async () => {
    setSubmitting(true);
    setError("");
    // Open the tab inside the tap, or the browser blocks it; fill it after.
    const tab = window.open("", "_blank");
    if (!keyRef.current) keyRef.current = newIdempotencyKey();
    try {
      const result = await initiateCardPayment(collectId, keyRef.current);
      setRequestId(result.debitRequestId);
      setCheckoutUrl(result.checkoutUrl || "");
      if (result.status === "approved") {
        tab?.close();
        onPaid({ method: "CARD", label: "Debit card" });
        return;
      }
      if (result.checkoutUrl) {
        if (tab) tab.location.href = result.checkoutUrl;
        else window.location.href = result.checkoutUrl;
      } else tab?.close();
      setPhase("waiting");
      startPolling(result.debitRequestId);
    } catch (err) {
      tab?.close();
      keyRef.current = "";
      setError(err instanceof Error ? err.message : "Card payments are unavailable right now.");
    } finally {
      setSubmitting(false);
    }
  };

  const cancel = async () => {
    stopPolling();
    if (requestId) {
      try {
        await cancelDirectDebit(collectId, requestId);
      } catch (_) {}
    }
    keyRef.current = "";
    setPhase("start");
  };

  if (phase === "waiting") {
    return (
      <PaymentResult
        tone="pending"
        headline="Finish paying by card"
        detail={
          <>
            Enter your card on the secure payment page to pay{" "}
            <strong>{amountDisplay}</strong> to {payeeName}. This page updates
            when it's done.
          </>
        }
      >
        {checkoutUrl && (
          <a className="pay-btn primary" href={checkoutUrl} target="_blank" rel="noopener noreferrer">
            Open the payment page
          </a>
        )}
        <button type="button" className="pay-btn ghost" onClick={cancel}>
          Cancel payment
        </button>
      </PaymentResult>
    );
  }

  if (phase === "failed") {
    return (
      <PaymentResult tone="failed" headline="Payment not completed" detail={error}>
        <button
          type="button"
          className="pay-btn primary"
          onClick={() => {
            keyRef.current = "";
            setError("");
            setPhase("start");
          }}
        >
          Try again
        </button>
      </PaymentResult>
    );
  }

  return (
    <div className="pay-step">
      <h2 className="pay-step-title">Pay with your debit card</h2>
      <p className="pay-hint">
        We'll open a secure payment page from our banking partner, Forms
        Capital. Scan never sees your card number.
      </p>
      {error && <p className="pay-error" role="alert">{error}</p>}
      <button type="button" className="pay-btn primary" disabled={submitting} onClick={start}>
        {submitting ? "Opening…" : `Pay ${amountDisplay} by card`}
      </button>
    </div>
  );
};

export default CardPayPanel;
