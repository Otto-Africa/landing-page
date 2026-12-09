import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;
const ST = "/api/merchant/settlements";

const ROW = `{
  "public_ref": "MTR-0000000000000001",
  "amount": 5000,
  "reference": "payout-1042",
  "payment_type": "mobile_money",
  "payment_status": "Pending",
  "date": "2026-04-02",
  "created_at": "2026-04-02T10:00:00.000Z"
}`;

const ROW_FIELDS = [
  { name: "public_ref", type: "string", description: "The reference of the transfer request." },
  { name: "amount", type: "integer", description: "The amount in pesewas." },
  { name: "payment_type", type: "string", description: <>For example {c("mobile_money")}.</> },
  { name: "payment_status", type: "string", description: <>For example {c("Pending")} or {c("PROCESSING")}.</> },
];

/**
 * Settlements: payout requests and the wallet balance of a business.
 */
const Settlements = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide", label: "Check money before a payout" },
    { href: "#reference", label: "Reference" },
    { href: "#ref-balance", label: "Balance", depth: 2 },
    { href: "#ref-list", label: "Transfer requests", depth: 2 },
    { href: "#ref-upcoming", label: "Pending requests", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Settlements API - Scan Africa Documentation"
        description="Read the wallet balance of a Scan business and list its payout requests."
        keywords="settlements API, payout settlement, settlement balance, Scan settlements"
        url="https://ottoafrica.com/docs/settlements"
      />
      <DocsLayout currentPage="/docs/settlements" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Payments"
            title="Settlements"
            lead="Read the wallet balance of a business and the payout requests that left it. A settlement here is a transfer request of the business."
            notFor={
              <>
                To send money, use <Link to="/docs/transfers">Transfers</Link>. For each sale and expense, use <Link to="/docs/transactions">Transactions</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base path", value: c(ST) },
              { label: "Sign in", value: "Business session." },
              { label: "Query", value: "These calls take no query parameters." },
              { label: "Amounts", value: "Pesewas." },
            ]}
          />

          <Part id="guide" label="Guide" title="Check money before a payout">
            A paid collect does not mean that the money left the wallet. Check the balance and the requests.
          </Part>
          <Steps>
            <Step title="Read the balance" call={{ method: "GET", path: `${ST}/balance`, href: "#ref-balance" }}>
              <p>
                Read {c("balance_state")}. Use {c("available_balance_minor")} only when {c("ready")} is true.
              </p>
            </Step>
            <Step title="Send the payout" call={{ method: "POST", path: "/api/money-flow/v1/transactions", href: "/docs/transfers" }}>
              <p>
                Send the money as in <Link to="/docs/transfers">Transfers</Link>.
              </p>
            </Step>
            <Step title="Follow pending requests" call={{ method: "GET", path: `${ST}/upcoming`, href: "#ref-upcoming" }}>
              <p>The list shows requests that are not complete.</p>
            </Step>
          </Steps>

          <Part id="reference" label="Reference" title="Calls">
            There is no call to read one settlement by id.
          </Part>

          <EndpointRef
            id="ref-balance"
            method="GET"
            path={`${ST}/balance`}
            summary={<>Reads the wallet balance. {c("balance")} and {c("available_balance")} are always null. Read {c("balance_state")}.</>}
            returns={[
              { name: "balance_state.status", type: "string", description: <>{c("READY")}, {c("NOT_READY")}, or {c("UNAVAILABLE")}.</> },
              { name: "balance_state.ready", type: "boolean", description: "True when the amounts are correct to show." },
              { name: "balance_state.amount_minor", type: "integer", description: "The balance in pesewas. Null when not ready." },
              { name: "balance_state.available_balance_minor", type: "integer", description: "The amount that you can send. Null when not ready." },
              { name: "balance_state.ledger_balance_minor", type: "integer", description: "The ledger balance. Null when not ready." },
              { name: "balance_state.code", type: "string", description: "The reason for the status." },
            ]}
            response={`{
  "message": "success",
  "data": {
    "balance": null,
    "available_balance": null,
    "balance_state": {
      "status": "READY",
      "ready": true,
      "code": "FCL_BALANCE_READY",
      "message": null,
      "source": "FCL",
      "currency": "GHS",
      "amount_minor": 250000,
      "available_balance_minor": 250000,
      "ledger_balance_minor": 250000,
      "account_name": "Ama Shop",
      "account_status": "ACTIVE",
      "product_code": "WALLET",
      "correlation_id": "corr_123"
    }
  }
}`}
            states={[
              { code: "200 READY", tone: "ok", detail: "The amounts are in pesewas." },
              { code: "200 NOT_READY", tone: "pending", detail: <>The wallet exists, but the bank balance is not ready. {c("code")} is {c("ACCOUNT_ACTIVATION_PENDING")} or {c("FCL_BALANCE_CONTRACT_UNCONFIRMED")}. The amounts are null.</> },
              { code: "200 UNAVAILABLE", tone: "error", detail: <>The session has no business. {c("code")} is {c("BUSINESS_CONTEXT_MISSING")}.</> },
            ]}
          />
          <EndpointRef
            id="ref-list"
            method="GET"
            path={ST}
            summary="Lists the last 100 transfer requests of the business. The newest is first."
            returns={ROW_FIELDS}
            response={`{
  "message": "success",
  "data": [${ROW}]
}`}
            states={[
              { code: "200", tone: "ok", detail: "data is the list." },
              { code: "401", tone: "error", detail: "The business session is missing." },
            ]}
          />
          <EndpointRef
            id="ref-upcoming"
            method="GET"
            path={`${ST}/upcoming`}
            summary={<>Lists up to 20 requests with the {c("payment_status")} {c("Pending")} or {c("PROCESSING")}.</>}
            returns={ROW_FIELDS}
            response={`{
  "message": "success",
  "data": [${ROW}]
}`}
            states={[
              { code: "200", tone: "pending", detail: "Each item is not complete." },
              { code: "200 empty", tone: "ok", detail: "data is empty when no request waits." },
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default Settlements;
