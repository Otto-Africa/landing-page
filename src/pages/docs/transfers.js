import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import {
  PageIntro,
  Facts,
  Part,
  Steps,
  Step,
  ExampleSwitcher,
  SimpleTable,
  Note,
} from "../../components/docs/Guide";
import "./docs.css";

const BASE = "/api/money-flow/v1";

const QUOTE_REQUEST = `{
  "intent": "SEND_SCAN",
  "subject_ref": { "type": "SCAN_TAG", "id": "ama" },
  "amount_minor": 2000,
  "source_id": "src_wallet"
}`;

const QUOTE_RESPONSE = `{
  "message": "success",
  "data": {
    "quote_id": "qt_6ba7b810-9dad-11d1-80b4-00c04fd430c8",
    "intent": "SEND_SCAN",
    "subject_ref": { "type": "SCAN_TAG", "id": "ama" },
    "amount_minor": 2000,
    "fee_minor": 0,
    "total_debit_minor": 2000,
    "currency": "GHS",
    "eta": { "kind": "INSTANT" },
    "allowed_sources": ["WALLET"],
    "default_source_id": "src_wallet",
    "shortfall_minor": 0,
    "button_label": "Send GHS 20.00",
    "required_acks": [],
    "warnings": [],
    "expires_at": "2026-12-09T14:05:00.000Z"
  }
}`;

const PIN_REQUEST = `{
  "method": "PIN",
  "credential": "147258",
  "quote_id": "qt_6ba7b810-9dad-11d1-80b4-00c04fd430c8"
}`;

const PIN_RESPONSE = `{
  "message": "success",
  "data": { "auth_token": "6ba7b814-9dad-11d1-80b4-00c04fd430c8" }
}`;

const SUBMIT_REQUEST = `{
  "intent": "SEND_SCAN",
  "subject_ref": { "type": "SCAN_CUSTOMER", "id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8" },
  "quote_id": "qt_6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  "source_id": "src_wallet",
  "auth_token": "6ba7b814-9dad-11d1-80b4-00c04fd430c8",
  "note": "Lunch"
}`;

const TRANSACTION_RESPONSE = `{
  "message": "success",
  "data": {
    "txn_id": "mf_6ba7b815",
    "status": "PROCESSING",
    "intent": "SEND_SCAN",
    "subject_ref": { "type": "SCAN_CUSTOMER", "id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8" },
    "amount_minor": 2000,
    "fee_minor": 0,
    "currency": "GHS",
    "source": { "id": "src_wallet", "type": "WALLET" },
    "destination": { "id": "ama", "type": "SCAN_USER", "display_name": "Ama" },
    "created_at": "2026-12-09T13:20:00.000Z",
    "result": { "reference": "FL-6ba7b816" }
  }
}`;

const ERROR_RESPONSE = `{
  "error": true,
  "code": "AUTH_FAILED",
  "message": "Wrong PIN.",
  "errors": { "code": ["AUTH_FAILED"] }
}`;

/** One example quote body for each intent. */
const QUOTE_EXAMPLES = [
  {
    label: "SEND_SCAN",
    note: "Send to a Scan customer or business by tag.",
    code: `{
  "intent": "SEND_SCAN",
  "subject_ref": { "type": "SCAN_TAG", "id": "ama" },
  "amount_minor": 2000,
  "source_id": "src_wallet",
  "extras": { "bill_split_share_id": "share_123" }
}`,
  },
  {
    label: "SEND_MOMO",
    note: "Send to a mobile money number.",
    code: `{
  "intent": "SEND_MOMO",
  "subject_ref": { "type": "MOMO_LOOKUP", "msisdn": "233241234567", "network": "MTN" },
  "amount_minor": 2000,
  "source_id": "src_wallet",
  "extras": { "bill_id": "bill_123" }
}`,
  },
  {
    label: "SEND_BANK",
    note: "Send to a bank account.",
    code: `{
  "intent": "SEND_BANK",
  "subject_ref": {
    "type": "BANK_ACCOUNT_LOOKUP",
    "bank_code": "300302",
    "bank_name": "Example Bank",
    "account_number": "1234567890"
  },
  "amount_minor": 10000,
  "source_id": "src_wallet"
}`,
  },
  {
    label: "PAY_MERCHANT",
    note: "Pay a business by tag. promo_code and qr_id are optional.",
    code: `{
  "intent": "PAY_MERCHANT",
  "subject_ref": { "type": "SCAN_TAG", "id": "shop" },
  "amount_minor": 5000,
  "source_id": "src_wallet",
  "extras": { "promo_code": "WELCOME", "qr_id": "qr_123" }
}`,
  },
  {
    label: "FULFIL_PAYMENT_REQUEST",
    note: "Pay a request that a business sent.",
    code: `{
  "intent": "FULFIL_PAYMENT_REQUEST",
  "subject_ref": { "type": "PAYMENT_REQUEST", "id": "req_123" },
  "amount_minor": 5000,
  "source_id": "src_wallet",
  "extras": { "collect_ids": ["col_1", "col_2"] }
}`,
  },
  {
    label: "TOPUP_WALLET",
    note: "Add money to the caller's own wallet.",
    code: `{
  "intent": "TOPUP_WALLET",
  "subject_ref": { "type": "SCAN_WALLET", "id": "self" },
  "amount_minor": 2000,
  "source_id": "src_wallet"
}`,
  },
  {
    label: "GIFT_SELF",
    note: "Buy a gift card for the caller.",
    code: `{
  "intent": "GIFT_SELF",
  "subject_ref": { "type": "GIFT_BRAND", "id": "42" },
  "amount_minor": 5000,
  "source_id": "src_wallet",
  "extras": { "message": "For me" }
}`,
  },
  {
    label: "GIFT_OTHER",
    note: "Buy a gift card for another person. send_at is optional.",
    code: `{
  "intent": "GIFT_OTHER",
  "subject_ref": { "type": "GIFT_BRAND", "id": "42" },
  "amount_minor": 5000,
  "source_id": "src_wallet",
  "extras": {
    "recipient": { "kind": "PHONE", "value": "233241234567", "name": "Ama" },
    "message": "Happy birthday",
    "send_at": "2026-12-25T09:00:00.000Z"
  }
}`,
  },
  {
    label: "GIFT_SHARE",
    note: "Share value from a gift card the caller owns. The card is the source. Do not send source_id, or send src_gift_ plus the card id.",
    code: `{
  "intent": "GIFT_SHARE",
  "subject_ref": { "type": "USER_GIFT_CARD", "id": "42" },
  "amount_minor": 2000,
  "extras": {
    "recipients": [{ "phone": "233241234567", "amount_minor": 2000 }],
    "message": "Share"
  }
}`,
  },
  {
    label: "SAVE_TOPUP",
    note: "Add money to a savings goal.",
    code: `{
  "intent": "SAVE_TOPUP",
  "subject_ref": { "type": "SAVINGS_GOAL", "id": "goal_123" },
  "amount_minor": 10000,
  "source_id": "src_wallet"
}`,
  },
  {
    label: "WITHDRAW_PLAN",
    note: "Take money out of a savings goal or a fixed deposit.",
    code: `{
  "intent": "WITHDRAW_PLAN",
  "subject_ref": { "type": "SAVINGS_GOAL", "id": "goal_123" },
  "amount_minor": 5000,
  "source_id": "src_wallet"
}`,
  },
  {
    label: "INVEST_OPEN",
    note: "Open a new fixed deposit.",
    code: `{
  "intent": "INVEST_OPEN",
  "subject_ref": { "type": "NEW_FIXED_DEPOSIT", "id": "new" },
  "amount_minor": 100000,
  "source_id": "src_wallet",
  "extras": {
    "name": "School fees",
    "tenor_days": 90,
    "auto_rollover": false,
    "capitalize": true,
    "purpose": "fees"
  }
}`,
  },
  {
    label: "INVEST_TOPUP",
    note: "Add money to a fixed deposit.",
    code: `{
  "intent": "INVEST_TOPUP",
  "subject_ref": { "type": "FIXED_DEPOSIT_POSITION", "id": "pos_123" },
  "amount_minor": 100000,
  "source_id": "src_wallet"
}`,
  },
  {
    label: "INVEST_GIFT",
    note: "Give an investment certificate. This intent pays from MoMo, not from src_wallet.",
    code: `{
  "intent": "INVEST_GIFT",
  "subject_ref": { "type": "CERTIFICATE_PRODUCT", "id": "CERT01" },
  "amount_minor": 100000,
  "extras": {
    "recipient_phone": "233241234567",
    "recipient_name": "Ama",
    "message": "For you",
    "color_code": "F24F4E"
  }
}`,
  },
];

const c = (text) => <code>{text}</code>;

/** What the quote sends, what the submit sends, and the extras each intent accepts. */
const INTENT_ROWS = [
  ["SEND_SCAN", "Both", c("SCAN_TAG"), <>{c("SCAN_CUSTOMER")} or {c("SCAN_BUSINESS")} (UUID)</>, <>{c("bill_split_share_id")}, {c("bill_id")}, {c("escrow")}</>],
  ["SEND_MOMO", "Both", c("MOMO_LOOKUP"), <>{c("MOMO_BENEFICIARY")} (UUID from the quote)</>, c("bill_id")],
  ["SEND_BANK", "Both", c("BANK_ACCOUNT_LOOKUP"), <>{c("BANK_BENEFICIARY")} (UUID from the quote)</>, c("bill_id")],
  ["TOPUP_WALLET", "Both", <>{c("SCAN_WALLET")}, id {c("self")}</>, "Same as quote", "None"],
  ["PAY_MERCHANT", "Customer", c("SCAN_TAG"), <>{c("SCAN_BUSINESS")} (UUID)</>, <>{c("promo_code")}, {c("escrow")}, {c("collect_request_id")}, {c("collect_ids")}, {c("qr_id")}</>],
  ["FULFIL_PAYMENT_REQUEST", "Customer", c("PAYMENT_REQUEST"), "Same as quote", <>Same as {c("PAY_MERCHANT")}</>],
  ["GIFT_SELF", "Customer", <>{c("GIFT_BRAND")} (number)</>, "Same as quote", <>{c("message")}</>],
  ["GIFT_OTHER", "Customer", <>{c("GIFT_BRAND")} (number)</>, "Same as quote", <>{c("recipient")}, {c("message")}, {c("send_at")}</>],
  ["GIFT_SHARE", "Customer", <>{c("USER_GIFT_CARD")} (number)</>, "Same as quote", <>{c("recipients")} (1 to 20), {c("message")}</>],
  ["SAVE_TOPUP", "Customer", c("SAVINGS_GOAL"), "Same as quote", "None"],
  ["WITHDRAW_PLAN", "Customer", <>{c("SAVINGS_GOAL")} or {c("FIXED_DEPOSIT_POSITION")}</>, "Same as quote", "None"],
  ["INVEST_OPEN", "Customer", <>{c("NEW_FIXED_DEPOSIT")}, id {c("new")}</>, "Same as quote", <>{c("name")}, {c("tenor_days")}, {c("auto_rollover")}, {c("capitalize")}, {c("purpose")}</>],
  ["INVEST_TOPUP", "Customer", c("FIXED_DEPOSIT_POSITION"), "Same as quote", "None"],
  ["INVEST_GIFT", "Customer", <>{c("CERTIFICATE_PRODUCT")} (code, 1 to 8 characters)</>, "Same as quote", <>{c("recipient_phone")}, {c("recipient_name")}, {c("message")}, {c("color_code")}, {c("recipient_kyc")}</>],
].map(([intent, who, ...rest]) => [
  <>
    {c(intent)}
    <br />
    <span className="docs-tag">{who === "Both" ? "Customer and business" : "Customer"}</span>
  </>,
  ...rest,
]);

/** What the app shows the person for each status. */
const STATUS_ROWS = [
  [c("SUCCEEDED"), "200", "Show success. The transaction is complete."],
  [c("PROCESSING"), "202", "Show “Sending”. Read the transaction again later."],
  [c("PENDING_SETTLEMENT"), "202", "Show “Sending”. Settlement is not complete."],
  [c("AWAITING_USER_ACTION"), "200", <>Tell the payer to approve the MoMo prompt or finish card checkout. Read {c("user_action")}.</>],
  [c("CREATED"), "200", "Show “Sending”. Scan recorded the transaction and did not send it yet."],
  [c("FAILED"), "200", <>Show the failure. Read {c("failure.retryable")} before you get a new quote.</>],
  [c("EXPIRED"), "200", "Show that the time ended. Get a new quote."],
  [c("CANCELLED"), "200", "Show that the payer cancelled the prompt."],
];

const LOOKUP_ROWS = [
  [c("POST"), c(`${BASE}/destinations/resolve`), <>Find a Scan person by phone, email, name, or tag. Body: {c("query")}.</>],
  [c("GET"), c(`${BASE}/destinations/recents`), "List the recent recipients of the caller."],
  [c("POST"), c(`${BASE}/momo/resolve`), <>Get the name on a MoMo number. Body: {c("msisdn")}, {c("network")}.</>],
  [c("POST"), c(`${BASE}/banks/resolve`), <>Get the name on a bank account. Body: {c("bank_code")}, {c("account_number")}.</>],
  [c("GET"), c(`${BASE}/banks`), "List the banks."],
  [c("GET"), c(`${BASE}/wallet`), "Read the customer wallet."],
  [c("GET"), c(`${BASE}/funding-sources`), "List the sources the customer can pay from."],
  [c("GET"), c(`${BASE}/readiness`), "Find which rails can move money now."],
];

const MORE_ROWS = [
  [c("GET"), c(`${BASE}/transactions?idempotency_key=`), "Find a transaction by its Idempotency-Key."],
  [c("GET"), c(`${BASE}/transactions/pending`), "List the transactions that are not complete."],
  [c("POST"), c(`${BASE}/transactions/:id/retry-prompt`), "Send the MoMo prompt again. Customer session only."],
  [c("POST"), c(`${BASE}/transactions/:id/cancel`), "Cancel a prompt that the payer did not approve. Customer session only."],
];

const LEGACY_ROWS = [
  [c("POST"), c("/api/merchant/transfer"), "Create a merchant payout."],
  [c("GET"), c("/api/merchant/transfer/:id"), "Read that payout."],
  [c("POST"), c("/api/merchant/transfer/:id/settle"), "Settle a pay-later payout."],
  [c("POST"), c("/api/merchant/external-transfers/momo/validate"), "Get the name on a MoMo number before a legacy payout."],
];

/**
 * Transfers: one API for every money movement. Guide first, then reference.
 */
const Transfers = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide", label: "Send money" },
    { href: "#show-status", label: "Show the status", depth: 2 },
    { href: "#intents", label: "Choose an intent", depth: 2 },
    { href: "#reference", label: "Reference" },
    { href: "#ref-quote", label: "Create a quote", depth: 2 },
    { href: "#ref-verify", label: "Check the PIN", depth: 2 },
    { href: "#ref-submit", label: "Submit", depth: 2 },
    { href: "#ref-read", label: "Read a transaction", depth: 2 },
    { href: "#ref-lookup", label: "Lookups", depth: 2 },
    { href: "#ref-more", label: "Other calls", depth: 2 },
    { href: "#ref-errors", label: "Errors", depth: 2 },
    { href: "#ref-legacy", label: "Earlier payout paths", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Transfers API - Scan Africa Documentation"
        description="Move money with the Scan money-flow API. Get a quote, check the PIN, then submit."
        keywords="Scan transfers, money flow, wallet transfer, mobile money, bank payout"
        url="https://ottoafrica.com/docs/transfers"
      />
      <DocsLayout currentPage="/docs/transfers" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Payments"
            title="Transfers"
            lead="Use one API to move money. Sends, merchant pays, gift cards, savings, and investments use the same three calls."
            notFor={
              <>
                To ask a customer for money, use <Link to="/docs/payments">Payments</Link>. To split or hold a payment, use{" "}
                <Link to="/docs/bill-splits">Bill splits</Link> or <Link to="/docs/escrow">Escrow</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base path", value: c(BASE) },
              { label: "Sign in", value: <>Bearer API key. See <Link to="/docs/authentication">Authentication</Link>.</> },
              { label: "Amounts", value: <>Pesewas. {c("2000")} is GHS 20.00.</> },
              { label: "Sessions", value: "Customer or business. A business can use four intents." },
            ]}
          />

          <Part id="guide" label="Guide" title="Send money">
            Do these steps in this order. Each step links to its call in the reference.
          </Part>

          <Steps>
            <Step title="Confirm the recipient" optional call={{ method: "POST", path: `${BASE}/momo/resolve`, href: "#ref-lookup" }}>
              <p>Show the recipient name to the person before they pay.</p>
              <p>Use the lookup calls for a Scan person, a MoMo number, or a bank account.</p>
            </Step>
            <Step title="Get a quote" call={{ method: "POST", path: `${BASE}/quotes`, href: "#ref-quote" }}>
              <p>
                Send the intent, the recipient, and the amount. The quote gives the fee and the total.
              </p>
              <p>
                Show {c("total_debit_minor")} to the person. The quote expires after five minutes.
              </p>
            </Step>
            <Step title="Check the PIN" call={{ method: "POST", path: `${BASE}/auth/verify`, href: "#ref-verify" }}>
              <p>Send the six-digit transaction PIN with the {c("quote_id")}.</p>
              <p>You get an {c("auth_token")}. Use it one time, in the next two minutes.</p>
            </Step>
            <Step title="Submit the transaction" call={{ method: "POST", path: `${BASE}/transactions`, href: "#ref-submit" }}>
              <p>
                Send the {c("quote_id")} and the {c("auth_token")}. Put a new UUID in the {c("Idempotency-Key")} header.
              </p>
              <p>
                If the submit times out, find it by that key. Do not submit again before you look.
              </p>
            </Step>
            <Step title="Wait for the final status" call={{ method: "GET", path: `${BASE}/transactions/:id`, href: "#ref-read" }}>
              <p>
                HTTP 202 means Scan accepted the transaction. The money did not arrive yet.
              </p>
              <p>
                Read the transaction again until the status is final. Show success only for {c("SUCCEEDED")}.
              </p>
            </Step>
          </Steps>

          <h3 id="show-status">Show the status</h3>
          <p>The submit and the read return the same body. Use {c("status")} to choose what the app shows.</p>
          <SimpleTable head={["Status", "HTTP", "What to show"]} rows={STATUS_ROWS} />

          <h3 id="intents">Choose an intent</h3>
          <p>
            The {c("intent")} tells Scan what the money is for. The intent sets the shape of {c("subject_ref")} and the keys that {c("extras")} accepts.
          </p>
          <p>
            Some intents use a different {c("subject_ref")} on submit. For example, you quote {c("SEND_SCAN")} with a tag. You submit it with the UUID of the customer or business.
          </p>
          <SimpleTable head={["Intent", "Quote subject_ref", "Submit subject_ref", "extras keys"]} rows={INTENT_ROWS} />
          <Note title="Rules for extras">
            <p>Every intent also accepts {c("acks")} in {c("extras")}. Scan rejects any other key.</p>
            <p>A business session gets {c("422 PRODUCT_UNAVAILABLE")} for an intent with the Customer tag.</p>
          </Note>
          <p>Pick an intent to see its quote body.</p>
          <ExampleSwitcher examples={QUOTE_EXAMPLES} />

          <Part id="reference" label="Reference" title="Calls">
            What each call takes and what it returns.
          </Part>

          <EndpointRef
            id="ref-quote"
            method="POST"
            path={`${BASE}/quotes`}
            summary="Creates a quote. The quote finds the recipient and gives the fee. A quote expires after five minutes."
            body={[
              { name: "intent", type: "string", required: true, description: <>What the money is for. See <a href="#intents">Choose an intent</a>.</> },
              { name: "subject_ref", type: "object", required: true, description: <>Who or what gets the money. The intent sets the shape.</> },
              { name: "amount_minor", type: "integer", required: true, description: "The amount in pesewas." },
              { name: "source_id", type: "string", description: <>Where the money comes from. The default is {c("src_wallet")}.</> },
              { name: "extras", type: "object", description: "More fields for the intent. Scan rejects a key that the intent does not accept." },
            ]}
            returns={[
              { name: "quote_id", type: "string", description: "Send this to the PIN check and to the submit." },
              { name: "fee_minor", type: "integer", description: "The fee in pesewas." },
              { name: "total_debit_minor", type: "integer", description: "The amount plus the fee. Show this to the person." },
              { name: "eta.kind", type: "string", description: <>{c("INSTANT")} or {c("MINUTES")}.</> },
              { name: "shortfall_minor", type: "integer", description: "The money that the source does not have. 0 when the balance is enough." },
              { name: "required_acks", type: "string[]", description: <>{c("INVESTMENT_RISK")} or {c("ESCROW_TERMS")}. Send each one back on submit in {c("acknowledgements")}.</> },
              { name: "expires_at", type: "string", description: "The time the quote expires. ISO 8601." },
            ]}
            request={QUOTE_REQUEST}
            response={QUOTE_RESPONSE}
            states={[
              { code: "200", tone: "ok", detail: "Scan created the quote." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "A field is missing, or extras has a key that the intent does not accept." },
              { code: "422 PRODUCT_UNAVAILABLE", tone: "error", detail: "A business session used an intent that is for customers only." },
              { code: "503 RAIL_UNAVAILABLE", tone: "failed", detail: "MoMo or bank is off, or Scan cannot read the source balance." },
              { code: "401 UNAUTHORIZED", tone: "error", detail: "The caller is not signed in." },
            ]}
          />

          <EndpointRef
            id="ref-verify"
            method="POST"
            path={`${BASE}/auth/verify`}
            summary="Checks the transaction PIN for one quote. The token is for one submit and expires after two minutes."
            body={[
              { name: "method", type: "string", required: true, description: <>Always {c("PIN")}.</> },
              { name: "credential", type: "string", required: true, description: "The six-digit transaction PIN." },
              { name: "quote_id", type: "string", required: true, description: "The quote that the PIN approves." },
            ]}
            returns={[{ name: "auth_token", type: "string", description: "Send this on the submit." }]}
            request={PIN_REQUEST}
            response={PIN_RESPONSE}
            states={[
              { code: "200", tone: "ok", detail: "The PIN is correct." },
              { code: "403 AUTH_FAILED", tone: "failed", detail: <>The PIN is wrong, or {c("method")} is not PIN.</> },
              { code: "423 AUTH_LOCKED", tone: "failed", detail: "Five wrong PINs. Try again after 15 minutes." },
              { code: "409 QUOTE_EXPIRED", tone: "error", detail: "The quote does not exist or is older than five minutes. Get a new quote." },
            ]}
          />

          <EndpointRef
            id="ref-submit"
            method="POST"
            path={`${BASE}/transactions`}
            summary={
              <>
                Starts the transaction. HTTP 202 means Scan accepted it and the money did not arrive yet. HTTP 200 means it reached a status that the table in{" "}
                <a href="#show-status">Show the status</a> explains.
              </>
            }
            headers={[
              { name: "Idempotency-Key", type: "UUID v4", required: true, description: "A new UUID for each new transaction. Use it to find the transaction after a timeout." },
            ]}
            body={[
              { name: "intent", type: "string", required: true, description: "The same intent as the quote." },
              { name: "subject_ref", type: "object", required: true, description: <>The submit form of the recipient. See <a href="#intents">Choose an intent</a>.</> },
              { name: "quote_id", type: "string", required: true, description: "From the quote." },
              { name: "source_id", type: "string", required: true, description: <>Where the money comes from. Usually {c("src_wallet")}.</> },
              { name: "auth_token", type: "string", required: true, description: "From the PIN check." },
              { name: "acknowledgements", type: "string[]", description: <>Each value from {c("required_acks")} on the quote.</> },
              { name: "note", type: "string", description: "A note for the recipient. 80 characters or fewer." },
            ]}
            returns={[
              { name: "txn_id", type: "string", description: "The transaction id. Use it to read the transaction." },
              { name: "status", type: "string", description: <>See <a href="#show-status">Show the status</a>.</> },
              { name: "result.reference", type: "string", description: "The provider reference for this transaction." },
              { name: "failure", type: "object", description: <>Only when {c("status")} is {c("FAILED")}. Contains {c("code")}, {c("message")}, and {c("retryable")}.</> },
              { name: "user_action", type: "object", description: <>Only when {c("status")} is {c("AWAITING_USER_ACTION")}. Tells the payer what to do.</> },
            ]}
            request={SUBMIT_REQUEST}
            response={TRANSACTION_RESPONSE}
            requestNote="Put Idempotency-Key in the header. Do not send destination, extras, or idempotency_key in the body."
            states={[
              { code: "SUCCEEDED", tone: "ok", detail: "HTTP 200. The transaction is complete." },
              { code: "PROCESSING", tone: "pending", detail: "HTTP 202. Scan accepted it. The recipient did not get the money yet." },
              { code: "PENDING_SETTLEMENT", tone: "pending", detail: "HTTP 202. Scan accepted it. Settlement is not complete." },
              { code: "AWAITING_USER_ACTION", tone: "pending", detail: "The payer must approve MoMo or finish card checkout." },
              { code: "CREATED", tone: "pending", detail: "Scan recorded it and did not send it yet." },
              { code: "FAILED", tone: "failed", detail: "The transaction did not complete. Read failure." },
              { code: "EXPIRED", tone: "failed", detail: "The prompt time or the quote time ended." },
              { code: "CANCELLED", tone: "failed", detail: "The payer cancelled a prompt before approval." },
            ]}
          />

          <EndpointRef
            id="ref-read"
            method="GET"
            path={`${BASE}/transactions/:id`}
            summary="Reads one transaction. The body is the same as the submit response. This call also reads transactions that started outside this API."
            pathParams={[{ name: "id", type: "string", required: true, description: <>The {c("txn_id")}.</> }]}
            response={TRANSACTION_RESPONSE}
            states={[
              { code: "SUCCEEDED", tone: "ok", detail: "Complete." },
              { code: "PROCESSING", tone: "pending", detail: "Not complete. Read again later." },
              { code: "PENDING_SETTLEMENT", tone: "pending", detail: "Not settled. Read again later." },
              { code: "AWAITING_USER_ACTION", tone: "pending", detail: <>The payer must act. {c("cancellable")} is true only before approval.</> },
              { code: "FAILED", tone: "failed", detail: <>Stopped. Read {c("failure.retryable")} before you get a new quote.</> },
              { code: "EXPIRED", tone: "failed", detail: "The time ended." },
              { code: "CANCELLED", tone: "failed", detail: "The payer cancelled a prompt before approval." },
            ]}
          />

          <h3 className="docs-ref-group" id="ref-lookup">Lookups</h3>
          <p>These calls read data. They do not move money.</p>
          <SimpleTable head={["Method", "Path", "What it does"]} rows={LOOKUP_ROWS} />

          <h3 className="docs-ref-group" id="ref-more">Other calls</h3>
          <SimpleTable head={["Method", "Path", "What it does"]} rows={MORE_ROWS} />

          <h3 className="docs-ref-group" id="ref-errors">Errors</h3>
          <p>
            Every error uses this body. {c("code")} is the state. The HTTP status is in the states list of each call.
          </p>
          <ExampleSwitcher examples={[{ label: "Error body", code: ERROR_RESPONSE }]} />

          <h3 className="docs-ref-group" id="ref-legacy">Earlier payout paths</h3>
          <p>
            Use money flow for new transactions. These paths stay open for merchant payouts that already exist.
          </p>
          <SimpleTable head={["Method", "Path", "What it does"]} rows={LEGACY_ROWS} />
        </div>
      </DocsLayout>
    </>
  );
};

export default Transfers;
