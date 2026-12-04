import React, { useState } from "react";
import ScanIcon from "../ScanIcon";
import MomoPayPanel from "../MomoPayPanel";
import CardPayPanel from "./CardPayPanel";
import MethodPicker from "./MethodPicker";
import "./pay.css";

/**
 * Pays one collect (col_…) on the web: "How do you want to pay?" then the
 * MoMo or card panel. Used by shop links, shop QRs and person QRs.
 *
 * @param {object} props
 * @param {string} props.collectId
 * @param {string} props.payeeName
 * @param {string} props.amountDisplay
 * @param {string[]} [props.methods] what the collect takes (summary.methods)
 * @param {Array<[string, string]>} [props.extraRows]
 * @param {React.ReactNode} [props.fineprint] under the method list
 * @param {(paid: {method: string, label: string}) => void} props.onPaid
 * @param {(busy: boolean) => void} [props.onBusyChange]
 */
const CollectCheckout = ({
  collectId,
  payeeName,
  amountDisplay,
  methods = ["MOMO", "CARD"],
  extraRows = [],
  fineprint,
  onPaid,
  onBusyChange,
}) => {
  const usable = methods.filter((m) => m === "MOMO" || m === "CARD");
  const only = usable.length === 1 ? usable[0] : "";
  const [method, setMethod] = useState(only);
  const [busy, setBusy] = useState(false);

  const busyChange = (value) => {
    setBusy(value);
    onBusyChange?.(value);
  };

  if (!method) {
    return (
      <div className="pay-step">
        <h2 className="pay-step-title">How do you want to pay?</h2>
        <MethodPicker methods={usable} onPick={setMethod} />
        {fineprint && <p className="pay-hint pay-fineprint">{fineprint}</p>}
      </div>
    );
  }

  return (
    <>
      {!busy && !only && (
        <button type="button" className="pay-back" onClick={() => setMethod("")}>
          <ScanIcon name="arrow-ios-back-outline" size={18} />
          Change payment method
        </button>
      )}
      {method === "MOMO" ? (
        <MomoPayPanel
          collectId={collectId}
          payeeName={payeeName}
          amountDisplay={amountDisplay}
          extraRows={extraRows}
          onPaid={onPaid}
          onBusyChange={busyChange}
        />
      ) : (
        <CardPayPanel
          collectId={collectId}
          payeeName={payeeName}
          amountDisplay={amountDisplay}
          onPaid={onPaid}
          onBusyChange={busyChange}
        />
      )}
    </>
  );
};

export default CollectCheckout;
