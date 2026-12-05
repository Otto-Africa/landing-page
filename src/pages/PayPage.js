import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import SEO from "../components/SEO";
import GetScanCta from "../components/GetScanCta";
import PayShell from "../components/pay/PayShell";
import PaymentResult from "../components/pay/PaymentResult";
import CollectCheckout from "../components/pay/CollectCheckout";
import AmountEntry from "../components/pay/AmountEntry";
import {
  attemptOpenCustomerApp,
  buildPayDeepLink,
  getDeviceOS,
} from "../utils/openCustomerApp";
import {
  fetchCollectSummary,
  formatGhsMinor,
  newIdempotencyKey,
  resolveMerchantPayKey,
  startMerchantCollect,
} from "../utils/collectDirectDebitApi";

const ANDROID_PACKAGE = "com.otto.customer";

function formatWhen(iso) {
  return new Date(iso).toLocaleString("en-GB", {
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

/** Android: opens Scan at this pay link if installed, else Chrome comes back with ?web=1. */
function androidIntentUrl(deepLink) {
  const rest = deepLink.replace(/^scanafrica:\/\//, "");
  return (
    `intent://${rest}#Intent;scheme=scanafrica;package=${ANDROID_PACKAGE};` +
    `S.browser_fallback_url=${encodeURIComponent(webFallbackUrl())};end`
  );
}

/** "Open in Scan" for people who have the app; the web checkout is for those who don't. */
function useOpenInApp(deepLink, readyForAndroid) {
  const os = useMemo(() => getDeviceOS(), []);
  const [searchParams] = useSearchParams();
  const tried = useRef(false);
  const onPhone = os === "ios" || os === "android";

  // Android: hand straight to Scan once. Without it, Chrome comes back here
  // with ?web=1 and the payer pays on the web.
  useEffect(() => {
    if (os !== "android" || tried.current || !deepLink || !readyForAndroid) return;
    if (searchParams.get("web") === "1") return;
    tried.current = true;
    window.location.href = androidIntentUrl(deepLink);
  }, [deepLink, os, readyForAndroid, searchParams]);

  const open = useCallback(() => {
    if (!deepLink) return;
    if (os === "android") {
      window.location.href = androidIntentUrl(deepLink);
      return;
    }
    attemptOpenCustomerApp({ deepLink, onFallback: () => {} });
  }, [deepLink, os]);

  return { onPhone, open };
}

const OpenInScan = ({ onPhone, open }) =>
  onPhone ? (
    <button type="button" className="pay-btn secondary pay-open-app" onClick={open}>
      Have Scan? Open in the app
    </button>
  ) : null;

/** Pays a collect (col_…): an invoice link, a live amount QR, or one this page just opened. */
const CollectPay = ({ qrId, collectId }) => {
  const [summary, setSummary] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [paid, setPaid] = useState(null);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setSummary(await fetchCollectSummary(collectId));
    } catch (err) {
      setLoadError(
        err instanceof Error && /not found/i.test(err.message)
          ? "This payment link isn't valid. Ask for a new one."
          : "We couldn't load this payment. Check your connection and try again.",
      );
    }
  }, [collectId]);

  useEffect(() => {
    load();
  }, [load]);

  const open = summary?.status === "awaiting_payment" && !summary?.approval_required;
  const deepLink = useMemo(
    () => buildPayDeepLink(qrId || collectId, "", collectId),
    [collectId, qrId],
  );
  const app = useOpenInApp(deepLink, Boolean(open));

  const payee = summary?.merchant_name || "the shop";
  const amount = formatGhsMinor(
    summary?.post_discount_amount_minor ?? summary?.amount_minor,
  );
  const extraRows = summary?.invoice_number ? [["Invoice", summary.invoice_number]] : [];
  const seo = (
    <SEO
      title={`Pay ${summary?.merchant_name || ""} – Scan Africa`.replace("Pay  –", "Pay –")}
      description="Pay with mobile money or a debit card. No Scan account needed."
      keywords="pay, Scan, mobile money, card, Ghana"
      url={`https://ottoafrica.com/pay/${qrId || ""}?c=${collectId}`}
      noindex
    />
  );

  if (loadError) {
    return (
      <PayShell>
        {seo}
        <PaymentResult tone="failed" headline="Payment not available" detail={loadError}>
          <button type="button" className="pay-btn secondary" onClick={load}>
            Try again
          </button>
        </PaymentResult>
      </PayShell>
    );
  }

  if (!summary) {
    return (
      <PayShell>
        {seo}
        <div className="pay-loading" role="status" aria-label="Loading">
          <span className="pay-spinner" />
        </div>
      </PayShell>
    );
  }

  if (paid) {
    return (
      <PayShell>
        {seo}
        <PaymentResult
          tone="success"
          headline="Payment sent"
          detail={
            <>
              You paid <strong>{payee}</strong> {amount}. They've been told.
            </>
          }
          rows={[
            ["Amount", amount],
            ["To", payee],
            ...extraRows,
            ["Paid with", paid.label],
            ["Date", formatWhen(paid.at)],
          ].filter(([, v]) => v)}
        />
        <GetScanCta />
      </PayShell>
    );
  }

  // Only an open request sends the payer to the app; a closed one says so below.
  if (summary.approval_required && summary.status === "awaiting_payment") {
    return (
      <PayShell>
        {seo}
        <PaymentResult
          tone="pending"
          headline="Pay this in the Scan app"
          detail={
            <>
              {payee} sent this request to a Scan account. Open it from your
              payment requests in Scan to pay {amount}.
            </>
          }
        >
          <OpenInScan {...app} />
        </PaymentResult>
        <GetScanCta title="Don't have Scan?" />
      </PayShell>
    );
  }

  if (summary.status === "paid") {
    return (
      <PayShell>
        {seo}
        <PaymentResult
          tone="success"
          headline="Already paid"
          detail={<>This payment to {payee} is already paid. You don't need to pay again.</>}
          rows={[["Amount", amount], ["To", payee], ...extraRows].filter(([, v]) => v)}
        />
        <GetScanCta />
      </PayShell>
    );
  }

  if (!open || !summary.methods?.length) {
    return (
      <PayShell>
        {seo}
        <PaymentResult
          tone="pending"
          headline="Nothing to pay"
          detail={<>This payment to {payee} was closed or has expired. Ask them for a new link.</>}
        />
        <GetScanCta />
      </PayShell>
    );
  }

  return (
    <PayShell>
      {seo}
      {!busy && (
        <section className="pay-request" aria-label="Payment">
          <p className="pay-request-asker">
            Pay <strong>{payee}</strong>
          </p>
          {amount && <p className="pay-request-amount">{amount}</p>}
          {summary.invoice_number && (
            <p className="pay-request-for">Invoice {summary.invoice_number}</p>
          )}
          {summary.customer_note && (
            <p className="pay-request-note">“{summary.customer_note}”</p>
          )}
        </section>
      )}
      <CollectCheckout
        collectId={collectId}
        payeeName={payee}
        amountDisplay={amount}
        methods={summary.methods}
        extraRows={extraRows}
        fineprint={`No Scan account needed. The money goes straight to ${payee}.`}
        onPaid={(how) => setPaid({ ...how, at: new Date().toISOString() })}
        onBusyChange={setBusy}
      />
      {!busy && <OpenInScan {...app} />}
    </PayShell>
  );
};

/** A shop's counter QR (/pay/{tag}): who is paid, how much, then the checkout. */
const ShopQrPay = ({ qrId, amountParam, onCollect }) => {
  const [shop, setShop] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [startError, setStartError] = useState("");
  const keyRef = useRef(newIdempotencyKey());

  const load = useCallback(async () => {
    setLoadError("");
    try {
      const data = await resolveMerchantPayKey(qrId);
      if (data.kind === "collect") {
        onCollect(data.collect_public_id);
        return;
      }
      setShop(data);
    } catch (err) {
      setLoadError(
        err.status === 404 || err.status === 422
          ? "This QR code isn't available. Ask the shop for a new one."
          : "We couldn't load this shop. Check your connection and try again.",
      );
    }
  }, [onCollect, qrId]);

  useEffect(() => {
    load();
  }, [load]);

  const deepLink = useMemo(() => buildPayDeepLink(qrId, amountParam, ""), [amountParam, qrId]);
  const app = useOpenInApp(deepLink, Boolean(shop?.can_pay));

  const start = async (amountMinor) => {
    setSubmitting(true);
    setStartError("");
    try {
      const created = await startMerchantCollect(qrId, amountMinor, keyRef.current);
      onCollect(created.collect_public_id, (amountMinor / 100).toFixed(2));
    } catch (err) {
      keyRef.current = newIdempotencyKey();
      setStartError(err.message);
      setSubmitting(false);
    }
  };

  const seo = (
    <SEO
      title={`Pay ${shop?.merchant_name || "with Scan"} – Scan Africa`}
      description="Pay this shop with mobile money or a debit card. No Scan account needed."
      keywords="pay, Scan, QR, mobile money, card, Ghana"
      url={`https://ottoafrica.com/pay/${qrId || ""}`}
      noindex
    />
  );

  if (loadError) {
    return (
      <PayShell>
        {seo}
        <PaymentResult tone="failed" headline="Shop not available" detail={loadError}>
          <button type="button" className="pay-btn secondary" onClick={load}>
            Try again
          </button>
        </PaymentResult>
      </PayShell>
    );
  }

  if (!shop) {
    return (
      <PayShell>
        {seo}
        <div className="pay-loading" role="status" aria-label="Loading">
          <span className="pay-spinner" />
        </div>
      </PayShell>
    );
  }

  const header = (
    <section className="pay-request" aria-label="Shop">
      {shop.logo_url && <img className="pay-request-logo" src={shop.logo_url} alt="" />}
      <p className="pay-request-asker">
        Pay <strong>{shop.merchant_name}</strong>
      </p>
      {shop.amount_minor && <p className="pay-request-amount">{formatGhsMinor(shop.amount_minor)}</p>}
    </section>
  );

  if (!shop.can_pay) {
    return (
      <PayShell>
        {seo}
        {header}
        <PaymentResult
          tone="pending"
          headline="Can't pay this shop here yet"
          detail={`${shop.merchant_name} can't take payments on the web right now. Pay them another way, or ask them for help.`}
        />
      </PayShell>
    );
  }

  return (
    <PayShell>
      {seo}
      {header}
      {shop.amount_minor ? (
        <div className="pay-step">
          {startError && (
            <p className="pay-error" role="alert">
              {startError}
            </p>
          )}
          <button
            type="button"
            className="pay-btn primary"
            disabled={submitting}
            onClick={() => start(shop.amount_minor)}
          >
            {submitting ? "One moment…" : `Continue with ${formatGhsMinor(shop.amount_minor)}`}
          </button>
        </div>
      ) : (
        <AmountEntry
          maxMinor={shop.max_amount_minor}
          submitting={submitting}
          error={startError}
          onSubmit={(minor) => start(minor)}
        />
      )}
      <OpenInScan {...app} />
    </PayShell>
  );
};

/**
 * Pay page: ottoafrica.com/pay/{tag}[?c=col_…].
 *
 * With a collect id it pays that collect (an invoice, a payment link, a live
 * amount QR). Without one it is a shop's counter QR: the payer types the
 * amount and this opens a collect for it. Either way the payer picks mobile
 * money or debit card; no Scan account is needed.
 */
const PayPage = () => {
  const { qrId = "" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const collectId = searchParams.get("c") || searchParams.get("intent") || "";
  const amountParam = searchParams.get("amount") || "";

  const onCollect = useCallback(
    (id, amount) => {
      const next = new URLSearchParams(searchParams);
      next.set("c", id);
      if (amount) next.set("amount", amount);
      // Back from the card page or a reload returns to this payment.
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  if (collectId) return <CollectPay key={collectId} qrId={qrId} collectId={collectId} />;
  return <ShopQrPay qrId={qrId} amountParam={amountParam} onCollect={onCollect} />;
};

export default PayPage;
