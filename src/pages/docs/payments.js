import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable, Note } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;
const COL = "/api/merchant/collect";
const PUB = "/api/public/collect/:publicId";

const IDEMPOTENCY_HEADER = {
  name: "Idempotency-Key",
  type: "string",
  required: true,
  description: "A new key for each new collect. 8 characters or more. The same key returns the same collect.",
};

const COLLECT_REQUEST = `{
  "amount_minor": 1000,
  "currency": "GHS",
  "description": "Invoice 1042",
  "recipient_name": "Ama Mensah",
  "issue_invoice": true
}`;

const COLLECT_RESPONSE = `{
  "message": "success",
  "data": {
    "public_id": "col_0123456789abcdef",
    "paymentIntentPublicId": "col_0123456789abcdef",
    "collectIntentPublicRef": "C-1042",
    "status": "awaiting_payment",
    "amount_minor": 1000,
    "subtotal_minor": 1000,
    "discount_minor": 0,
    "tax_minor": 0,
    "payable_minor": 1000,
    "currency": "GHS",
    "invoice": { "doc_number": "INV-1042", "status": "open" },
    "payment_options": {
      "qr_id": "col_0123456789abcdef",
      "amount_major": "10.00",
      "share_url": "https://ottoafrica.com/pay/col_0123456789abcdef"
    }
  }
}`;

const READ_RESPONSE = `{
  "message": "success",
  "data": {
    "public_id": "col_0123456789abcdef",
    "status": "awaiting_payment",
    "amount_minor": 1000,
    "amount_paid_minor": 0,
    "discount_minor": 0,
    "balance_due_minor": 1000,
    "currency": "GHS",
    "payer_name": null,
    "invoice": { "doc_number": "INV-1042", "status": "open" }
  }
}`;

const BILL_REQUEST = `{
  "amount_minor": 5000,
  "currency": "GHS",
  "pay_mode": "manual_recorded",
  "manual_source": "cash",
  "recipient_name": "Ama Mensah",
  "idempotency_key": "7c9e6679-7425-40de-944b-e07fc1f90ae7"
}`;

const STATUS_ROWS = [
  [c("awaiting_payment"), "The collect is open. The payer can pay it."],
  [c("paid"), <>The payer paid. {c("balance_due_minor")} is 0.</>],
  [c("cancelled"), "The business cancelled it."],
  [c("expired"), "The pay time ended."],
];

/**
 * Payments: get money into a business. Three tasks, then the reference.
 */
const Payments = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide-collect", label: "Collect a payment" },
    { href: "#collect-status", label: "Collect statuses", depth: 2 },
    { href: "#guide-request", label: "Request from a customer" },
    { href: "#guide-bill", label: "Record a bill" },
    { href: "#reference", label: "Reference" },
    { href: "#ref-collects", label: "Collects", depth: 2 },
    { href: "#ref-invoice", label: "Invoices", depth: 2 },
    { href: "#ref-pricing", label: "Discounts and loyalty", depth: 2 },
    { href: "#ref-requests", label: "Payment requests", depth: 2 },
    { href: "#ref-public", label: "Pay page calls", depth: 2 },
    { href: "#ref-bills", label: "Bills", depth: 2 },
    { href: "#ref-ratings", label: "Ratings", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Payments API - Scan Africa Documentation"
        description="Collect money with the Scan API. Create a collect, share the pay link, and confirm the payment."
        keywords="Scan payments API, collect, invoice, payment request, merchant API"
        url="https://ottoafrica.com/docs/payments"
      />
      <DocsLayout currentPage="/docs/payments" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Payments"
            title="Collect and payout"
            lead="Get money into a business. Create a collect, share the pay link or QR, and confirm the payment."
            notFor={
              <>
                To send money out, use <Link to="/docs/transfers">Transfers</Link>. To get collect events, use{" "}
                <Link to="/docs/webhooks">Webhooks</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base path", value: c(COL) },
              { label: "Sign in", value: <>Business Bearer API key. See <Link to="/docs/authentication">Authentication</Link>.</> },
              { label: "Amounts", value: <>Pesewas. {c("1000")} is GHS 10.00.</> },
              { label: "Create calls", value: <>Send an {c("Idempotency-Key")} header.</> },
            ]}
          />

          <Part id="guide-collect" label="Guide" title="Collect a payment">
            Use a collect for a sale, an invoice, or a QR at the till.
          </Part>
          <Steps>
            <Step title="Check the total" optional call={{ method: "POST", path: `${COL}/quote`, href: "#ref-quote" }}>
              <p>Send the amount and any discount or tax. The quote gives the payable amount. Scan does not save it.</p>
            </Step>
            <Step title="Create the collect" call={{ method: "POST", path: COL, href: "#ref-create" }}>
              <p>Send the amount with an {c("Idempotency-Key")} header. The collect starts as {c("awaiting_payment")}.</p>
              <p>
                To issue an invoice, set {c("issue_invoice")} to true and send {c("recipient_name")}.
              </p>
            </Step>
            <Step title="Give the payer the pay link" call={{ method: "POST", path: `${COL}/:id/share`, href: "#ref-share" }}>
              <p>
                The response has {c("payment_options.share_url")} and {c("payment_options.qr_id")}. Show the QR, or send the link.
              </p>
              <p>To email the invoice from Scan, use the share call.</p>
            </Step>
            <Step title="The payer pays">
              <p>The Scan pay page takes card or MoMo. You do not need to build a pay page.</p>
              <p>
                To build your own pay page, use the <a href="#ref-public">pay page calls</a>.
              </p>
            </Step>
            <Step title="Confirm the payment" call={{ method: "GET", path: `${COL}/:id`, href: "#ref-read" }}>
              <p>
                Scan sends {c("collect.paid")} to your webhook when the collect settles. You can also read the collect until its status is {c("paid")}.
              </p>
              <p>HTTP 200 on create does not mean that the payer paid.</p>
            </Step>
          </Steps>

          <h3 id="collect-status">Collect statuses</h3>
          <SimpleTable head={["Status", "Meaning"]} rows={STATUS_ROWS} />

          <Part id="guide-request" label="Guide" title="Request money from one Scan customer">
            The customer gets the request in the Scan app and approves it there.
          </Part>
          <Steps>
            <Step title="Find the customer" call={{ method: "POST", path: `${COL}/requests/customer`, href: "#ref-request-find" }}>
              <p>Send the customer tag or the code from their My QR. Scan returns the name to show.</p>
            </Step>
            <Step title="Send the request" call={{ method: "POST", path: `${COL}/requests`, href: "#ref-request-create" }}>
              <p>Send the same customer reference and the amount, with an {c("Idempotency-Key")} header.</p>
              <p>The request expires at {c("expires_at")}. You cannot change a request after you send it.</p>
            </Step>
            <Step title="Wait for the customer">
              <p>
                The customer pays or declines in the app. The customer pays with the {c("FULFIL_PAYMENT_REQUEST")} intent in{" "}
                <Link to="/docs/transfers">Transfers</Link>.
              </p>
              <p>Read the collect to see the status.</p>
            </Step>
          </Steps>

          <Part id="guide-bill" label="Guide" title="Record a bill">
            Record money that the business pays or owes. This call does not move money.
          </Part>
          <Steps>
            <Step title="Record it" call={{ method: "POST", path: "/api/merchant/transfer", href: "#ref-bill" }}>
              <p>
                Set {c("pay_mode")} to {c("manual_recorded")} for a bill paid outside Scan. Then also send {c("manual_source")}.
              </p>
              <p>Set {c("pay_mode")} to {c("pay_later")} for a bill that is due later.</p>
            </Step>
            <Step title="Settle a pay-later bill" optional call={{ method: "POST", path: "/api/merchant/transfer/:id/settle" }}>
              <p>Settle the bill when the business pays it.</p>
            </Step>
          </Steps>
          <Note tone="warning" title="To send money, use Transfers">
            <p>
              Any other {c("pay_mode")} returns {c("410 USE_MONEY_FLOW")}. Send MoMo, bank, and wallet payouts with{" "}
              <Link to="/docs/transfers">Transfers</Link>.
            </p>
          </Note>

          <Part id="reference" label="Reference" title="Calls">
            What each call takes and what it returns. All collect calls need a business session.
          </Part>

          <h3 className="docs-ref-group" id="ref-collects">Collects</h3>
          <EndpointRef
            id="ref-create"
            method="POST"
            path={COL}
            summary="Creates a collect. The collect starts as awaiting_payment."
            headers={[IDEMPOTENCY_HEADER]}
            body={[
              { name: "amount_minor", type: "integer", required: true, description: "The amount in pesewas. More than 0." },
              { name: "currency", type: "string", description: <>The default is {c("GHS")}.</> },
              { name: "description", type: "string", description: "What the payer pays for. 500 characters or fewer." },
              { name: "recipient_name", type: "string", description: <>The name on the invoice. Required when {c("issue_invoice")} is true.</> },
              { name: "issue_invoice", type: "boolean", description: "Set to true to issue an invoice number now." },
              { name: "due_date", type: "string", description: "The date the invoice is due. ISO 8601." },
              { name: "customer_note", type: "string", description: "A note for the payer. 1000 characters or fewer." },
              { name: "line_items", type: "object[]", description: "The lines on the invoice." },
              { name: "discount_minor", type: "integer", description: "A discount in pesewas. It cannot be more than the amount." },
              { name: "promo_code", type: "string", description: "A promotion code of the business." },
              { name: "tax_rate_codes", type: "string[]", description: "Up to 8 tax rate codes." },
              { name: "loyalty_program_id", type: "integer", description: "An active loyalty program of the business." },
              { name: "collect_mode", type: "string", description: <>{c("platform")} (default) or {c("manual_recorded")}. Use {c("manual_recorded")} for a sale paid outside Scan. Then also send {c("manual_source")}.</> },
            ]}
            returns={[
              { name: "public_id", type: "string", description: "The collect id. Use it in the other collect calls." },
              { name: "status", type: "string", description: <>See <a href="#collect-status">Collect statuses</a>.</> },
              { name: "payable_minor", type: "integer", description: "The amount after discount and tax." },
              { name: "payment_options.share_url", type: "string", description: "The pay link for the payer." },
              { name: "payment_options.qr_id", type: "string", description: "The id to put in a QR code." },
              { name: "invoice", type: "object", description: <>Only when {c("issue_invoice")} is true.</> },
            ]}
            request={COLLECT_REQUEST}
            response={COLLECT_RESPONSE}
            states={[
              { code: "200 awaiting_payment", tone: "pending", detail: "The collect is open." },
              { code: "400", tone: "error", detail: "The Idempotency-Key header is missing or shorter than 8 characters, or amount_minor is missing." },
              { code: "409 IDEMPOTENCY_CONFLICT", tone: "error", detail: "Another collect used this key." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "A field is not valid, or recipient_name is missing on an invoice." },
              { code: "422 DISCOUNT_EXCEEDS_BALANCE", tone: "error", detail: "The discount is more than the amount." },
            ]}
          />
          <EndpointRef
            id="ref-quote"
            method="POST"
            path={`${COL}/quote`}
            summary="Gives the payable amount after discount and tax. Scan does not save the quote."
            body={[
              { name: "amount_minor", type: "integer", required: true, description: "The amount in pesewas." },
              { name: "discount_minor", type: "integer", description: "A discount in pesewas." },
              { name: "tax_rate_codes", type: "string[]", description: "Up to 8 tax rate codes." },
              { name: "tax_minor", type: "integer", description: "A tax amount in pesewas." },
            ]}
            request={`{ "amount_minor": 1000, "currency": "GHS" }`}
            response={`{
  "message": "success",
  "data": { "amount_minor": 1000, "tax_minor": 0, "discount_minor": 0, "payable_minor": 1000, "currency": "GHS" }
}`}
            states={[
              { code: "200", tone: "ok", detail: "payable_minor is the amount that the payer will see." },
              { code: "403", tone: "error", detail: "The caller is not a business." },
            ]}
          />
          <EndpointRef
            id="ref-read"
            method="GET"
            path={`${COL}/:id`}
            summary="Reads one collect."
            pathParams={[{ name: "id", type: "string", required: true, description: <>The {c("public_id")} of the collect.</> }]}
            returns={[
              { name: "status", type: "string", description: <>See <a href="#collect-status">Collect statuses</a>.</> },
              { name: "amount_paid_minor", type: "integer", description: "The money paid so far." },
              { name: "balance_due_minor", type: "integer", description: "The money that the payer still owes." },
              { name: "payer_name", type: "string", description: "The name of the payer. null before payment." },
            ]}
            response={READ_RESPONSE}
            states={[
              { code: "200 awaiting_payment", tone: "pending", detail: "Open. A QR past its time shows as expired while the collect stays open." },
              { code: "200 paid", tone: "ok", detail: "Paid. balance_due_minor is 0." },
              { code: "200 cancelled", tone: "failed", detail: "The business cancelled it." },
              { code: "200 expired", tone: "failed", detail: "The pay time ended." },
            ]}
          />
          <EndpointRef
            method="PUT"
            path={`${COL}/:id`}
            summary="Changes an open collect. Send only the fields to change."
            pathParams={[{ name: "id", type: "string", required: true, description: "The collect id." }]}
            body={[
              { name: "amount_minor", type: "integer", description: "The new amount in pesewas." },
              { name: "description", type: "string", description: "500 characters or fewer." },
              { name: "recipient_name", type: "string", description: "The name on the invoice." },
              { name: "due_date", type: "string", description: "ISO 8601." },
              { name: "customer_note", type: "string", description: "1000 characters or fewer. null removes it." },
              { name: "line_items", type: "object[]", description: "The lines on the invoice." },
              { name: "discount_minor", type: "integer", description: "A discount in pesewas." },
              { name: "tax_rate_codes", type: "string[]", description: "Up to 8 tax rate codes." },
            ]}
            request={`{ "amount_minor": 1200, "description": "Invoice 1042, updated" }`}
            response={`{ "message": "success", "data": { "public_id": "col_0123456789abcdef", "status": "awaiting_payment" } }`}
            states={[
              { code: "200 awaiting_payment", tone: "pending", detail: "Scan changed the open collect." },
              { code: "409 COLLECT_NOT_OPEN", tone: "error", detail: "The collect is paid, cancelled, or expired." },
            ]}
          />
          <EndpointRef
            method="POST"
            path={`${COL}/:id/cancel`}
            summary="Cancels an open collect. No body."
            pathParams={[{ name: "id", type: "string", required: true, description: "The collect id." }]}
            response={`{ "message": "success", "data": { "public_id": "col_0123456789abcdef", "status": "cancelled" } }`}
            states={[
              { code: "200 cancelled", tone: "failed", detail: "Scan cancelled the collect." },
              { code: "409 PAID_COLLECT_CANCEL", tone: "error", detail: "You cannot cancel a paid collect." },
              { code: "409 ALREADY_PAID", tone: "error", detail: "The money already settled." },
            ]}
          />
          <EndpointRef
            method="GET"
            path={`${COL}/:id/timeline`}
            summary="Lists what happened to the collect: created, sent, viewed, reminded, paid, or voided."
            pathParams={[{ name: "id", type: "string", required: true, description: "The collect id." }]}
            response={`{ "message": "success", "data": { "events": [] } }`}
            states={[{ code: "200", tone: "ok", detail: "events is the history of the collect." }]}
          />

          <h3 className="docs-ref-group" id="ref-invoice">Invoices</h3>
          <EndpointRef
            method="POST"
            path={`${COL}/:id/invoice`}
            summary="Issues an invoice for a collect that does not have one. No body."
            pathParams={[{ name: "id", type: "string", required: true, description: "The collect id." }]}
            response={`{ "message": "success", "data": { "invoice": { "doc_number": "INV-1042", "status": "open" } } }`}
            states={[{ code: "200", tone: "ok", detail: "The collect has an invoice number." }]}
          />
          <EndpointRef
            method="GET"
            path={`${COL}/:id/invoice.pdf`}
            summary="Gets the invoice as a PDF file. The body is the file, not JSON."
            pathParams={[{ name: "id", type: "string", required: true, description: "The collect id." }]}
            states={[
              { code: "200", tone: "ok", detail: "The body is the invoice PDF." },
              { code: "404", tone: "error", detail: "The collect has no invoice." },
            ]}
          />
          <EndpointRef
            id="ref-share"
            method="POST"
            path={`${COL}/:id/share`}
            summary="Emails the invoice. Scan users also get a notice in the app."
            pathParams={[{ name: "id", type: "string", required: true, description: "The collect id." }]}
            body={[
              { name: "recipients", type: "string[]", required: true, description: "1 to 20 email addresses." },
              { name: "source", type: "string", description: <>{c("send")} or {c("resend")}.</> },
            ]}
            request={`{ "recipients": ["ama@example.com"] }`}
            response={`{
  "message": "success",
  "data": {
    "sent": true,
    "existing_users_notified": 1,
    "external_recipients": 0,
    "sms_sent": 0,
    "invoice_number": "INV-1042",
    "share_url": "https://ottoafrica.com/pay/col_0123456789abcdef"
  }
}`}
            states={[
              { code: "200", tone: "ok", detail: "Scan sent the email." },
              { code: "422", tone: "error", detail: "recipients is empty or has more than 20 addresses." },
            ]}
          />
          <EndpointRef
            method="POST"
            path={`${COL}/:id/remind`}
            summary="Sends a reminder to the payer."
            pathParams={[{ name: "id", type: "string", required: true, description: "The collect id." }]}
            body={[{ name: "channels", type: "string[]", description: <>{c("email")}, {c("sms")}, or both.</> }]}
            request={`{ "channels": ["email", "sms"] }`}
            response={`{ "message": "success", "data": { "reminded": true } }`}
            states={[{ code: "200", tone: "ok", detail: "Scan sent the reminder." }]}
          />
          <EndpointRef
            method="POST"
            path={`${COL}/:id/sent`}
            summary="Records that the business sent the invoice outside Scan. The collect stays awaiting_payment."
            pathParams={[{ name: "id", type: "string", required: true, description: "The collect id." }]}
            body={[
              { name: "channel", type: "string", required: true, description: <>How the business sent it: {c("whatsapp")}, {c("sms")}, {c("email")}, {c("link")}, or {c("pdf")}.</> },
            ]}
            request={`{ "channel": "whatsapp" }`}
            states={[{ code: "200", tone: "ok", detail: "Scan recorded the send." }]}
          />

          <h3 className="docs-ref-group" id="ref-pricing">Discounts and loyalty</h3>
          <p>These calls do not work on a payment request. To change a request, cancel it and send a new one.</p>
          <EndpointRef
            method="PATCH"
            path={`${COL}/:id/discount`}
            summary="Removes or replaces the discount on an open collect."
            pathParams={[{ name: "id", type: "string", required: true, description: "The collect id." }]}
            body={[
              { name: "action", type: "string", required: true, description: <>{c("remove")}, {c("replace")}, or {c("one_off")}.</> },
              { name: "promotion_id", type: "integer", description: <>The promotion to use. {c("rule_id")} has the same meaning.</> },
              { name: "custom", type: "object", description: <>A discount for this collect only. {c("type")} is {c("percentage")} or {c("fixed_amount")}. {c("value")} is more than 0.</> },
            ]}
            request={`{ "action": "remove" }`}
            states={[
              { code: "200", tone: "ok", detail: "Scan changed the discount." },
              { code: "409 COLLECT_NOT_OPEN", tone: "error", detail: "The collect is not awaiting payment." },
            ]}
          />
          <EndpointRef
            method="POST"
            path={`${COL}/:id/discount-lock`}
            summary="Locks the discount that the payer sees. A later change cannot change it. No body."
            pathParams={[{ name: "id", type: "string", required: true, description: "The collect id." }]}
            states={[{ code: "200", tone: "ok", detail: "Scan locked the discount." }]}
          />
          <EndpointRef
            method="PATCH"
            path={`${COL}/:id/loyalty`}
            summary="Attaches a loyalty program to the collect, or removes it."
            pathParams={[{ name: "id", type: "string", required: true, description: "The collect id." }]}
            body={[
              { name: "action", type: "string", required: true, description: <>{c("replace")} or {c("remove")}.</> },
              { name: "loyalty_program_id", type: "integer", description: <>The program to attach. Send it with {c("replace")}.</> },
            ]}
            request={`{ "action": "replace", "loyalty_program_id": 12 }`}
            states={[{ code: "200", tone: "ok", detail: "Scan changed the loyalty program." }]}
          />

          <h3 className="docs-ref-group" id="ref-requests">Payment requests</h3>
          <EndpointRef
            id="ref-request-find"
            method="POST"
            path={`${COL}/requests/customer`}
            summary="Finds a Scan customer. It does not create a request."
            body={[{ name: "customer_ref", type: "string", required: true, description: "The exact tag of the customer, or the code from their My QR." }]}
            returns={[{ name: "customer", type: "object", description: <>{c("name")} (part hidden), {c("avatar_url")}, and {c("tag")}.</> }]}
            request={`{ "customer_ref": "ama" }`}
            response={`{
  "message": "success",
  "data": { "customer": { "name": "Ama M.", "avatar_url": null, "tag": "ama" } }
}`}
            states={[{ code: "200", tone: "ok", detail: "Show the name, then send the request." }]}
          />
          <EndpointRef
            id="ref-request-create"
            method="POST"
            path={`${COL}/requests`}
            summary="Sends a payment request to one Scan customer. The customer approves it in the app."
            headers={[{ ...IDEMPOTENCY_HEADER, description: "A new key for each new request. 8 characters or more." }]}
            body={[
              { name: "customer_ref", type: "string", required: true, description: "The tag or My QR code of the customer." },
              { name: "amount_minor", type: "integer", required: true, description: "The amount in pesewas. 100 to 5,000,000." },
              { name: "description", type: "string", description: "What the customer pays for. 500 characters or fewer." },
            ]}
            returns={[
              { name: "public_id", type: "string", description: "The id of the request. It is a collect id." },
              { name: "status", type: "string", description: <>Starts as {c("awaiting_payment")}.</> },
              { name: "expires_at", type: "string", description: "The time the request expires. ISO 8601." },
              { name: "customer", type: "object", description: "The customer that gets the request." },
            ]}
            request={`{ "customer_ref": "ama", "amount_minor": 5000, "description": "Table 4" }`}
            response={`{
  "message": "success",
  "data": {
    "public_id": "col_0123456789abcdef",
    "status": "awaiting_payment",
    "amount_minor": 5000,
    "currency": "GHS",
    "approval_required": true,
    "expires_at": "2026-12-09T15:00:00.000Z",
    "customer": { "name": "Ama M.", "avatar_url": null, "tag": "ama" }
  }
}`}
            states={[
              { code: "200 awaiting_payment", tone: "pending", detail: "The customer can pay or decline." },
              { code: "400", tone: "error", detail: "The Idempotency-Key header is missing or shorter than 8 characters." },
              { code: "403 RBAC_DENIED", tone: "error", detail: "The caller is not a business." },
            ]}
          />

          <h3 className="docs-ref-group" id="ref-public">Pay page calls</h3>
          <p>
            Use these calls only to build your own pay page. They do not need a sign-in. {c(":publicId")} is the collect id.
          </p>
          <EndpointRef
            method="GET"
            path={`${PUB}/summary`}
            summary="Reads what the payer must pay."
            response={`{ "message": "success", "data": { "status": "awaiting_payment", "amount_minor": 1000, "currency": "GHS" } }`}
            states={[
              { code: "200 awaiting_payment", tone: "pending", detail: "The payer can start a card or MoMo payment." },
              { code: "200 paid", tone: "ok", detail: "The collect is paid." },
              { code: "409 COLLECT_NOT_OPEN", tone: "error", detail: "The collect is cancelled or expired." },
            ]}
          />
          <EndpointRef
            method="POST"
            path={`${PUB}/card/initiate`}
            summary="Starts a card checkout. No body. Send the payer to checkoutUrl."
            headers={[{ name: "Idempotency-Key", type: "string", required: true, description: "8 characters or more. The same key returns the same checkout." }]}
            returns={[
              { name: "debitRequestId", type: "string", description: "The id of this payment attempt." },
              { name: "checkoutUrl", type: "string", description: "The card checkout page." },
              { name: "expiresAt", type: "string", description: "The time the checkout expires." },
            ]}
            response={`{
  "message": "success",
  "data": {
    "debitRequestId": "ddr_1042",
    "status": "pending",
    "expiresAt": "2026-04-02T10:15:00.000Z",
    "checkoutUrl": "https://checkout.example/pay"
  }
}`}
            states={[
              { code: "200 pending", tone: "pending", detail: "Send the payer to checkoutUrl." },
              { code: "200 approved", tone: "ok", detail: "You sent the same key again after the card payment succeeded." },
              { code: "200 declined", tone: "failed", detail: "The card issuer declined the payment." },
              { code: "200 failed", tone: "failed", detail: "The checkout did not complete." },
              { code: "200 expired", tone: "failed", detail: "The checkout time ended." },
              { code: "200 cancelled", tone: "failed", detail: "The payer cancelled." },
              { code: "409", tone: "error", detail: "The collect is complete or closed." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "The Idempotency-Key header is missing or shorter than 8 characters." },
            ]}
          />
          <EndpointRef
            method="POST"
            path={`${PUB}/direct-debit/initiate`}
            summary="Starts a MoMo debit. The payer approves it on their phone."
            headers={[{ name: "Idempotency-Key", type: "string", required: true, description: "A key for this payment attempt." }]}
            body={[
              { name: "phone", type: "string", required: true, description: "The MoMo number of the payer." },
              { name: "network", type: "string", description: <>The MoMo network, for example {c("MTN")}.</> },
            ]}
            request={`{ "phone": "233241234567", "network": "MTN" }`}
            response={`{
  "message": "success",
  "data": { "debitRequestId": "ddr_1042", "status": "pending", "expiresAt": "2026-04-02T10:15:00.000Z" }
}`}
            states={[
              { code: "200 pending", tone: "pending", detail: "The payer must approve on their phone." },
              { code: "200 approved", tone: "ok", detail: "The debit succeeded." },
              { code: "200 declined", tone: "failed", detail: "The payer declined." },
              { code: "200 failed", tone: "failed", detail: "The debit failed." },
              { code: "409 MOMO_PAYMENT_PENDING", tone: "pending", detail: "A MoMo debit for this collect is in progress." },
              { code: "409 PAYMENT_IN_PROGRESS", tone: "pending", detail: "Another payment for this collect is in progress." },
              { code: "409 ALREADY_PAID", tone: "ok", detail: "The collect is paid." },
            ]}
          />
          <EndpointRef
            method="GET"
            path={`${PUB}/direct-debit/status`}
            summary="Reads the status of a MoMo debit. Read it again until the status is final."
            query={[{ name: "debitRequestId", type: "string", required: true, description: "The id from the initiate call." }]}
            returns={[{ name: "reason", type: "string", description: <>Only when {c("status")} is {c("declined")} or {c("failed")}.</> }]}
            response={`{ "message": "success", "data": { "status": "pending" } }`}
            states={[
              { code: "200 pending", tone: "pending", detail: "The payer did not approve yet." },
              { code: "200 approved", tone: "ok", detail: "Paid." },
              { code: "200 declined", tone: "failed", detail: "The payer declined." },
              { code: "200 failed", tone: "failed", detail: "The debit failed. Read reason." },
              { code: "200 expired", tone: "failed", detail: "The approval time ended." },
              { code: "200 cancelled", tone: "failed", detail: "The debit was cancelled." },
            ]}
          />
          <EndpointRef
            method="POST"
            path={`${PUB}/direct-debit/cancel`}
            summary="Cancels a MoMo debit that is pending."
            response={`{ "message": "success", "data": { "debitRequestId": "ddr_1042", "status": "cancelled" } }`}
            states={[
              { code: "200 cancelled", tone: "failed", detail: "Scan cancelled the debit." },
              { code: "409", tone: "error", detail: "The debit is complete." },
            ]}
          />
          <EndpointRef
            method="GET"
            path="/api/public/pay/resolve/:key"
            summary="Finds what a pay link points to: a collect or a business QR."
            response={`{ "message": "success", "data": { "kind": "collect" } }`}
            states={[
              { code: "200", tone: "ok", detail: "The key points to a collect or a business QR." },
              { code: "404", tone: "error", detail: "Scan does not know the key." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/public/pay/:key/collect"
            summary="Opens a collect from a business pay link. Then pay it with the card or MoMo calls."
            body={[
              { name: "amount_minor", type: "integer", required: true, description: "The amount in pesewas." },
              { name: "idempotency_key", type: "string", required: true, description: "A UUID for this payment." },
            ]}
            request={`{ "amount_minor": 1000, "idempotency_key": "7c9e6679-7425-40de-944b-e07fc1f90ae7" }`}
            response={`{
  "message": "success",
  "data": { "collect_public_id": "col_0123456789abcdef", "amount_minor": 1000, "pay_url": "https://ottoafrica.com/pay/col_0123456789abcdef" }
}`}
            states={[{ code: "200", tone: "pending", detail: "Pay collect_public_id with the card or MoMo calls." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/public/customer-qr/:ref/collect"
            summary="Opens a collect for the person on a customer QR."
            body={[
              { name: "amount_minor", type: "integer", required: true, description: "The amount in pesewas." },
              { name: "idempotency_key", type: "string", required: true, description: "A UUID. The same amount and key return the same collect." },
            ]}
            request={`{ "amount_minor": 1000, "idempotency_key": "7c9e6679-7425-40de-944b-e07fc1f90ae7" }`}
            response={`{ "message": "success", "data": { "collect_public_id": "col_0123456789abcdef", "amount_minor": 1000 } }`}
            states={[
              { code: "200", tone: "pending", detail: "Pay collect_public_id with the card or MoMo calls." },
              { code: "404", tone: "error", detail: "Scan does not know the QR ref." },
            ]}
          />

          <h3 className="docs-ref-group" id="ref-bills">Bills</h3>
          <EndpointRef
            id="ref-bill"
            method="POST"
            path="/api/merchant/transfer"
            summary="Records a bill. It does not move money."
            headers={[{ name: "Idempotency-Key", type: "string", description: <>Send this header, or {c("idempotency_key")} in the body.</> }]}
            body={[
              { name: "amount_minor", type: "integer", required: true, description: "The amount in pesewas." },
              { name: "pay_mode", type: "string", description: <>{c("manual_recorded")} or {c("pay_later")}. Other values return {c("410 USE_MONEY_FLOW")}.</> },
              { name: "manual_source", type: "string", description: <>Required for {c("manual_recorded")}. {c("cash")}, {c("bank")}, {c("mobile_money")}, {c("credit_card")}, {c("petty_cash")}, {c("owner_equity")}, or {c("external")}.</> },
              { name: "recipient_name", type: "string", required: true, description: "Who the business paid or owes." },
              { name: "currency", type: "string", description: <>The default is {c("GHS")}.</> },
              { name: "description", type: "string", description: "500 characters or fewer." },
              { name: "due_date", type: "string", description: <>For {c("pay_later")}. ISO 8601.</> },
              { name: "expense_category", type: "string", description: "The expense category for the books." },
              { name: "idempotency_key", type: "string", description: "A UUID, when you do not send the header." },
            ]}
            request={BILL_REQUEST}
            response={`{
  "message": "success",
  "data": {
    "public_id": "pay_0123456789abcdef",
    "status": "completed",
    "pay_mode": "manual_recorded",
    "execution_source": "merchant_recorded",
    "amount_minor": 5000,
    "currency": "GHS",
    "scan_fee_minor": 0,
    "partner_fee_minor": 0,
    "total_fee_minor": 0,
    "total_debit_minor": 5000
  }
}`}
            states={[
              { code: "200 completed", tone: "ok", detail: "manual_recorded. Scan recorded the bill as paid." },
              { code: "200 open_ap", tone: "pending", detail: "pay_later. The bill is due." },
              { code: "410 USE_MONEY_FLOW", tone: "error", detail: "pay_mode is not manual_recorded or pay_later. Use Transfers." },
              { code: "409 IDEMPOTENCY_CONFLICT", tone: "error", detail: "Another bill used this key." },
              { code: "400", tone: "error", detail: "amount_minor, recipient_name, manual_source, or the key is missing." },
            ]}
          />
          <EndpointRef
            method="GET"
            path="/api/merchant/transfer/:id"
            summary="Reads one bill."
            pathParams={[{ name: "id", type: "string", required: true, description: <>The {c("public_id")} of the bill.</> }]}
            response={`{
  "message": "success",
  "data": {
    "public_id": "pay_0123456789abcdef",
    "status": "completed",
    "pay_mode": "manual_recorded",
    "amount_minor": 5000,
    "amount_paid_minor": 5000,
    "balance_due_minor": 0,
    "currency": "GHS",
    "recipient_name": "Ama Mensah"
  }
}`}
            states={[
              { code: "200 completed", tone: "ok", detail: "A recorded bill that is paid." },
              { code: "200 open_ap", tone: "pending", detail: "A pay-later bill. balance_due_minor is the money still owed." },
              { code: "200 failed", tone: "failed", detail: "Scan could not record the bill." },
              { code: "404", tone: "error", detail: "Scan did not find the bill." },
            ]}
          />

          <h3 className="docs-ref-group" id="ref-ratings">Ratings</h3>
          <p>A customer rates the business that they paid. Customer session only.</p>
          <EndpointRef
            method="POST"
            path="/api/customer/business-ratings"
            summary="Rates the business for one payment."
            body={[
              { name: "source_kind", type: "string", required: true, description: <>{c("MONEY_FLOW")}, {c("BUNDLE")}, {c("COLLECT")}, or {c("ORDER")}.</> },
              { name: "source_ref", type: "string", required: true, description: "The id of the payment." },
              { name: "rating", type: "integer", required: true, description: "1 to 5." },
              { name: "comment", type: "string", description: "What the customer says." },
            ]}
            request={`{
  "source_kind": "MONEY_FLOW",
  "source_ref": "TX-40983011933621317",
  "rating": 5,
  "comment": "Fast at the till"
}`}
            response={`{
  "message": "success",
  "data": { "id": "12", "rating": 5, "business_name": "Ama Shop" }
}`}
            states={[
              { code: "200", tone: "ok", detail: "Scan saved the rating." },
              { code: "409", tone: "error", detail: "The customer already rated this payment." },
              { code: "422", tone: "error", detail: "rating is not 1 to 5, or the payment is not from the caller." },
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default Payments;
