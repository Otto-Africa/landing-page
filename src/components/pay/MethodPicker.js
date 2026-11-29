import React from "react";
import ScanIcon from "../ScanIcon";
import "./pay.css";

const METHODS = {
  MOMO: {
    title: "Mobile money",
    subtitle: "Approve a prompt on your phone",
    icon: "smartphone-outline",
    logos: [
      ["/img/pay/mtn.png", "MTN"],
      ["/img/pay/telecel.png", "Telecel"],
      ["/img/pay/airtel.png", "AirtelTigo"],
    ],
  },
  CARD: {
    title: "Debit card",
    subtitle: "Visa or Mastercard",
    icon: "credit-card-outline",
    logos: [
      ["/img/pay/visa.png", "Visa"],
      ["/img/pay/mastercard.png", "Mastercard"],
    ],
  },
};

/** "How do you want to pay?": one row per method the request takes. */
const MethodPicker = ({ methods = ["MOMO", "CARD"], onPick, disabled = false }) => (
  <div className="pay-methods" role="list">
    {methods
      .filter((m) => METHODS[m])
      .map((m) => {
        const method = METHODS[m];
        return (
          <button
            key={m}
            type="button"
            role="listitem"
            className="pay-method"
            disabled={disabled}
            onClick={() => onPick(m)}
          >
            <span className="pay-method-icon">
              <ScanIcon name={method.icon} size={22} />
            </span>
            <span className="pay-method-text">
              <span className="pay-method-title">{method.title}</span>
              <span className="pay-method-subtitle">{method.subtitle}</span>
            </span>
            <span className="pay-method-logos" aria-hidden="true">
              {method.logos.map(([src, alt]) => (
                <img key={alt} src={src} alt="" title={alt} />
              ))}
            </span>
            <ScanIcon
              name="arrow-ios-forward-outline"
              size={18}
              className="pay-method-chevron"
            />
          </button>
        );
      })}
  </div>
);

export default MethodPicker;
