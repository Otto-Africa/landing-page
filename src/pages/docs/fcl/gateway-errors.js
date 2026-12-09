import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../../layout/DocsLayout";
import SEO from "../../../components/SEO";
import { PageIntro, Facts, SimpleTable, ExampleSwitcher, Note } from "../../../components/docs/Guide";
import "../docs.css";

const c = (text) => <code>{text}</code>;

const AUTH_ERROR_EXAMPLE = `{
  "success": false,
  "code": "UNAUTHORIZED",
  "message": "Missing or invalid API key"
}`;

const STATUS_ROWS = [
  [
    c("200"),
    "Creates, key issue, most GETs",
    "The gateway accepted the request, or the lookup succeeded. A 200 on a create is not a payment success.",
    <>Wait for the webhook {c("SUCCESS")}.</>,
  ],
  [
    c("401"),
    <>All {c("/api/v1")} payment routes</>,
    <>The {c("X-Api-Key")} is missing or not valid. The code is {c("UNAUTHORIZED")}.</>,
    <>Fix the key. See <Link to="/fcl/gateway-authentication">Authentication</Link>.</>,
  ],
  [
    c("404"),
    <>A {c("providerRef")} that is not known, or a dummy bank enquiry</>,
    "Some public host checks returned an empty body.",
    "The reference is not known. Do not treat it as a successful collection.",
  ],
  [
    c("500"),
    <>PUT callback-url with {c('""')}</>,
    "The URL pattern check failed.",
    <>Clear the URL with JSON {c("null")}.</>,
  ],
  [
    c("502"),
    "A collection or disbursement create that failed",
    <>{c("ALL_PROVIDERS_FAILED")}. Not a successful payout.</>,
    "The create is bad. Observed for a wallet number that is not valid.",
  ],
];

/**
 * Payment Gateway errors.
 */
const GatewayErrors = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#statuses", label: "HTTP statuses" },
    { href: "#auth", label: "Missing API key" },
  ];

  return (
    <>
      <SEO
        noindex
        title="Payment Gateway Errors - Scan Africa Documentation"
        description="Observed HTTP statuses and error envelopes for the FCL Payment Gateway."
        keywords="FCL Payment Gateway errors, UNAUTHORIZED, ALL_PROVIDERS_FAILED"
        url="https://ottoafrica.com/fcl/gateway-errors"
      />
      <DocsLayout currentPage="/fcl/gateway-errors" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Payment Gateway"
            title="Payment Gateway errors"
            lead="Scan adapters must branch on the HTTP status and the body, not only on HTTP 200. This page lists the patterns that the public host returns."
            notFor={
              <>
                For the webhook status values, see <Link to="/fcl/gateway-webhooks">Webhooks</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "HTTP 200 on create", value: "Accepted, not paid." },
              { label: "HTTP 401", value: <>A missing or not valid {c("X-Api-Key")}.</> },
              { label: "Source", value: "Recorded patterns from the public host." },
            ]}
          />

          <h2 id="statuses">HTTP statuses</h2>
          <SimpleTable head={["Code", "Where", "Meaning", "What to do"]} rows={STATUS_ROWS} />
          <Note tone="warning" title="Not a success">
            <p>
              Do not treat an empty 404 or a 502 {c("ALL_PROVIDERS_FAILED")} as a successful collection.
            </p>
          </Note>

          <h2 id="auth">Missing or not valid API key</h2>
          <p>
            The gateway returns HTTP {c("401")} with {c("Content-Type: application/json")}. GET and POST calls under {c("/api/v1")}{" "}
            return the same body.
          </p>
          <ExampleSwitcher examples={[{ label: "401 body", code: AUTH_ERROR_EXAMPLE }]} />
        </div>
      </DocsLayout>
    </>
  );
};

export default GatewayErrors;
