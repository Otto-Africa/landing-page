import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import SEO from "../components/SEO";
import ScanIcon from "../components/ScanIcon";
import MomoPayPanel from "../components/MomoPayPanel";
import GetScanCta from "../components/GetScanCta";
import PayShell from "../components/pay/PayShell";
import PaymentResult from "../components/pay/PaymentResult";
import {
  attemptOpenCustomerApp,
  buildPayDeepLink,
  getDeviceOS,
  getStoreUrlForOS,
  isMobileDevice,
  redirectToStoreForDevice,
} from "../utils/openCustomerApp";
import {
  CUSTOMER_ANDROID_APP_URL,
  CUSTOMER_IOS_APP_URL,
} from "../utils/customerAppStoreUrls";
import { fetchCollectSummary } from "../utils/collectDirectDebitApi";
import "./GiftCardShare.css";

/**
 * Pay Page.
 * Route-level components compose shared UI primitives so merchant workflows stay consistent across the portal.
 */
const PayPage = () => {
  const { qrId } = useParams();
  const [searchParams] = useSearchParams();
  const amount = searchParams.get("amount") || "";
  const collectId = searchParams.get("c") || "";

  const [phase, setPhase] = useState(collectId ? "web-pay" : "opening");
  const cleanupRef = useRef(null);

  const [summary, setSummary] = useState(null);
  const [summaryError, setSummaryError] = useState("");
  const [busy, setBusy] = useState(false);
  const [paid, setPaid] = useState(null);

  const deviceOS = useMemo(() => getDeviceOS(), []);
  const isMobile = isMobileDevice();

  const deepLink = useMemo(
    () => (qrId ? buildPayDeepLink(qrId, amount, collectId) : ""),
    [qrId, amount, collectId],
  );

  const storeUrl = getStoreUrlForOS(deviceOS);

  const amountMinor =
    summary?.post_discount_amount_minor ?? summary?.amount_minor;
  const amountDisplay = amountMinor
    ? `GHS ${(Number(amountMinor) / 100).toLocaleString("en-US", {
        minimumFractionDigits: 2,
      })}`
    : amount
      ? `GHS ${Number(amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}`
      : null;

  useEffect(() => {
    if (!collectId) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchCollectSummary(collectId);
        if (!cancelled) {
          setSummary(data);
          if (data.status && data.status !== "awaiting_payment") {
            setSummaryError(
              "This payment has already been completed or closed.",
            );
          }
        }
      } catch (err) {
        if (!cancelled) {
          setSummaryError(
            err instanceof Error
              ? err.message
              : "Could not load payment details",
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [collectId]);

  useEffect(() => {
    if (collectId) return undefined;
    if (!isMobile || !qrId || !deepLink) {
      setPhase("desktop");
      return undefined;
    }

    cleanupRef.current = attemptOpenCustomerApp({
      deepLink,
      onAppOpened: () => setPhase("opening"),
      onFallback: () => {
        setPhase("store");
        window.setTimeout(() => redirectToStoreForDevice(), 1200);
      },
    });

    return () => cleanupRef.current?.();
  }, [collectId, deepLink, isMobile, qrId]);

  const retryOpenApp = () => {
    if (!deepLink) return;
    cleanupRef.current?.();
    setPhase("opening");
    cleanupRef.current = attemptOpenCustomerApp({
      deepLink,
      onAppOpened: () => setPhase("opening"),
      onFallback: () => {
        setPhase("store");
        window.setTimeout(() => redirectToStoreForDevice(), 1200);
      },
    });
  };

  const merchantName = summary?.merchant_name || "Merchant";

  if (collectId && phase === "web-pay") {
    const seo = (
      <SEO
        title={`Pay ${merchantName} – Scan Africa`}
        description="Pay with mobile money on Scan."
        keywords="pay, Scan, mobile money, Ghana"
        url={`https://ottoafrica.com/pay/${qrId || ""}?c=${collectId}`}
      />
    );

    if (paid) {
      return (
        <PayShell>
          {seo}
          <PaymentResult
            tone="success"
            headline="Payment sent"
            detail={
              <>
                You paid <strong>{merchantName}</strong>
                {amountDisplay ? ` ${amountDisplay}` : ""}. They've been told.
              </>
            }
            rows={[
              ["Amount", amountDisplay],
              ["To", merchantName],
              ["Paid with", paid.label],
              ["Date", new Date(paid.at).toLocaleString("en-GB", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })],
            ].filter(([, v]) => v)}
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
              Pay <strong>{merchantName}</strong>
            </p>
            {amountDisplay && <p className="pay-request-amount">{amountDisplay}</p>}
          </section>
        )}
        {summaryError && (
          <p className="pay-error" role="alert">
            {summaryError}
          </p>
        )}
        {!summaryError && !summary && (
          <div className="pay-loading" role="status" aria-label="Loading">
            <span className="pay-spinner" />
          </div>
        )}
        {!summaryError && summary && (
          <MomoPayPanel
            collectId={collectId}
            payeeName={merchantName}
            amountDisplay={amountDisplay}
            onPaid={(how) => setPaid({ ...how, at: new Date().toISOString() })}
            onBusyChange={setBusy}
          />
        )}
        {deepLink && isMobile && !busy && (
          <button
            type="button"
            className="pay-btn ghost"
            onClick={retryOpenApp}
          >
            Have Scan? Open in the app
          </button>
        )}
      </PayShell>
    );
  }

  if (phase === "opening" && isMobile && qrId) {
    return (
      <div className="gift-card-share-container">
        <div className="gift-card-share-content">
          <div className="gift-card-celebrate">💳</div>
          <div className="loading-spinner" />
          <h2>Opening Scan…</h2>
          <p>
            {amountDisplay
              ? `Taking you to pay ${amountDisplay}`
              : "Taking you to the app to complete your payment"}
          </p>
        </div>
      </div>
    );
  }

  if (phase === "store" && isMobile) {
    return (
      <>
        <SEO
          title="Pay with Scan – Scan Africa"
          description="Download Scan to complete your payment."
          keywords="pay, Scan, payment, Ghana"
          url={`https://ottoafrica.com/pay/${qrId || ""}${amount ? `?amount=${amount}` : ""}`}
        />
        <div className="gift-card-share-container">
          <div className="gift-card-share-content">
            <img
              src="/img/logos/Favicon - Black@4x-8.png"
              alt="Scan"
              className="gift-card-share-logo"
            />
            <h1>Get Scan to pay</h1>
            {amountDisplay && (
              <p className="gift-card-sender">Amount: {amountDisplay}</p>
            )}
            <p className="subhead">
              Scan isn&apos;t installed on this device. We&apos;re sending you
              to the {deviceOS === "ios" ? "App Store" : "Google Play"} to
              download it — then open this link again to pay.
            </p>
            <div className="download-section">
              <div className="download-primary">
                <a
                  href={storeUrl || CUSTOMER_IOS_APP_URL}
                  className="download-btn-primary"
                >
                  {deviceOS === "ios"
                    ? "Continue to App Store"
                    : "Continue to Google Play"}
                </a>
              </div>
              <button
                type="button"
                className="gift-card-try-app-btn"
                onClick={retryOpenApp}
              >
                Already installed? Open Scan
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title="Pay with Scan – Scan Africa"
        description="Complete your payment in the Scan app. Download Scan to pay with gift cards, mobile money, and more."
        keywords="pay, Scan, payment, scan to pay"
        url={`https://ottoafrica.com/pay/${qrId || ""}${amount ? `?amount=${amount}` : ""}`}
      />
      <div className="gift-card-share-container">
        <div className="gift-card-share-content">
          <img
            src="/img/logos/Favicon - Black@4x-8.png"
            alt="Scan"
            className="gift-card-share-logo"
          />
          <h1>Pay with Scan</h1>
          <p className="gift-card-sender">
            {amountDisplay
              ? `Amount: ${amountDisplay}`
              : "Scan to pay this merchant"}
          </p>
          <p className="subhead">
            Open the Scan app on your phone to choose your payment method and
            complete the payment.
          </p>

          <div className="benefits benefits-with-icons">
            <div className="benefit-item">
              <span className="benefit-icon" aria-hidden>
                <ScanIcon name="credit-card-outline" size={20} />
              </span>
              <span>
                <strong>Gift cards, mobile money & more</strong> – Choose how
                you pay
              </span>
            </div>
            <div className="benefit-item">
              <span className="benefit-icon" aria-hidden>
                <ScanIcon name="smartphone-outline" size={20} />
              </span>
              <span>
                <strong>Quick & secure</strong> – Pay in a few taps
              </span>
            </div>
            <div className="benefit-item">
              <span className="benefit-icon" aria-hidden>
                <ScanIcon name="shield-outline" size={20} />
              </span>
              <span>
                <strong>Safe</strong> – Your details stay protected
              </span>
            </div>
          </div>

          <div className="download-section">
            <div className="download-primary">
              <a
                href={CUSTOMER_IOS_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="download-btn-secondary"
              >
                Download for iOS
              </a>
              <a
                href={CUSTOMER_ANDROID_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="download-btn-secondary"
              >
                Download for Android
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PayPage;
