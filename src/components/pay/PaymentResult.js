import React from "react";
import ScanIcon from "../ScanIcon";
import "./pay.css";

const BADGE = {
  success: { icon: "checkmark-outline", className: "success" },
  pending: { icon: "clock-outline", className: "pending" },
  failed: { icon: "close-outline", className: "failed" },
};

/**
 * The outcome of a web payment, built like the app's ScanResultLayout: a
 * white page, a round badge that carries the tone, a headline, a detail
 * line, and the summary on a bordered card.
 *
 * The badge pops in. On a success it also sends out a soft halo, two rings
 * and a ring of dots, once. A waiting badge breathes. Reduced motion: still.
 *
 * @param {object} props
 * @param {"success"|"pending"|"failed"} props.tone
 * @param {string} props.headline
 * @param {React.ReactNode} [props.detail]
 * @param {Array<[string, React.ReactNode]>} [props.rows]
 * @param {React.ReactNode} [props.children] actions under the summary
 */
const PaymentResult = ({ tone, headline, detail, rows = [], children }) => {
  const badge = BADGE[tone] || BADGE.pending;
  return (
    <div className={`pay-result-view tone-${tone}`}>
      <div className="pay-badge-stage" aria-hidden="true">
        {tone === "success" && (
          <>
            <span className="pay-badge-halo" />
            <span className="pay-badge-ring ring-1" />
            <span className="pay-badge-ring ring-2" />
            <span className="pay-badge-dots">
              {Array.from({ length: 8 }, (_, i) => (
                <span
                  key={i}
                  className={`pay-badge-dot${i % 2 ? " small" : ""}`}
                  style={{ "--angle": `${i * 45 + 22.5}deg` }}
                />
              ))}
            </span>
          </>
        )}
        {tone === "pending" && <span className="pay-badge-breath" />}
        <span className={`pay-badge ${badge.className}`}>
          <ScanIcon name={badge.icon} size={40} />
        </span>
      </div>
      <h1 className="pay-result-headline" aria-live="polite">
        {headline}
      </h1>
      {detail && <p className="pay-result-detail">{detail}</p>}
      {rows.length > 0 && (
        <dl className="pay-summary">
          {rows.map(([label, value]) => (
            <div className="pay-summary-row" key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children && <div className="pay-result-actions">{children}</div>}
    </div>
  );
};

export default PaymentResult;
