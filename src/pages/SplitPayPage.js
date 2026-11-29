import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import SEO from "../components/SEO";
import ScanIcon from "../components/ScanIcon";
import GetScanCta from "../components/GetScanCta";
import MomoPayPanel from "../components/MomoPayPanel";
import CardPayPanel from "../components/pay/CardPayPanel";
import MethodPicker from "../components/pay/MethodPicker";
import PayShell from "../components/pay/PayShell";
import PaymentResult from "../components/pay/PaymentResult";
import { attemptOpenCustomerApp, getDeviceOS } from "../utils/openCustomerApp";
import { fetchShare, formatGhs, startSharePayment } from "../utils/billSplitApi";

const ANDROID_PACKAGE = "com.otto.customer";

function initials(name) {
  const parts = String(name || "")
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "S";
  return (parts[0][0] + (parts[1]?.[0] || "")).toUpperCase();
}

function formatWhen(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** This page with ?web=1, where Android lands when Scan isn't installed. */
function webFallbackUrl() {
  const url = new URL(window.location.href);
  url.searchParams.set("web", "1");
  return url.toString();
}

/** Android: opens Scan if installed, else Chrome loads the fallback page. */
function androidIntentUrl(token) {
  return (
    `intent://split/${encodeURIComponent(token)}#Intent;scheme=scanafrica;` +
    `package=${ANDROID_PACKAGE};` +
    `S.browser_fallback_url=${encodeURIComponent(webFallbackUrl())};end`
  );
}

/**
 * Bill split share page: ottoafrica.com/split/{token}.
 *
 * Each friend gets their own link, so the page already knows whose share it
 * is. With Scan installed, the link opens the share in the app. Without it,
 * the friend picks mobile money or debit card and pays here; the money lands
 * in the Scan wallet of the person who asked.
 */
const SplitPayPage = () => {
  const { token: rawToken = "" } = useParams();
  const token = rawToken.toUpperCase();
  const [searchParams] = useSearchParams();
  const os = getDeviceOS();

  const [share, setShare] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [badLink, setBadLink] = useState(false);
  const [method, setMethod] = useState("");
  const [payment, setPayment] = useState(null);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState("");
  const [busy, setBusy] = useState(false);
  const [paid, setPaid] = useState(null);
  const triedApp = useRef(false);

  const load = useCallback(async () => {
    try {
      setShare(await fetchShare(token));
      setLoadError("");
    } catch (err) {
      setBadLink(err.status === 404);
      setLoadError(
        err.status === 404
          ? "This link isn't valid. Ask the person who sent it for a new one."
          : "We couldn't load this request. Check your connection and try again.",
      );
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  // Back from the card page (or a second tab): wait for the payment that's
  // already under way to finish.
  const waitingOnOther = share?.share.state === "PAYING" && !payment;
  useEffect(() => {
    if (!waitingOnOther) return undefined;
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [load, waitingOnOther]);

  // Android: hand straight to Scan once. If it isn't installed, Chrome comes
  // back here with ?web=1 and the friend pays on the web.
  useEffect(() => {
    if (os !== "android" || triedApp.current) return;
    if (searchParams.get("web") === "1") return;
    if (!share || share.share.state !== "OPEN") return;
    triedApp.current = true;
    window.location.href = androidIntentUrl(token);
  }, [os, searchParams, share, token]);

  const openInApp = () => {
    if (os === "android") {
      window.location.href = androidIntentUrl(token);
      return;
    }
    attemptOpenCustomerApp({
      deepLink: share?.app_link || `scanafrica://split/${token}`,
      onFallback: () => {},
    });
  };

  const pickMethod = async (picked) => {
    setStartError("");
    if (payment) {
      setMethod(picked);
      return;
    }
    setStarting(true);
    try {
      setPayment(await startSharePayment(token));
      setMethod(picked);
    } catch (err) {
      setStartError(err.message);
      load();
    } finally {
      setStarting(false);
    }
  };

  const onPaid = useCallback((how) => {
    setBusy(false);
    setPaid({ ...how, at: new Date().toISOString() });
  }, []);

  const seo = (
    <SEO
      title="Pay your share – Scan Africa"
      description="Pay your share of the bill with mobile money or card. No Scan account needed."
      keywords="split bill, pay, Scan, mobile money, card, Ghana"
      url={`https://ottoafrica.com/split/${token}`}
      noindex
    />
  );

  if (loadError) {
    return (
      <PayShell>
        {seo}
        <PaymentResult tone="failed" headline="Request not available" detail={loadError}>
          {!badLink && (
            <button type="button" className="pay-btn secondary" onClick={load}>
              Try again
            </button>
          )}
        </PaymentResult>
      </PayShell>
    );
  }

  if (!share) {
    return (
      <PayShell>
        {seo}
        <div className="pay-loading" role="status" aria-label="Loading">
          <span className="pay-spinner" />
        </div>
      </PayShell>
    );
  }

  const owner = share.owner_name;
  const amount = formatGhs(share.share.amount_minor);
  const forLine = `Your share of ${share.business_name}`;

  if (paid) {
    return (
      <PayShell>
        {seo}
        <PaymentResult
          tone="success"
          headline="Payment sent"
          detail={
            <>
              You paid <strong>{owner}</strong> {amount} for your share at{" "}
              {share.business_name}. We've let them know.
            </>
          }
          rows={[
            ["Amount", amount],
            ["To", owner],
            ["For", `Bill split · ${share.business_name}`],
            ["Paid with", paid.label],
            ["Date", formatWhen(paid.at)],
          ]}
        />
        <GetScanCta />
      </PayShell>
    );
  }

  const state = share.share.state;
  if (state === "PAID") {
    return (
      <PayShell>
        {seo}
        <PaymentResult
          tone="success"
          headline="Already paid"
          detail={
            <>
              Your share of {share.business_name} is paid. {owner} has the money.
            </>
          }
          rows={[
            ["Amount", amount],
            ["To", owner],
            ["Paid", formatWhen(share.share.paid_at)],
          ].filter(([, v]) => v)}
        />
        <GetScanCta />
      </PayShell>
    );
  }

  if (state === "CLOSED" || share.status !== "OPEN") {
    const cancelled = share.status === "CANCELLED";
    return (
      <PayShell>
        {seo}
        <PaymentResult
          tone="pending"
          headline={cancelled ? "Request cancelled" : "Nothing to pay"}
          detail={
            cancelled
              ? `${owner} cancelled this split, so you don't need to pay.`
              : `This split is closed. You don't need to pay ${owner} through this link.`
          }
        />
        <GetScanCta />
      </PayShell>
    );
  }

  if (state === "PAYING" && !payment) {
    return (
      <PayShell>
        {seo}
        <PaymentResult
          tone="pending"
          headline="Payment in progress"
          detail="A payment for this share has started. Finish it on your phone or the card page. This page updates by itself."
        >
          <button type="button" className="pay-btn primary" onClick={load}>
            Check again
          </button>
        </PaymentResult>
      </PayShell>
    );
  }

  const collector = payment?.collector_name || owner;

  return (
    <PayShell>
      {seo}
      {!busy && (
        <section className="pay-request" aria-label="Request">
          <div className="pay-request-avatar" aria-hidden="true">
            {initials(owner)}
          </div>
          <p className="pay-request-asker">
            <strong>{owner}</strong> asked you to pay
          </p>
          <p className="pay-request-amount">{amount}</p>
          <p className="pay-request-for">{forLine}</p>
          {share.note && <p className="pay-request-note">“{share.note}”</p>}
          <div className="pay-request-meta">
            <span>Total bill {formatGhs(share.total_minor)}</span>
            {share.expires_at && <span>Pay by {formatWhen(share.expires_at)}</span>}
          </div>
        </section>
      )}

      {!method && (
        <div className="pay-step">
          {(os === "ios" || os === "android") && (
            <>
              <button type="button" className="pay-btn primary" onClick={openInApp}>
                Open in Scan
              </button>
              <p className="pay-hint pay-or">No Scan? Pay here instead</p>
            </>
          )}
          <h2 className="pay-step-title">How do you want to pay?</h2>
          {startError && (
            <p className="pay-error" role="alert">
              {startError}
            </p>
          )}
          <div aria-busy={starting}>
            <MethodPicker methods={share.methods} onPick={pickMethod} disabled={starting} />
          </div>
          <p className="pay-hint pay-fineprint">
            No Scan account needed. The money goes to {owner}'s Scan wallet.
          </p>
        </div>
      )}

      {method && payment && (
        <>
          {!busy && (
            <button type="button" className="pay-back" onClick={() => setMethod("")}>
              <ScanIcon name="arrow-ios-back-outline" size={18} />
              Change payment method
            </button>
          )}
          {method === "MOMO" ? (
            <MomoPayPanel
              collectId={payment.collect_public_id}
              payeeName={collector}
              amountDisplay={amount}
              extraRows={[["For", `Bill split · ${share.business_name}`]]}
              onPaid={onPaid}
              onBusyChange={setBusy}
            />
          ) : (
            <CardPayPanel
              collectId={payment.collect_public_id}
              payeeName={collector}
              amountDisplay={amount}
              onPaid={onPaid}
              onBusyChange={setBusy}
            />
          )}
        </>
      )}
    </PayShell>
  );
};

export default SplitPayPage;
