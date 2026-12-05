import React from "react";
import ScanIcon from "../ScanIcon";
import "./pay.css";

/** White page with the Scan mark and a "Secure" tag, like the app's pay screens. */
const PayShell = ({ children }) => (
  <div className="pay-page">
    <main className="pay-page-inner">
      <div className="pay-brand-bar">
        <img src="/img/logos/Favicon - Black@4x-8.png" alt="" />
        <span>Scan</span>
        <span className="pay-secure">
          <ScanIcon name="lock-outline" size={14} />
          Secure payment
        </span>
      </div>
      {children}
    </main>
  </div>
);

export default PayShell;
