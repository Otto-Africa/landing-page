import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import SEO from "../components/SEO";
import ScanIcon from "../components/ScanIcon";
import InviteArt from "../components/invite/InviteArt";
import { attemptOpenCustomerApp, getDeviceOS } from "../utils/openCustomerApp";
import {
  CUSTOMER_ANDROID_APP_URL,
  CUSTOMER_IOS_APP_URL,
} from "../utils/customerAppStoreUrls";
import "../components/pay/pay.css";
import "../components/invite/invite.css";

const STORAGE_REF = "scan_referral_code";
const STORAGE_CHANNEL = "scan_referral_channel";

/** White page with the Scan mark, like the app's own screens. */
const InviteShell = ({ children }) => (
  <div className="pay-page invite-page">
    <main className="pay-page-inner">
      <div className="pay-brand-bar">
        <img src="/img/logos/Favicon - Black@4x-8.png" alt="" />
        <span>Scan</span>
      </div>
      {children}
    </main>
  </div>
);

const STEPS = [
  {
    art: "invite",
    title: "Get Scan",
    text: "Download the app on your phone.",
  },
  {
    art: "joined",
    title: "Sign up with the code",
    text: "Enter it when you create your account, if it isn't filled in already.",
  },
  {
    art: "gift",
    title: "Pay, send and gift",
    text: "Pay shops and friends, buy gift cards and grow your money.",
  },
];

/**
 * /invite/:ref?channel=copy|whatsapp|system — a friend's Scan invite.
 * On a phone it tries the app first (scanafrica://referral?ref=), which keeps
 * the code for sign-up; the code is also shown large with Copy, for anyone
 * who installs from the store and types it in.
 */
const InviteReferralPage = () => {
  const { ref: refParam } = useParams();
  const [searchParams] = useSearchParams();
  const ref = useMemo(() => {
    try {
      return decodeURIComponent(refParam || "").trim();
    } catch {
      return (refParam || "").trim();
    }
  }, [refParam]);
  const channel = (searchParams.get("channel") || "").trim();

  const os = useMemo(getDeviceOS, []);
  const isPhone = os === "ios" || os === "android";
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef(null);

  const deepLink = useMemo(() => {
    if (!ref) return "";
    const q = new URLSearchParams({ ref });
    if (channel) q.set("channel", channel);
    return `scanafrica://referral?${q.toString()}`;
  }, [ref, channel]);

  // Keep the code for the rest of the visit, then hand over to the app once.
  useEffect(() => {
    if (!ref) return undefined;
    try {
      sessionStorage.setItem(STORAGE_REF, ref);
      if (channel) sessionStorage.setItem(STORAGE_CHANNEL, channel);
      else sessionStorage.removeItem(STORAGE_CHANNEL);
    } catch (_) {}
    if (!isPhone) return undefined;
    return attemptOpenCustomerApp({ deepLink });
  }, [ref, channel, isPhone, deepLink]);

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(ref);
    } catch (_) {
      return;
    }
    setCopied(true);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const pageUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://ottoafrica.com/invite/${encodeURIComponent(ref)}`;

  if (!ref) {
    return (
      <InviteShell>
        <section className="invite-hero">
          <InviteArt art="invite" />
          <h1>This invite link isn&apos;t complete</h1>
          <p>It&apos;s missing the invite code. Ask your friend to send it again.</p>
        </section>
        <a href="/" className="pay-btn secondary">
          Go to Scan
        </a>
      </InviteShell>
    );
  }

  const stores =
    os === "ios"
      ? [{ href: CUSTOMER_IOS_APP_URL, label: "Get Scan on the App Store" }]
      : os === "android"
        ? [{ href: CUSTOMER_ANDROID_APP_URL, label: "Get Scan on Google Play" }]
        : [
            { href: CUSTOMER_IOS_APP_URL, label: "Get Scan for iPhone" },
            { href: CUSTOMER_ANDROID_APP_URL, label: "Get Scan for Android" },
          ];

  return (
    <>
      <SEO
        title="You're invited to Scan | Scan Africa"
        description="A friend invited you to Scan. Download the app and sign up with their invite code."
        keywords="Scan, invite, referral, Ghana"
        url={pageUrl}
      />
      <InviteShell>
        <section className="invite-hero">
          <InviteArt art="invite" />
          <h1>You&apos;re invited to Scan</h1>
          <p>
            A friend wants you on Scan. Sign up with their invite code so
            they know you joined.
          </p>
        </section>

        <section className="invite-code-card" aria-label="Invite code">
          <div className="invite-code-text">
            <span className="invite-code-label">Invite code</span>
            <span className="invite-code" data-testid="invite-code">
              {ref}
            </span>
          </div>
          <button
            type="button"
            className="invite-copy"
            onClick={copyCode}
            aria-live="polite"
          >
            <ScanIcon
              name={copied ? "checkmark-outline" : "copy-outline"}
              size={16}
            />
            {copied ? "Copied" : "Copy"}
          </button>
        </section>

        <div className="invite-actions">
          {stores.map((store, i) => (
            <a
              key={store.href}
              href={store.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`pay-btn ${i === 0 ? "primary" : "secondary"}`}
            >
              {store.label}
            </a>
          ))}
          {isPhone && (
            <button
              type="button"
              className="pay-btn ghost"
              onClick={() => attemptOpenCustomerApp({ deepLink })}
            >
              I have Scan, open it
            </button>
          )}
        </div>

        <h2 className="invite-steps-title">How it works</h2>
        <ol className="invite-steps">
          {STEPS.map((step) => (
            <li key={step.title}>
              <InviteArt art={step.art} size={44} radius={12} inset={0.12} />
              <div>
                <strong>{step.title}</strong>
                <span>{step.text}</span>
              </div>
            </li>
          ))}
        </ol>
      </InviteShell>
    </>
  );
};

export default InviteReferralPage;
