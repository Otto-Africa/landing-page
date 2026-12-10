import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SEO from "../components/SEO";
import { getApiUrl } from "../config/env";
import "./Verify.css";

/**
 * Check a Scan paper is genuine: an investment certificate or an official
 * statement. The code is printed under the QR code on the paper.
 */

const ghs = (minor) =>
  `GHS ${(Number(minor || 0) / 100).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const day = (value) => {
  if (!value) return "—";
  const d = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
};

async function lookup(kind, code) {
  const path = kind === "certificate" ? "public/certificates/verify" : "public/statements/verify";
  const res = await fetch(getApiUrl(`${path}/${encodeURIComponent(code)}`));
  if (res.status === 429) throw new Error("Too many checks. Wait a few minutes and try again.");
  if (!res.ok) throw new Error("We couldn't check the code. Try again.");
  const body = await res.json();
  return body?.data ?? body;
}

function Result({ result }) {
  if (!result) return null;
  const { kind, data } = result;
  if (!data.valid) {
    const revoked = data.reason === "REVOKED";
    const expired = data.reason === "EXPIRED";
    return (
      <div className="verify-result bad" role="alert">
        <h2>{revoked ? "This certificate was revoked" : expired ? "This statement can no longer be checked" : "No paper matches this code"}</h2>
        <p>
          {revoked
            ? `Certificate ${data.certificate_number} is no longer valid. Ask the holder for the current one.`
            : expired
              ? `Statement ${data.reference} was issued too long ago to check online.`
              : "Check the code against the paper. If it still doesn't match, the paper may not be genuine."}
        </p>
      </div>
    );
  }
  const facts =
    kind === "certificate"
      ? [
          ["Certificate no.", data.certificate_number],
          ["Holder", data.holder_name],
          ["Deposit account", data.account],
          ["Principal", ghs(data.principal_minor)],
          ["Interest rate", data.rate_percent == null ? "As booked" : `${data.rate_percent}% per annum`],
          ["Tenor", `${data.tenor_days} days`],
          ["Start date", day(data.start_date)],
          ["Maturity date", day(data.maturity_date)],
          ["Issued", day(data.issued_at)],
          ["Signed by", data.signatory],
        ]
      : [
          ["Statement no.", data.reference],
          ["Holder", data.holder_name],
          ["Account", data.account],
          ["Period", `${day(data.start_date)} – ${day(data.end_date)}`],
          ["Opening balance", ghs(data.opening_minor)],
          ["Closing balance", ghs(data.closing_minor)],
          ["Issued", day(data.issued_at)],
        ];
  return (
    <div className="verify-result ok" role="status">
      <h2>{kind === "certificate" ? "This investment certificate is genuine" : "This statement is genuine"}</h2>
      <p>Issued by {data.issuer}. Compare every detail below with the paper.</p>
      <dl className="verify-facts">
        {facts.map(([label, value]) => (
          <React.Fragment key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </React.Fragment>
        ))}
      </dl>
    </div>
  );
}

const Verify = () => {
  const [params] = useSearchParams();
  const [code, setCode] = useState(params.get("code") || "");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const check = useCallback(async (raw) => {
    const value = (raw || "").trim();
    if (value.replace(/[\s-]/g, "").length < 12) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const certificate = await lookup("certificate", value);
      if (certificate.valid || certificate.reason === "REVOKED") {
        setResult({ kind: "certificate", data: certificate });
        return;
      }
      setResult({ kind: "statement", data: await lookup("statement", value) });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    const initial = params.get("code");
    if (initial) check(initial);
  }, [params, check]);

  return (
    <>
      <SEO
        title="Check a Scan document – Scan Africa"
        description="Check that a Scan investment certificate or official statement is genuine."
        url="https://ottoafrica.com/verify"
      />
      <div className="verify-page">
        <main className="verify-inner">
          <div className="verify-brand">
            <img src="/img/logos/Favicon - Black@4x-8.png" alt="" />
            <span>Scan</span>
          </div>
          <div className="verify-card">
            <h1>Check a document</h1>
            <p className="lead">Enter the 12-character code printed under the QR code on an investment certificate or an official statement.</p>
            <form
              className="verify-form"
              onSubmit={(e) => {
                e.preventDefault();
                check(code);
              }}
            >
              <input
                aria-label="Verification code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="XXXX-XXXX-XXXX"
                maxLength={20}
                autoComplete="off"
                spellCheck={false}
              />
              <button type="submit" disabled={busy || code.replace(/[\s-]/g, "").length < 12}>
                {busy ? "Checking…" : "Check"}
              </button>
            </form>
            {error && (
              <div className="verify-result bad" role="alert">
                <p>{error}</p>
              </div>
            )}
            <Result result={result} />
            <p className="verify-note">
              Documents are issued by Forms Capital Limited (FCL) through Scan. If anything on the paper differs from what you see here, the paper has been changed.
            </p>
          </div>
        </main>
      </div>
    </>
  );
};

export default Verify;
