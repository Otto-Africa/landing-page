import React from "react";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import DocsOpener from "../../components/DocsOpener";
import "./docs.css";

/**
 * Merchant settlement reads that are registered.
 */
const Settlements = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#when-why-how", label: "When, why, and how" },
    { href: "#paths", label: "Paths" },
  ];

  const requestRow = `{
  "public_ref": "MTR-0000000000000001",
  "amount": 5000,
  "reference": "payout-1042",
  "payment_type": "mobile_money",
  "payment_status": "Pending",
  "date": "2026-04-02",
  "created_at": "2026-04-02T10:00:00.000Z"
}`;

  return (
    <>
      <SEO
        title="Settlements API - Scan Africa API Documentation"
        description="List merchant transfer requests, pending settlements, and wallet balance state."
        keywords="settlements API, payout settlement, settlement balance, Scan settlements"
        url="https://ottoafrica.com/docs/settlements"
      />
      <DocsLayout
        currentPage="/docs/settlements"
        onThisPageItems={onThisPageItems}
        nutshell="Three reads: recent transfer requests, requests still pending, and the wallet balance state."
      >
        <div className="docs-content">
          <h1 id="overview">Settlements</h1>

          <DocsOpener
            lead="A settlement here is a merchant transfer request, not a separate payout object you fetch by id."
            when="Use this page to list recent payout requests or see which ones are still pending. Use Transfers to send money. Use transactions for line-level events."
            why="Collect success is not the same as a payout request leaving the wallet."
            how="Authenticate as a merchant. GET /api/merchant/settlements. These reads take no query parameters."
          />

          <h2 id="paths">Paths</h2>
          <EndpointRef
            method="GET"
            path="/api/merchant/settlements"
            summary="The last 100 transfer requests for this merchant, newest first. No query parameters."
            response={`{
  "message": "success",
  "data": [${requestRow}]
}`}
            states={[
              { code: "200 Pending", tone: "pending", detail: "payment_status is Pending. The request has not finished." },
              { code: "200 PROCESSING", tone: "pending", detail: "payment_status is PROCESSING." },
              { code: "401", tone: "error", detail: "The merchant session or API key is missing." },
            ]}
          />
          <EndpointRef
            method="GET"
            path="/api/merchant/settlements/upcoming"
            summary="Up to 20 requests whose payment_status is Pending or PROCESSING."
            response={`{
  "message": "success",
  "data": [${requestRow}]
}`}
            states={[
              { code: "200", tone: "pending", detail: "Each row is still pending or processing." },
              { code: "200 empty", tone: "ok", detail: "data is an empty array when nothing is waiting." },
            ]}
          />
          <EndpointRef
            method="GET"
            path="/api/merchant/settlements/balance"
            summary="balance and available_balance are always null. Read the wallet from balance_state."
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
            responseNote="When the bank balance is not ready, balance_state.status is NOT_READY, ready is false, and the three amount fields are null. code is ACCOUNT_ACTIVATION_PENDING or FCL_BALANCE_CONTRACT_UNCONFIRMED."
            states={[
              { code: "200 READY", tone: "ok", detail: "The bank balance is in amount_minor and available_balance_minor, in pesewas." },
              { code: "200 NOT_READY", tone: "pending", detail: "The wallet exists but the bank balance is not ready. Amounts are null." },
              { code: "200 UNAVAILABLE", tone: "error", detail: "No business is attached. balance_state is { status: UNAVAILABLE, code: BUSINESS_CONTEXT_MISSING, amount_minor: null }." },
            ]}
          />
          <p>These reads take no query parameters.</p>
        </div>
      </DocsLayout>
    </>
  );
};

export default Settlements;
