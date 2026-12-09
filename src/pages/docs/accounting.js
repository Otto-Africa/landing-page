import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, Note } from "../../components/docs/Guide";
import "./docs.css";

const BASE = "/api/merchant/accounting";

const c = (text) => <code>{text}</code>;

const MARK_PAID_REQUEST = `{
  "manual_source": "cash",
  "transaction_pin": "147258",
  "amount_minor": 25000
}`;

const MARK_PAID_RESPONSE = `{
  "message": "success",
  "data": {
    "public_id": "col_123",
    "status": "paid",
    "amount_paid_minor": 25000,
    "balance_due_minor": 0
  }
}`;

const PROOF_REQUEST = `{
  "proof_url": "https://example.com/receipt.pdf",
  "file_name": "receipt.pdf"
}`;

const PROOF_RESPONSE = `{
  "message": "success",
  "data": {
    "public_id": "pay_123",
    "proof_url": "https://example.com/receipt.pdf",
    "status": "paid"
  }
}`;

const REMIT_REQUEST = `{
  "amount_minor": 15000,
  "from_account": "scan_wallet",
  "idempotency_key": "8f14e45f-ceea-467f-a0d6-4e9a0c1b2d3e",
  "memo": "VAT for March"
}`;

const REMIT_RESPONSE = `{
  "message": "success",
  "data": {
    "ok": true,
    "ledger_entry_id": 1001,
    "amount_minor": 15000,
    "from_account": "scan_wallet",
    "tax_owed_before_minor": 20000,
    "tax_owed_minor": 5000
  }
}`;

const OPENING_REQUEST = `{
  "as_of": "2026-01-01",
  "idempotency_key": "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
  "lines": [
    {
      "account_code": "1000",
      "side": "DEBIT",
      "amount_minor": 500000,
      "memo": "Opening cash"
    }
  ]
}`;

const OPENING_RESPONSE = `{
  "message": "success",
  "data": {
    "business_id": 12,
    "as_of": "2026-01-01",
    "posted_count": 1,
    "posted_lines": [
      { "ledger_entry_id": 1002, "account_code": "1000", "side": "DEBIT", "amount_minor": 500000 }
    ]
  }
}`;

const CLOSE_REQUEST = `{
  "period_start": "2026-03-01",
  "period_end": "2026-03-31",
  "idempotency_key": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  "lock_prior_period": true
}`;

const CLOSE_RESPONSE = `{
  "message": "success",
  "data": {
    "business_id": 12,
    "period_start": "2026-03-01",
    "period_end": "2026-03-31",
    "state": "LOCKED",
    "retained_earnings_minor": 0,
    "retained_entry_id": null,
    "close_entry_count": 1,
    "lock_applied": true
  }
}`;

const KEY_FIELD = {
  name: "idempotency_key",
  type: "string",
  required: true,
  description: "8 to 191 characters. Use a new UUID for each new post.",
};

/**
 * Merchant accounting: book money that moved outside Scan, remit tax, and close the books.
 */
const Accounting = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide-mark-paid", label: "Mark an invoice paid" },
    { href: "#guide-tax", label: "Remit tax" },
    { href: "#guide-close", label: "Close a period" },
    { href: "#reference", label: "Reference" },
    { href: "#ref-mark-paid", label: "Mark paid", depth: 2 },
    { href: "#ref-proof", label: "Expense proof", depth: 2 },
    { href: "#ref-remit", label: "Remit tax", depth: 2 },
    { href: "#ref-opening", label: "Opening balances", depth: 2 },
    { href: "#ref-close", label: "Period close", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Accounting API - Scan Africa Documentation"
        description="Mark an invoice paid off-platform, attach expense proof, remit tax, post opening balances, and close a period."
        keywords="Scan accounting, mark paid, remit tax, period close"
        url="https://ottoafrica.com/docs/accounting"
      />
      <DocsLayout currentPage="/docs/accounting" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Accounting"
            title="Merchant accounting"
            lead="These five calls record money that already moved, or close the books. They do not start a Scan payout."
            notFor={
              <>
                When Scan must collect the money, use <Link to="/docs/payments">Payments</Link>. When Scan must send the money,
                use <Link to="/docs/transfers">Transfers</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base path", value: c(BASE) },
              { label: "Sign in", value: <>Merchant. Bearer API key. See <Link to="/docs/authentication">Authentication</Link>.</> },
              { label: "Amounts", value: <>Pesewas. {c("25000")} is GHS 250.00.</> },
              { label: "Dates", value: <>{c("as_of")}, {c("period_start")}, and {c("period_end")} are YYYY-MM-DD.</> },
            ]}
          />

          <Part id="guide-mark-paid" label="Guide" title="Mark an invoice paid">
            Use this when a customer paid an invoice in cash, by bank, or outside Scan.
          </Part>

          <Steps>
            <Step title="Record the payment" call={{ method: "POST", path: `${BASE}/collect/:id/mark-paid`, href: "#ref-mark-paid" }}>
              <p>Send how the customer paid in {c("manual_source")}. Send the six-digit <Link to="/docs/pin">transaction PIN</Link>.</p>
              <p>Send {c("amount_minor")} for a part payment. {c("amount_minor")} and {c("paid_at")} are optional.</p>
            </Step>
          </Steps>

          <Part id="guide-tax" label="Guide" title="Remit tax">
            Record tax that the business paid to the tax authority.
          </Part>

          <Steps>
            <Step title="Record the remittance" call={{ method: "POST", path: `${BASE}/remit-tax`, href: "#ref-remit" }}>
              <p>Send the amount and the book account that paid it. The default account is {c("scan_wallet")}.</p>
              <p>The amount cannot be more than the tax that the business owes.</p>
            </Step>
          </Steps>

          <Part id="guide-close" label="Guide" title="Close a period">
            Post the opening balances of the books. Then close the period.
          </Part>

          <Steps>
            <Step title="Post opening balances" optional call={{ method: "POST", path: `${BASE}/opening-balances`, href: "#ref-opening" }}>
              <p>Send the date and one line for each account.</p>
            </Step>
            <Step title="Close the period" call={{ method: "POST", path: `${BASE}/period-close`, href: "#ref-close" }}>
              <p>Send the first and the last day of the period.</p>
              <p>Send {c("lock_prior_period")} {c("true")} to lock prior periods. Without it, the state is {c("CLOSED")}.</p>
            </Step>
          </Steps>

          <Note title="Calls that do not exist">
            <p>
              Record-sale, record-bill, expense categories, bill settle, book transfer, petty-cash reconcile, and bank-statement
              import are not registered.
            </p>
          </Note>

          <Part id="reference" label="Reference" title="Calls">
            What each call takes and what it returns.
          </Part>

          <EndpointRef
            id="ref-mark-paid"
            method="POST"
            path={`${BASE}/collect/:id/mark-paid`}
            summary="Records a payment outside Scan for a collect invoice."
            pathParams={[{ name: "id", type: "string", required: true, description: "The collect id." }]}
            body={[
              { name: "manual_source", type: "string", required: true, description: <>{c("cash")}, {c("mobile_money")}, {c("bank")}, {c("credit_card")}, or {c("external")}. Lower case.</> },
              { name: "transaction_pin", type: "string", required: true, description: "The six-digit transaction PIN." },
              { name: "amount_minor", type: "integer", description: "The amount paid. More than 0." },
              { name: "paid_at", type: "string", description: "When the customer paid. ISO 8601." },
            ]}
            returns={[
              { name: "status", type: "string", description: <>{c("paid")} when the amount covers the invoice.</> },
              { name: "amount_paid_minor", type: "integer", description: "The total paid." },
              { name: "balance_due_minor", type: "integer", description: "What the customer still owes." },
            ]}
            request={MARK_PAID_REQUEST}
            response={MARK_PAID_RESPONSE}
            responseNote="After a part payment, status is not paid and balance_due_minor is more than 0."
            states={[
              { code: "200 paid", tone: "ok", detail: "The amount covers the invoice." },
              { code: "409", tone: "error", detail: "The collect does not wait for payment." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "manual_source is missing, or the PIN is not six digits." },
            ]}
          />

          <EndpointRef
            id="ref-proof"
            method="POST"
            path={`${BASE}/pay/:id/expense-proof`}
            summary="Attaches a receipt to a bill that the business recorded by hand."
            pathParams={[{ name: "id", type: "string", required: true, description: "The bill id." }]}
            body={[
              { name: "proof_url", type: "string", description: <>A URL. 500 characters or fewer. Send this or {c("proof_file")}.</> },
              { name: "proof_file", type: "string", description: <>The file content. Send this or {c("proof_url")}.</> },
              { name: "file_name", type: "string", description: "255 characters or fewer." },
            ]}
            request={PROOF_REQUEST}
            response={PROOF_RESPONSE}
            states={[
              { code: "200", tone: "ok", detail: "Scan stored the receipt. status is the current status of the bill." },
              { code: "404 EXPENSE_NOT_FOUND", tone: "error", detail: "No bill with that id." },
              { code: "422 EXPENSE_PROOF_NOT_SUPPORTED", tone: "error", detail: "The business did not record the bill by hand." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "The body has no proof_url and no proof_file." },
            ]}
          />

          <EndpointRef
            id="ref-remit"
            method="POST"
            path={`${BASE}/remit-tax`}
            summary="Records tax that left a book account."
            body={[
              { name: "amount_minor", type: "integer", required: true, description: "The tax paid. More than 0." },
              { name: "from_account", type: "string", description: <>{c("scan_wallet")} (default), {c("petty_cash")}, {c("bank")}, or {c("external_cash")}.</> },
              KEY_FIELD,
              { name: "memo", type: "string", description: "255 characters or fewer." },
            ]}
            returns={[
              { name: "tax_owed_before_minor", type: "integer", description: "The tax owed before this call." },
              { name: "tax_owed_minor", type: "integer", description: "The tax that is still owed." },
            ]}
            request={REMIT_REQUEST}
            response={REMIT_RESPONSE}
            states={[
              { code: "200", tone: "ok", detail: "Scan recorded the remittance." },
              { code: "422 REMITTANCE_EXCEEDS_LIABILITY", tone: "error", detail: "amount_minor is more than the tax owed." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "A field is missing, or idempotency_key is shorter than 8 characters." },
            ]}
          />

          <EndpointRef
            id="ref-opening"
            method="POST"
            path={`${BASE}/opening-balances`}
            summary="Posts opening lines for the books."
            body={[
              { name: "as_of", type: "string", required: true, description: "The date of the balances. YYYY-MM-DD." },
              KEY_FIELD,
              { name: "lines", type: "object[]", required: true, description: "At least one line." },
              { name: "lines[].account_code", type: "string", required: true, description: "3 to 10 characters." },
              { name: "lines[].side", type: "string", required: true, description: <>{c("DEBIT")} or {c("CREDIT")}.</> },
              { name: "lines[].amount_minor", type: "integer", required: true, description: "More than 0." },
              { name: "lines[].memo", type: "string", description: "255 characters or fewer." },
            ]}
            request={OPENING_REQUEST}
            response={OPENING_RESPONSE}
            states={[
              { code: "200", tone: "ok", detail: "Each line is in posted_lines." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "lines is empty, an account_code or amount_minor is not valid, or idempotency_key is shorter than 8 characters." },
            ]}
          />

          <EndpointRef
            id="ref-close"
            method="POST"
            path={`${BASE}/period-close`}
            summary="Closes a date range."
            body={[
              { name: "period_start", type: "string", required: true, description: "The first day. YYYY-MM-DD." },
              { name: "period_end", type: "string", required: true, description: "The last day. YYYY-MM-DD." },
              KEY_FIELD,
              { name: "lock_prior_period", type: "boolean", description: <>True locks prior periods. The state is then {c("LOCKED")}.</> },
              { name: "memo", type: "string", description: "255 characters or fewer." },
            ]}
            request={CLOSE_REQUEST}
            response={CLOSE_RESPONSE}
            responseNote="state is CLOSED when you do not send lock_prior_period. It is LOCKED when lock_prior_period is true."
            states={[
              { code: "200 CLOSED", tone: "ok", detail: "The period is closed and not locked." },
              { code: "200 LOCKED", tone: "ok", detail: "The period is closed and prior periods are locked." },
              { code: "422 INVALID_PERIOD_WINDOW", tone: "error", detail: "period_start is after period_end." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "A date is not YYYY-MM-DD, or idempotency_key is shorter than 8 characters." },
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default Accounting;
