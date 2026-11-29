import React from "react";
import { getDeviceOS } from "../utils/openCustomerApp";
import {
  CUSTOMER_ANDROID_APP_URL,
  CUSTOMER_IOS_APP_URL,
} from "../utils/customerAppStoreUrls";
import "./pay/pay.css";

/**
 * "Get Scan" after a web payment: no account was needed to pay, so this is
 * an offer, not a step. Phones get their own store; desktops get both.
 */
const GetScanCta = ({ title = "Next time, pay in a tap", text }) => {
  const os = getDeviceOS();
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
    <section className="pay-get-scan-card">
      <h2>{title}</h2>
      <p>
        {text ||
          "With Scan you can split bills, pay friends and shops, and request money in a few taps."}
      </p>
      {stores.map((store, i) => (
        <a
          key={store.href}
          href={store.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`pay-btn ${i === 0 ? "primary" : "ghost"}`}
        >
          {store.label}
        </a>
      ))}
    </section>
  );
};

export default GetScanCta;
