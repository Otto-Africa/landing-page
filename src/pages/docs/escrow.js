import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import DocsOpener from "../../components/DocsOpener";
import "./docs.css";

/**
 * Escrow on a Scan wallet payment, plus the lifecycle after it is funded.
 */
const Escrow = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#when-why-how", label: "When, why, and how" },
    { href: "#fund", label: "Funding" },
    { href: "#lifecycle", label: "Lifecycle" },
  ];

  const summary = `{
  "id": "esc_0123456789abcdef01234567",
  "reference": "ESC-1042",
  "role": "PAYER",
  "intent": "PAY_MERCHANT",
  "status": "AWAITING_ACCEPTANCE",
        "status_label": "Waiting for acceptance",
  "counterparty_name": "Ama Shop",
  "counterparty_type": "BUSINESS",
  "purpose": "Catering",
  "amount_minor": 5000,
  "held_minor": 5000,
  "currency": "GHS",
  "completion_date": "2026-05-01",
  "acceptance_deadline": "2026-04-03T10:00:00.000Z",
  "needs_action": false,
  "version": 1,
  "created_at": "2026-04-02T10:00:00.000Z",
  "updated_at": "2026-04-02T10:00:00.000Z"
}`;

  const detail = `{
  "message": "success",
  "data": {
    "id": "esc_0123456789abcdef01234567",
    "reference": "ESC-1042",
    "role": "PAYER",
    "status": "AWAITING_ACCEPTANCE",
    "status_label": "Waiting for acceptance",
    "amount_minor": 5000,
    "held_minor": 5000,
    "currency": "GHS",
    "version": 1,
    "payer_name": "Kofi Mensah",
    "recipient_name": "Ama Shop",
    "released_minor": 0,
    "refunded_minor": 0,
    "fee_minor": 0,
    "terms_version": "escrow-terms-v1",
    "requirements": [],
    "evidence": [],
    "dispute_open": false
  }
}`;

  const list = `{
  "message": "success",
  "data": {
    "escrows": [${summary}],
    "next_cursor": null
  }
}`;

  const invalid = { code: "409 ESCROW_INVALID_STATE", tone: "error", detail: "That action is not allowed in the current status." };
  const missing = { code: "404 ESCROW_NOT_FOUND", tone: "error", detail: "No escrow with that id for this caller." };

  return (
    <>
      <SEO
        title="Escrow API - Scan Africa Documentation"
        description="Hold a Scan wallet payment in escrow until the recipient delivers and the payer releases it."
        keywords="Scan escrow, hold payment, dispute"
        url="https://ottoafrica.com/docs/escrow"
      />
      <DocsLayout
        currentPage="/docs/escrow"
        onThisPageItems={onThisPageItems}
        nutshell="Escrow holds a wallet payment until delivery. The payer releases it, or either side opens a dispute."
      >
        <div className="docs-content">
          <h1 id="overview">Escrow</h1>

          <DocsOpener
            lead="Escrow holds a Scan wallet payment to a business or another Scan user. The recipient delivers with proof. The payer releases the money, or either side reports a problem."
            when="Use escrow on a wallet pay or send when the payer wants the money held until delivery. Do not combine escrow with a promo code or a bill split."
            why="The quote states the terms before the PIN. Release, decline, and dispute are separate calls so a held payment is not a normal instant send."
            how="Quote on /api/money-flow/v1 with extras.escrow. Submit only after acknowledgements includes ESCROW_TERMS. Then use /api/customer/escrows or /api/merchant/escrows for delivery, release, and disputes."
          />

          <p>
            Funding is a <Link to="/docs/transfers">money flow</Link> payment.
            Pay from the Scan wallet. The amount is GHS 1.00 to GHS 50,000. A
            payer can have up to 20 open escrows. An optional done-by date can
            be up to 90 days ahead. The id is <code>esc_</code> plus 24 hex
            characters.
          </p>

          <h2 id="fund">Funding</h2>
          <p>
            Send <code>extras.escrow</code> on a <code>PAY_MERCHANT</code> or{" "}
            <code>SEND_SCAN</code> quote. The only field is the terms version
            the payer is accepting. Submit with{" "}
            <code>acknowledgements: ["ESCROW_TERMS"]</code>. The hold is not
            final until the money-flow transaction leaves{" "}
            <code>PROCESSING</code>.
          </p>
          <EndpointRef
            method="POST"
            path="/api/money-flow/v1/quotes"
            summary="Quote a wallet payment that will be held. The quote response includes required_acks ESCROW_TERMS."
            request={`{
  "intent": "PAY_MERCHANT",
  "subject_ref": { "type": "SCAN_TAG", "id": "shop-tag" },
  "amount_minor": 5000,
  "extras": { "escrow": { "terms_version": "escrow-terms-v1" } }
}`}
            response={`{
  "message": "success",
  "data": {
    "quote_id": "qt_0123456789abcdef0123456789abcdef",
    "intent": "PAY_MERCHANT",
    "amount_minor": 5000,
    "fee_minor": 0,
    "currency": "GHS",
    "required_acks": ["ESCROW_TERMS"],
    "escrow": {
      "escrow_id": "esc_0123456789abcdef01234567",
      "fee_minor": 0,
      "acceptance_hours": 48,
      "release_window_days": 7,
      "terms_version": "escrow-terms-v1",
      "terms_sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "holding": "ACCOUNT"
    }
  }
}`}
            states={[
              { code: "200", tone: "ok", detail: "The quote is open for five minutes." },
              { code: "422", tone: "error", detail: "The amount is under GHS 1.00 or over GHS 50,000, or the payer already has 20 open escrows." },
            ]}
          />

          <h2 id="lifecycle">Lifecycle</h2>
          <p>
            Customers call <code>/api/customer/escrows</code>. Businesses that
            received the payment call <code>/api/merchant/escrows</code> with
            the same suffixes. Release, cancel, and send-back exist only on
            the customer path. An action returns the escrow detail.{" "}
            <code>status</code> moves through <code>FUNDING</code>,{" "}
            <code>AWAITING_ACCEPTANCE</code>, <code>ACTIVE</code>,{" "}
            <code>DELIVERED</code>, <code>RELEASING</code>,{" "}
            <code>RELEASED</code>, <code>REFUNDING</code>,{" "}
            <code>REFUNDED</code>, <code>CANCELLATION_REQUESTED</code>,{" "}
            <code>DISPUTED</code>, <code>REVIEW_REQUIRED</code>, and{" "}
            <code>FUNDING_FAILED</code>. Open holds are everything except{" "}
            <code>RELEASED</code>, <code>REFUNDED</code>, and{" "}
            <code>FUNDING_FAILED</code>.
          </p>
          <EndpointRef
            method="GET"
            path="/api/customer/escrows"
            summary="Lists escrows. Query role is PAYER or RECIPIENT. group is OPEN, AWAITING_ACCEPTANCE, IN_PROGRESS, DELIVERED, DISPUTED, or CLOSED."
            request={`{ "role": "PAYER", "group": "OPEN", "limit": 20 }`}
            requestNote="Query string. limit is 1 to 100. cursor is the previous next_cursor."
            response={list}
            states={[
              { code: "200", tone: "ok", detail: "data.escrows is the page. next_cursor is null on the last page." },
            ]}
          />
          <EndpointRef
            method="GET"
            path="/api/customer/escrows/summary"
            summary="Open counts and amounts still held."
            response={`{
  "message": "success",
  "data": {
    "open_count": 1,
    "open_out_count": 1,
    "open_in_count": 0,
    "closed_count": 0,
    "held_out_minor": 5000,
    "held_in_minor": 0,
    "needs_action": [],
    "needs_action_count": 0,
    "currency": "GHS"
  }
}`}
            states={[{ code: "200", tone: "ok", detail: "Amounts are pesewas still held." }]}
          />
          <EndpointRef
            method="GET"
            path="/api/customer/escrows/:id"
            summary="Reads one escrow, including requirements and evidence."
            response={detail}
            states={[
              { code: "200", tone: "ok", detail: "data.status is the current hold state." },
              missing,
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/escrows/:id/accept"
            summary="Recipient accepts. terms_sha256 is the 64-character hex of the terms they accepted."
            request={`{ "terms_sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "version": 1 }`}
            response={detail}
            responseNote="status becomes ACTIVE."
            states={[
              { code: "200 ACTIVE", tone: "ok", detail: "The recipient accepted." },
              invalid,
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/escrows/:id/decline"
            summary="Recipient declines. note is optional, up to 280 characters. version is the detail version."
            request={`{ "note": "Cannot take this order", "version": 1 }`}
            response={detail}
            responseNote="The hold moves toward a refund."
            states={[{ code: "200 REFUNDING", tone: "pending", detail: "The decline started a refund." }, invalid]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/escrows/:id/requirements/tick"
            summary="Ticks a delivery requirement. requirement_id is a numeric string."
            request={`{ "requirement_id": "1", "ticked": true, "version": 1 }`}
            response={detail}
            states={[{ code: "200", tone: "ok", detail: "That requirement’s ticked flag is updated." }, invalid]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/escrows/:id/evidence"
            summary="Attaches proof. url, content_type, size_bytes, note, and requirement_id are optional."
            request={`{
  "url": "https://example.com/proof.jpg",
  "content_type": "image/jpeg",
  "note": "Delivered at the gate"
}`}
            response={detail}
            states={[{ code: "200", tone: "ok", detail: "The proof is on evidence." }, invalid]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/escrows/:id/deliver"
            summary="Recipient marks the work delivered."
            request={`{ "note": "Left with reception", "version": 1 }`}
            response={detail}
            responseNote="status becomes DELIVERED."
            states={[{ code: "200 DELIVERED", tone: "pending", detail: "Waiting on the payer to release." }, invalid]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/escrows/:id/release"
            summary="Payer releases the hold. auth_token comes from POST /api/money-flow/v1/auth/verify. Customer path only."
            request={`{ "auth_token": "<token>", "version": 1 }`}
            response={detail}
            responseNote="status becomes RELEASING, then RELEASED when the payout settles."
            states={[
              { code: "200 RELEASING", tone: "pending", detail: "Release started." },
              { code: "200 RELEASED", tone: "ok", detail: "The recipient has the money." },
              invalid,
              { code: "403 ESCROW_NOT_ALLOWED", tone: "error", detail: "A business session cannot release. Only the payer can." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/escrows/:id/cancel"
            summary="Payer cancels. Customer path only."
            request={`{ "note": "Changed my mind", "version": 1 }`}
            response={detail}
            states={[{ code: "200 REFUNDING", tone: "pending", detail: "Cancel started a refund." }, invalid]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/escrows/:id/send-back"
            summary="Payer sends the money back after delivery. Customer path only."
            request={`{ "note": "Not what I ordered", "version": 1 }`}
            response={detail}
            states={[{ code: "200 REFUNDING", tone: "pending", detail: "Send-back started a refund." }, invalid]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/escrows/:id/cancellation"
            summary="Either side asks to cancel."
            request={`{ "note": "Please cancel", "version": 1 }`}
            response={detail}
            responseNote="status becomes CANCELLATION_REQUESTED."
            states={[{ code: "200 CANCELLATION_REQUESTED", tone: "pending", detail: "Waiting on the other side to agree." }, invalid]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/escrows/:id/cancellation/agree"
            summary="The other side agrees to cancel."
            request={`{ "version": 1 }`}
            response={detail}
            states={[{ code: "200 REFUNDING", tone: "pending", detail: "Agreement started a refund." }, invalid]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/escrows/:id/cancellation/withdraw"
            summary="The side that asked to cancel withdraws the request."
            request={`{ "version": 1 }`}
            response={detail}
            states={[{ code: "200", tone: "ok", detail: "status returns to the hold state before the request." }, invalid]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/escrows/:id/disputes"
            summary="Opens a dispute. reason is NOT_AS_DESCRIBED, REQUIREMENT_NOT_MET, GOODS_NOT_RECEIVED, PAYER_NOT_RELEASING, RECIPIENT_UNRESPONSIVE, or OTHER."
            request={`{
  "reason": "GOODS_NOT_RECEIVED",
  "description": "The order never arrived at the address on the receipt.",
  "idempotency_key": "7c9e6679-7425-40de-944b-e07fc1f90ae7"
}`}
            response={detail}
            responseNote="status becomes DISPUTED. dispute_open is true."
            states={[
              { code: "200 DISPUTED", tone: "failed", detail: "A support case is open." },
              invalid,
              { code: "422", tone: "error", detail: "reason is unknown, description is empty, or idempotency_key is not a UUID." },
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default Escrow;
