import React, { useState } from "react";
import { formatGhsMinor, parseGhsToMinor } from "../../utils/collectDirectDebitApi";
import "./pay.css";

/**
 * "How much?" for a QR with no amount (a shop's counter QR, a person's QR).
 *
 * @param {object} props
 * @param {(amountMinor: number, note: string) => void} props.onSubmit
 * @param {number} [props.maxMinor]
 * @param {boolean} [props.withNote] show an optional "What's it for?" field
 * @param {boolean} [props.submitting]
 * @param {string} [props.error]
 */
const AmountEntry = ({ onSubmit, maxMinor, withNote = false, submitting = false, error = "" }) => {
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const minor = parseGhsToMinor(text);
  const tooBig = minor != null && maxMinor && minor > maxMinor;
  const tooSmall = minor != null && minor < 10;
  const problem = tooBig
    ? `The most you can pay here is ${formatGhsMinor(maxMinor)}.`
    : tooSmall
      ? "The least you can pay is GHS 0.10."
      : "";

  const submit = (ev) => {
    ev.preventDefault();
    if (minor == null || problem || submitting) return;
    onSubmit(minor, note.trim());
  };

  return (
    <form className="pay-step" onSubmit={submit}>
      <h2 className="pay-step-title">How much are you paying?</h2>
      <label className="pay-label" htmlFor="pay-amount">
        Amount
      </label>
      <div className="pay-amount-field">
        <span className="pay-amount-currency" aria-hidden="true">
          GHS
        </span>
        <input
          id="pay-amount"
          className="pay-input pay-amount-input"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0.00"
          value={text}
          onChange={(ev) => setText(ev.target.value.replace(/[^\d.,]/g, ""))}
          aria-describedby="pay-amount-hint"
          required
        />
      </div>
      {withNote && (
        <>
          <label className="pay-label" htmlFor="pay-note">
            What's it for? <span className="pay-optional">(optional)</span>
          </label>
          <input
            id="pay-note"
            className="pay-input"
            type="text"
            maxLength={140}
            autoComplete="off"
            placeholder="e.g. Lunch"
            value={note}
            onChange={(ev) => setNote(ev.target.value)}
          />
        </>
      )}
      <p id="pay-amount-hint" className={problem || error ? "pay-error" : "pay-hint"} role={problem || error ? "alert" : undefined}>
        {problem || error || "No Scan account needed. Pay with mobile money or a debit card."}
      </p>
      <button
        type="submit"
        className="pay-btn primary"
        disabled={minor == null || Boolean(problem) || submitting}
      >
        {submitting
          ? "One moment…"
          : minor != null && !problem
            ? `Continue with ${formatGhsMinor(minor)}`
            : "Continue"}
      </button>
    </form>
  );
};

export default AmountEntry;
