import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable, Note } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;
const ESC = "/api/customer/escrows";
const MF = "/api/money-flow/v1";

const SUMMARY = `{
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

const DETAIL = `{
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

const ID = [{ name: "id", type: "string", required: true, description: <>The escrow id: {c("esc_")} and 24 hex characters.</> }];
const VERSION = { name: "version", type: "integer", description: <>The {c("version")} from the last read of the escrow.</> };
const NOTE = { name: "note", type: "string", description: "280 characters or fewer." };
const INVALID = { code: "409 ESCROW_INVALID_STATE", tone: "error", detail: "The escrow status does not allow this action." };
const MISSING = { code: "404 ESCROW_NOT_FOUND", tone: "error", detail: "The caller has no escrow with this id." };

const STATUS_ROWS = [
  [c("FUNDING"), "Scan is taking the money from the payer."],
  [c("AWAITING_ACCEPTANCE"), "The recipient must accept or decline."],
  [c("ACTIVE"), "The recipient accepted. The recipient does the work."],
  [c("DELIVERED"), "The recipient marked the work delivered. The payer must release or send back."],
  [c("RELEASING"), "Scan is paying the recipient."],
  [c("RELEASED"), "The recipient has the money. Closed."],
  [c("REFUNDING"), "Scan is paying the money back to the payer."],
  [c("REFUNDED"), "The payer has the money back. Closed."],
  [c("CANCELLATION_REQUESTED"), "One side asked to cancel. The other side must agree."],
  [c("DISPUTED"), "A dispute is open. Scan support decides."],
  [c("REVIEW_REQUIRED"), "Scan must review the escrow."],
  [c("FUNDING_FAILED"), "Scan could not take the money. Closed."],
];

/**
 * Escrow: hold a wallet payment until the recipient delivers.
 */
const Escrow = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide-pay", label: "Pay with escrow" },
    { href: "#guide-deliver", label: "Deliver as the recipient" },
    { href: "#guide-problem", label: "Cancel or dispute" },
    { href: "#statuses", label: "Statuses", depth: 2 },
    { href: "#reference", label: "Reference" },
    { href: "#ref-fund", label: "Fund", depth: 2 },
    { href: "#ref-read", label: "Read", depth: 2 },
    { href: "#ref-recipient", label: "Recipient actions", depth: 2 },
    { href: "#ref-payer", label: "Payer actions", depth: 2 },
    { href: "#ref-cancel", label: "Cancel and dispute", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Escrow API - Scan Africa Documentation"
        description="Hold a Scan wallet payment in escrow until the recipient delivers and the payer releases it."
        keywords="Scan escrow, hold payment, dispute"
        url="https://ottoafrica.com/docs/escrow"
      />
      <DocsLayout currentPage="/docs/escrow" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Payments"
            title="Escrow"
            lead="Hold a wallet payment until the recipient delivers. The payer then releases the money, or either side opens a dispute."
            notFor={
              <>
                For a payment that arrives at once, use <Link to="/docs/transfers">Transfers</Link>. Do not use escrow with a promo code or a bill split.
              </>
            }
          />

          <Facts
            items={[
              { label: "Paths", value: <>{c(ESC)} for customers. {c("/api/merchant/escrows")} for a business that receives.</> },
              { label: "Source", value: "The Scan wallet of the payer." },
              { label: "Amount", value: "GHS 1.00 to GHS 50,000." },
              { label: "Limits", value: "20 open escrows for each payer. A done-by date up to 90 days ahead." },
            ]}
          />

          <Part id="guide-pay" label="Guide" title="Pay with escrow">
            The payer funds the escrow with a normal money-flow payment and the escrow terms.
          </Part>
          <Steps>
            <Step title="Get a quote with the escrow terms" call={{ method: "POST", path: `${MF}/quotes`, href: "#ref-fund" }}>
              <p>
                Quote {c("PAY_MERCHANT")} or {c("SEND_SCAN")}. Add {c("extras.escrow")} with the purpose, the date, and the requirements.
              </p>
              <p>The quote returns {c("required_acks")} with {c("ESCROW_TERMS")}. Show the terms to the payer.</p>
            </Step>
            <Step title="Check the PIN and submit" call={{ method: "POST", path: `${MF}/transactions`, href: "/docs/transfers#ref-submit" }}>
              <p>
                Check the PIN as in <Link to="/docs/transfers">Transfers</Link>. Submit with {c('acknowledgements: ["ESCROW_TERMS"]')}.
              </p>
              <p>The hold is not final until the transaction leaves {c("PROCESSING")}.</p>
            </Step>
            <Step title="Wait for the recipient" call={{ method: "GET", path: `${ESC}/:id`, href: "#ref-read" }}>
              <p>
                The recipient accepts or declines before {c("acceptance_deadline")}. A decline refunds the payer.
              </p>
            </Step>
            <Step title="Release the money" call={{ method: "POST", path: `${ESC}/:id/release`, href: "#ref-release" }}>
              <p>
                When the status is {c("DELIVERED")}, check the PIN again. Send the {c("auth_token")} to release.
              </p>
              <p>If the work is wrong, send the money back or open a dispute.</p>
            </Step>
          </Steps>

          <Part id="guide-deliver" label="Guide" title="Deliver as the recipient">
            A business uses {c("/api/merchant/escrows")}. A Scan user uses {c(ESC)}. The paths after the base are the same.
          </Part>
          <Steps>
            <Step title="Accept or decline" call={{ method: "POST", path: `${ESC}/:id/accept`, href: "#ref-accept" }}>
              <p>Accept with the hash of the terms. To decline, use the decline call.</p>
            </Step>
            <Step title="Show proof" optional call={{ method: "POST", path: `${ESC}/:id/evidence`, href: "#ref-evidence" }}>
              <p>Tick each requirement when it is done. Attach proof such as a photo.</p>
            </Step>
            <Step title="Mark the work delivered" call={{ method: "POST", path: `${ESC}/:id/deliver`, href: "#ref-deliver" }}>
              <p>The status becomes {c("DELIVERED")}. The payer must then release or send back.</p>
            </Step>
          </Steps>

          <Part id="guide-problem" label="Guide" title="Cancel or dispute">
            Either side can ask to cancel. Either side can open a dispute.
          </Part>
          <Steps>
            <Step title="Ask to cancel" call={{ method: "POST", path: `${ESC}/:id/cancellation`, href: "#ref-cancel" }}>
              <p>The other side agrees, and Scan refunds the payer. The side that asked can withdraw the request.</p>
            </Step>
            <Step title="Open a dispute" call={{ method: "POST", path: `${ESC}/:id/disputes`, href: "#ref-dispute" }}>
              <p>Send a reason and a description. Scan support reviews the case.</p>
              <p>
                For {c("NOT_AS_DESCRIBED")} and {c("REQUIREMENT_NOT_MET")}, attach evidence first.
              </p>
            </Step>
          </Steps>

          <h3 id="statuses">Statuses</h3>
          <SimpleTable head={["Status", "Meaning"]} rows={STATUS_ROWS} />
          <Note>
            <p>
              An escrow is open in every status except {c("RELEASED")}, {c("REFUNDED")}, and {c("FUNDING_FAILED")}.
            </p>
          </Note>

          <Part id="reference" label="Reference" title="Calls">
            Every action returns the escrow detail. Release, cancel, and send back are on the customer path only.
          </Part>

          <h3 className="docs-ref-group" id="ref-fund">Fund</h3>
          <EndpointRef
            method="POST"
            path={`${MF}/quotes`}
            summary={<>A normal quote with {c("extras.escrow")}. See <Link to="/docs/transfers#ref-quote">Create a quote</Link> for the other fields.</>}
            body={[
              { name: "extras.escrow", type: "object", required: true, description: "Turns the payment into an escrow. It can be empty." },
              { name: "extras.escrow.purpose", type: "string", description: "What the payment is for. 3 to 140 characters. Scan uses the name of the recipient when you send none." },
              { name: "extras.escrow.completion_date", type: "string", description: <>The done-by date, {c("YYYY-MM-DD")}. From tomorrow to 90 days ahead.</> },
              { name: "extras.escrow.requirements", type: "object[]", description: <>Up to 10. Each has {c("label")} (3 to 140 characters) and {c("evidence_required")}.</> },
              { name: "extras.escrow.terms_version", type: "string", description: <>The terms version. The default is the current version, {c("escrow-terms-v1")}.</> },
            ]}
            returns={[
              { name: "required_acks", type: "string[]", description: <>Contains {c("ESCROW_TERMS")}.</> },
              { name: "escrow.escrow_id", type: "string", description: "The id of the escrow." },
              { name: "escrow.acceptance_hours", type: "integer", description: "The time the recipient has to accept." },
              { name: "escrow.release_window_days", type: "integer", description: "The release window after delivery." },
              { name: "escrow.terms_sha256", type: "string", description: "The hash of the terms. The recipient sends it to accept." },
            ]}
            request={`{
  "intent": "PAY_MERCHANT",
  "subject_ref": { "type": "SCAN_TAG", "id": "shop-tag" },
  "amount_minor": 5000,
  "extras": {
    "escrow": {
      "purpose": "Catering for 40 guests",
      "completion_date": "2026-05-01",
      "requirements": [{ "label": "Food delivered hot", "evidence_required": true }]
    }
  }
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
              { code: "422 ESCROW_TERMS_INVALID", tone: "error", detail: "The purpose, a requirement, or the date is not correct." },
              { code: "409 ESCROW_TERMS_OUTDATED", tone: "error", detail: "The terms changed. Show the new terms to the payer." },
              { code: "LIMIT_EXCEEDED", tone: "error", detail: "The payer has 20 open escrows." },
            ]}
          />

          <h3 className="docs-ref-group" id="ref-read">Read</h3>
          <EndpointRef
            method="GET"
            path={ESC}
            summary="Lists escrows, one page at a time."
            query={[
              { name: "role", type: "string", description: <>{c("PAYER")} or {c("RECIPIENT")}.</> },
              { name: "group", type: "string", description: <>{c("OPEN")}, {c("AWAITING_ACCEPTANCE")}, {c("IN_PROGRESS")}, {c("DELIVERED")}, {c("DISPUTED")}, or {c("CLOSED")}.</> },
              { name: "limit", type: "integer", description: "1 to 100." },
              { name: "cursor", type: "string", description: <>The {c("next_cursor")} from the last page.</> },
              { name: "q", type: "string", description: "Search text. 80 characters or fewer." },
            ]}
            response={`{
  "message": "success",
  "data": {
    "escrows": [${SUMMARY}],
    "next_cursor": null
  }
}`}
            states={[{ code: "200", tone: "ok", detail: <>{c("next_cursor")} is null on the last page.</> }]}
          />
          <EndpointRef
            method="GET"
            path={`${ESC}/summary`}
            summary="Counts open escrows and the money still held."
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
            states={[{ code: "200", tone: "ok", detail: "The amounts are pesewas that Scan still holds." }]}
          />
          <EndpointRef
            method="GET"
            path={`${ESC}/:id`}
            summary="Reads one escrow with its requirements and evidence."
            pathParams={ID}
            response={DETAIL}
            states={[{ code: "200", tone: "ok", detail: <>{c("status")} is the current status.</> }, MISSING]}
          />

          <h3 className="docs-ref-group" id="ref-recipient">Recipient actions</h3>
          <EndpointRef
            id="ref-accept"
            method="POST"
            path={`${ESC}/:id/accept`}
            summary="The recipient accepts the escrow. The status becomes ACTIVE."
            pathParams={ID}
            body={[
              { name: "terms_sha256", type: "string", required: true, description: "64 lowercase hex characters. The hash of the terms that the recipient accepts." },
              VERSION,
            ]}
            request={`{ "terms_sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "version": 1 }`}
            response={DETAIL}
            states={[{ code: "200 ACTIVE", tone: "ok", detail: "The recipient accepted." }, INVALID]}
          />
          <EndpointRef
            method="POST"
            path={`${ESC}/:id/decline`}
            summary="The recipient declines. Scan refunds the payer."
            pathParams={ID}
            body={[NOTE, VERSION]}
            request={`{ "note": "Cannot take this order", "version": 1 }`}
            response={DETAIL}
            states={[{ code: "200 REFUNDING", tone: "pending", detail: "The decline started a refund." }, INVALID]}
          />
          <EndpointRef
            method="POST"
            path={`${ESC}/:id/requirements/tick`}
            summary="Ticks or clears one delivery requirement."
            pathParams={ID}
            body={[
              { name: "requirement_id", type: "string", required: true, description: "The requirement id. Digits only." },
              { name: "ticked", type: "boolean", description: "The default is true." },
              VERSION,
            ]}
            request={`{ "requirement_id": "1", "ticked": true, "version": 1 }`}
            response={DETAIL}
            states={[{ code: "200", tone: "ok", detail: "Scan changed the requirement." }, INVALID]}
          />
          <EndpointRef
            id="ref-evidence"
            method="POST"
            path={`${ESC}/:id/evidence`}
            summary="Attaches proof of delivery. All fields are optional."
            pathParams={ID}
            body={[
              { name: "url", type: "string", description: "A link to the file. 1000 characters or fewer." },
              { name: "content_type", type: "string", description: <>For example {c("image/jpeg")}.</> },
              { name: "size_bytes", type: "integer", description: "50,000,000 or fewer." },
              { name: "note", type: "string", description: "500 characters or fewer." },
              { name: "requirement_id", type: "string", description: "The requirement that the proof is for." },
            ]}
            request={`{
  "url": "https://example.com/proof.jpg",
  "content_type": "image/jpeg",
  "note": "Delivered at the gate"
}`}
            response={DETAIL}
            states={[{ code: "200", tone: "ok", detail: <>The proof is in {c("evidence")}.</> }, INVALID]}
          />
          <EndpointRef
            id="ref-deliver"
            method="POST"
            path={`${ESC}/:id/deliver`}
            summary="The recipient marks the work delivered. The status becomes DELIVERED."
            pathParams={ID}
            body={[NOTE, VERSION]}
            request={`{ "note": "Left with reception", "version": 1 }`}
            response={DETAIL}
            states={[{ code: "200 DELIVERED", tone: "pending", detail: "The payer must release or send back." }, INVALID]}
          />

          <h3 className="docs-ref-group" id="ref-payer">Payer actions</h3>
          <EndpointRef
            id="ref-release"
            method="POST"
            path={`${ESC}/:id/release`}
            summary={<>The payer releases the money. Get the {c("auth_token")} from <Link to="/docs/transfers#ref-verify">Check the PIN</Link>. Customer path only.</>}
            pathParams={ID}
            body={[
              { name: "auth_token", type: "string", required: true, description: "From the PIN check. 8 to 128 characters." },
              VERSION,
            ]}
            request={`{ "auth_token": "<token>", "version": 1 }`}
            response={DETAIL}
            responseNote="The status becomes RELEASING, then RELEASED when the payout settles."
            states={[
              { code: "200 RELEASING", tone: "pending", detail: "Scan started the release." },
              { code: "200 RELEASED", tone: "ok", detail: "The recipient has the money." },
              INVALID,
              { code: "403 ESCROW_NOT_ALLOWED", tone: "error", detail: "Only the payer can release." },
            ]}
          />
          <EndpointRef
            method="POST"
            path={`${ESC}/:id/send-back`}
            summary="The payer sends the money back after delivery. Customer path only."
            pathParams={ID}
            body={[NOTE, VERSION]}
            request={`{ "note": "Not what I ordered", "version": 1 }`}
            response={DETAIL}
            states={[{ code: "200 REFUNDING", tone: "pending", detail: "The send back started a refund." }, INVALID]}
          />
          <EndpointRef
            method="POST"
            path={`${ESC}/:id/cancel`}
            summary="The payer cancels. Customer path only."
            pathParams={ID}
            body={[NOTE, VERSION]}
            request={`{ "note": "Changed my mind", "version": 1 }`}
            response={DETAIL}
            states={[{ code: "200 REFUNDING", tone: "pending", detail: "The cancel started a refund." }, INVALID]}
          />

          <h3 className="docs-ref-group" id="ref-cancel">Cancel and dispute</h3>
          <EndpointRef
            method="POST"
            path={`${ESC}/:id/cancellation`}
            summary="One side asks to cancel. The status becomes CANCELLATION_REQUESTED."
            pathParams={ID}
            body={[NOTE, VERSION]}
            request={`{ "note": "Please cancel", "version": 1 }`}
            response={DETAIL}
            states={[{ code: "200 CANCELLATION_REQUESTED", tone: "pending", detail: "The other side must agree." }, INVALID]}
          />
          <EndpointRef
            method="POST"
            path={`${ESC}/:id/cancellation/agree`}
            summary="The other side agrees to cancel. Scan refunds the payer."
            pathParams={ID}
            body={[NOTE, VERSION]}
            request={`{ "version": 1 }`}
            response={DETAIL}
            states={[{ code: "200 REFUNDING", tone: "pending", detail: "The agreement started a refund." }, INVALID]}
          />
          <EndpointRef
            method="POST"
            path={`${ESC}/:id/cancellation/withdraw`}
            summary="The side that asked to cancel withdraws the request."
            pathParams={ID}
            body={[NOTE, VERSION]}
            request={`{ "version": 1 }`}
            response={DETAIL}
            states={[{ code: "200", tone: "ok", detail: "The status goes back to the status before the request." }, INVALID]}
          />
          <EndpointRef
            id="ref-dispute"
            method="POST"
            path={`${ESC}/:id/disputes`}
            summary="Opens a dispute. The status becomes DISPUTED and dispute_open is true."
            pathParams={ID}
            body={[
              { name: "reason", type: "string", required: true, description: <>{c("NOT_AS_DESCRIBED")}, {c("REQUIREMENT_NOT_MET")}, {c("GOODS_NOT_RECEIVED")}, {c("PAYER_NOT_RELEASING")}, {c("RECIPIENT_UNRESPONSIVE")}, or {c("OTHER")}.</> },
              { name: "description", type: "string", required: true, description: "What went wrong. 20 to 2000 characters." },
              { name: "idempotency_key", type: "string", required: true, description: "A UUID for this dispute." },
              { name: "requirement_ids", type: "string[]", description: "Up to 10 requirements that the dispute is about." },
            ]}
            request={`{
  "reason": "GOODS_NOT_RECEIVED",
  "description": "The order never arrived at the address on the receipt.",
  "idempotency_key": "7c9e6679-7425-40de-944b-e07fc1f90ae7"
}`}
            response={DETAIL}
            states={[
              { code: "200 DISPUTED", tone: "failed", detail: "Scan opened a support case." },
              INVALID,
              { code: "422", tone: "error", detail: "reason is not known, description is too short, or idempotency_key is not a UUID." },
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default Escrow;
