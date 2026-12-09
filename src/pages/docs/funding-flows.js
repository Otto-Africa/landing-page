import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import DocsOpener from "../../components/DocsOpener";
import EndpointRef from "../../components/EndpointRef";
import "./docs.css";

/**
 * Read, refresh, and cancel an in-progress funding flow.
 * Every flow starts on /api/money-flow/v1.
 */
const snapshot = `{
  "message": "success",
  "data": {
    "id": "FL-6ba7b816",
    "status": "PENDING",
    "customerStatus": "PENDING",
    "settlement": null,
    "status_label": "Processing payment",
    "status_detail": null,
    "cancellable": true,
    "product": "WALLET",
    "mode": "MOMO",
    "amountMinor": 2000,
    "currency": "GHS",
    "reason": null,
    "statusUrl": "/api/customer/funding-flows/FL-6ba7b816",
    "refreshUrl": "/api/customer/funding-flows/FL-6ba7b816/refresh",
    "legs": [
      {
        "kind": "DEBIT",
        "reference": "leg_1",
        "state": "PLANNED",
        "providerRef": null,
        "correlationId": null,
        "checkoutUrl": null
      }
    ]
  }
}`;

const FundingFlows = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#when-why-how", label: "When, why, and how" },
    { href: "#start", label: "Start on money flow" },
    { href: "#paths", label: "Read, refresh, cancel" },
  ];

  return (
    <>
      <SEO
        title="Funding Flows API - Scan Africa Documentation"
        description="Read, refresh, or cancel an in-progress wallet or plan top-up. New money starts on the money-flow API."
        keywords="Scan funding flow, wallet top-up, money flow, MoMo, card"
        url="https://ottoafrica.com/docs/funding-flows"
      />
      <DocsLayout
        currentPage="/docs/funding-flows"
        onThisPageItems={onThisPageItems}
        nutshell="Status of a payment in progress is GET /api/money-flow/v1/transactions/:id. This page is the processor record that read already loads."
      >
        <div className="docs-content">
          <h1 id="overview">Funding flows</h1>

          <DocsOpener
            lead="A funding flow is the processor record under a money-flow payment that is still with MoMo or a card: legs, checkout URL, and provider reference."
            when="Poll GET /api/money-flow/v1/transactions/:id for the payment. That read loads this record and returns PROCESSING, AWAITING_USER_ACTION, PENDING_SETTLEMENT, SUCCEEDED, FAILED, or CANCELLED."
            why="Refresh asks the processor again. Cancel stops a prompt the payer has not approved. POST /api/money-flow/v1/transactions/:id/cancel calls that same stop."
            how="Submit on /api/money-flow/v1, then poll the transaction id. While it is settling, result.reference is this flow id."
          />

          <h2 id="start">Start on money flow</h2>
          <p>
            Start the payment on <Link to="/docs/transfers">transfers</Link>:
          </p>
          <ul className="list-disc list-inside space-y-2 mb-6">
            <li>
              <code>TOPUP_WALLET</code> pays into the caller’s own Scan wallet.
              A business session can quote this intent.
            </li>
            <li>
              <code>SAVE_TOPUP</code> pays into a savings goal. Customer
              session.
            </li>
            <li>
              <code>INVEST_TOPUP</code> pays into a fixed-deposit position.
              Customer session. Submit with{" "}
              <code>acknowledgements: ["INVESTMENT_RISK"]</code> when the quote
              asks for it.
            </li>
            <li>
              <code>INVEST_OPEN</code> opens a new fixed deposit. Customer
              session. Same investment acknowledgement.
            </li>
          </ul>
          <p>
            The flow id is the <code>id</code> on the snapshot below. When the
            money-flow transaction is still settling, that id is{" "}
            <code>result.reference</code>.
          </p>

          <h2 id="paths">Read, refresh, cancel</h2>
          <p>
            Customer and merchant use the same three calls. Replace{" "}
            <code>customer</code> with <code>merchant</code> on a business
            session. The caller can only read a flow they own. Refresh and
            cancel return this same snapshot.
          </p>
          <EndpointRef
            id="flow-read"
            method="GET"
            path="/api/customer/funding-flows/:id"
            summary="Processor snapshot for a flow the caller owns. The payment status to show is GET /api/money-flow/v1/transactions/:id."
            response={snapshot}
            states={[
              { code: "PENDING", tone: "pending", detail: "Still with MoMo, a card, or the credit that follows a debit." },
              { code: "SUCCESS", tone: "ok", detail: "The flow finished. The money-flow transaction is the record to show." },
              { code: "FAILED", tone: "failed", detail: "The prompt was not approved, or the processor declined it. A late approval can still credit." },
              { code: "REFUND_PENDING", tone: "pending", detail: "A refund is in progress." },
              { code: "REVERSED", tone: "failed", detail: "The money was put back." },
              { code: "REVIEW_REQUIRED", tone: "error", detail: "Scan is holding the flow for a person to check." },
              { code: "409 NOT_CANCELLABLE", tone: "error", detail: "Cancel only. The prompt is already with the bank or provider, or the payment has finished." },
            ]}
          />
          <table className="docs-table mb-6">
            <thead>
              <tr>
                <th>Method</th>
                <th>Path</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/customer/funding-flows/:id</code></td>
                <td>Snapshot: status, amount, fee, legs, and whether it can be cancelled</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/customer/funding-flows/:id/refresh</code></td>
                <td>Ask the processor again and return the same snapshot</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/customer/funding-flows/:id/cancel</code></td>
                <td>Stop a prompt the payer has not approved</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/merchant/funding-flows/:id</code></td>
                <td>Same snapshot on a business session</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/funding-flows/:id/refresh</code></td>
                <td>Refresh a business flow</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/funding-flows/:id/cancel</code></td>
                <td>Cancel a business prompt that has not been approved</td>
              </tr>
            </tbody>
          </table>
          <p>
            The snapshot includes <code>id</code>, <code>status</code>,{" "}
            <code>customerStatus</code>, <code>settlement</code>,{" "}
            <code>status_label</code>, <code>status_detail</code>,{" "}
            <code>cancellable</code>, <code>product</code>, <code>mode</code>,{" "}
            <code>amountMinor</code>, <code>currency</code> (<code>GHS</code>),{" "}
            <code>reason</code>, <code>statusUrl</code>, <code>refreshUrl</code>,
            and <code>legs</code>. Each leg has <code>kind</code>,{" "}
            <code>reference</code>, <code>state</code>, <code>providerRef</code>,{" "}
            <code>correlationId</code>, and <code>checkoutUrl</code>. A fee is{" "}
            <code>feeMinor</code> when one was charged.
          </p>
          <p>
            Cancel returns <code>409</code> <code>NOT_CANCELLABLE</code> once
            the payment is already with the bank or provider, or once it has
            finished. A late approval after cancel is still credited.
          </p>
          <p>
            The payment status to show is{" "}
            <code>GET /api/money-flow/v1/transactions/:id</code>. HTTP 202
            means accepted and not yet finished. That read maps this snapshot
            into the money-flow status.
          </p>
        </div>
      </DocsLayout>
    </>
  );
};

export default FundingFlows;
