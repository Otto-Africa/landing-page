import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import DocsOpener from "../../components/DocsOpener";
import "./docs.css";

/**
 * Merchant accounting paths that are still registered.
 */
const Accounting = () => {
  const onThisPageItems = [
    { href: "#purpose", label: "Overview" },
    { href: "#when-why-how", label: "When, why, and how" },
    { href: "#paths", label: "Paths" },
    { href: "#mark-paid", label: "Mark an invoice paid" },
    { href: "#books", label: "Proof, tax, and close" },
  ];

  const markPaidExample = `{
  "manual_source": "cash",
  "transaction_pin": "147258",
  "amount_minor": 25000
}`;

  const remitExample = `{
  "amount_minor": 15000,
  "from_account": "scan_wallet",
  "idempotency_key": "8f14e45f-ceea-467f-a0d6-4e9a0c1b2d3e",
  "memo": "VAT for March"
}`;

  const openingExample = `{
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

  const closeExample = `{
  "period_start": "2026-03-01",
  "period_end": "2026-03-31",
  "idempotency_key": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  "lock_prior_period": true
}`;

  return (
    <>
      <SEO
        title="Accounting API - Scan Africa Documentation"
        description="Mark an invoice paid off-platform, attach expense proof, remit tax, post opening balances, and close a period."
        keywords="Scan accounting, mark paid, remit tax, period close"
        url="https://ottoafrica.com/docs/accounting"
      />
      <DocsLayout
        currentPage="/docs/accounting"
        onThisPageItems={onThisPageItems}
        nutshell="Accounting is five merchant posts: mark an invoice paid, attach expense proof, remit tax, post opening balances, and close a period."
      >
        <div className="docs-content">
          <h1 id="purpose">Accounting</h1>

          <DocsOpener
            lead="These calls book money that already happened, or close the books. They do not start a Scan payout."
            when="Use Accounting when an invoice was paid off-platform, a bill needs a receipt, tax must leave the wallet, or you open or close a period. Use Payments collect when Scan must collect. Use Transfers when Scan must send."
            why="The books still need a record when the rail was cash, a bank transfer outside Scan, or a tax payment."
            how="Authenticate as a merchant. POST the path below. Amounts are pesewas. manual_source is lowercase."
          />

          <p>
            Record-sale, record-bill, expense categories, bill settle, book
            transfer, petty-cash reconcile, and bank-statement import are not
            registered. Marking an invoice paid needs a six-digit{" "}
            <Link to="/docs/pin">transaction PIN</Link>.
          </p>

          <h2 id="mark-paid">Mark an invoice paid</h2>
          <EndpointRef
            method="POST"
            path="/api/merchant/accounting/collect/:id/mark-paid"
            summary="Records an off-platform payment against a collect invoice. manual_source is cash, mobile_money, bank, credit_card, or external. paid_at and amount_minor are optional."
            request={markPaidExample}
            response={`{
  "message": "success",
  "data": {
    "public_id": "col_123",
    "status": "paid",
    "amount_paid_minor": 25000,
    "balance_due_minor": 0
  }
}`}
            responseNote="A part payment leaves status short of paid and balance_due_minor above zero."
            states={[
              { code: "200 paid", tone: "ok", detail: "The amount covers the invoice." },
              { code: "409", tone: "error", detail: "The collect is not awaiting payment." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "manual_source is missing, or the PIN is not six digits." },
            ]}
          />

          <h2 id="books">Proof, tax, and close</h2>
          <EndpointRef
            method="POST"
            path="/api/merchant/accounting/pay/:id/expense-proof"
            summary="Attaches a receipt. Send proof_url or proof_file. file_name is optional."
            request={`{
  "proof_url": "https://example.com/receipt.pdf",
  "file_name": "receipt.pdf"
}`}
            response={`{
  "message": "success",
  "data": {
    "public_id": "pay_123",
    "proof_url": "https://example.com/receipt.pdf",
    "status": "paid"
  }
}`}
            states={[
              { code: "200", tone: "ok", detail: "The receipt is stored. status is the bill’s current status." },
              { code: "404 EXPENSE_NOT_FOUND", tone: "error", detail: "No bill with that id." },
              { code: "422 EXPENSE_PROOF_NOT_SUPPORTED", tone: "error", detail: "The bill was not recorded manually." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "Neither proof_url nor proof_file was sent." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/accounting/remit-tax"
            summary="Moves tax out of a book account. from_account defaults to scan_wallet. Other accounts are petty_cash, bank, and external_cash. idempotency_key is a UUID."
            request={remitExample}
            response={`{
  "message": "success",
  "data": {
    "ok": true,
    "ledger_entry_id": 1001,
    "amount_minor": 15000,
    "from_account": "scan_wallet",
    "tax_owed_before_minor": 20000,
    "tax_owed_minor": 5000
  }
}`}
            states={[
              { code: "200", tone: "ok", detail: "Tax left the book account. tax_owed_minor is what is still owed." },
              { code: "422 REMITTANCE_EXCEEDS_LIABILITY", tone: "error", detail: "amount_minor is more than the tax owed." },
              { code: "422 IDEMPOTENCY_KEY_REQUIRED", tone: "error", detail: "idempotency_key is shorter than 8 characters." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/accounting/opening-balances"
            summary="Posts opening lines. as_of is a calendar date. Each line has account_code (3–10 characters), side DEBIT or CREDIT, and amount_minor."
            request={openingExample}
            response={`{
  "message": "success",
  "data": {
    "business_id": 12,
    "as_of": "2026-01-01",
    "posted_count": 1,
    "posted_lines": [
      { "ledger_entry_id": 1002, "account_code": "1000", "side": "DEBIT", "amount_minor": 500000 }
    ]
  }
}`}
            states={[
              { code: "200", tone: "ok", detail: "Each line is in posted_lines." },
              { code: "422 OPENING_LINES_REQUIRED", tone: "error", detail: "lines is empty." },
              { code: "422 INVALID_OPENING_ACCOUNT", tone: "error", detail: "An account_code is shorter than 3 characters." },
              { code: "422 INVALID_OPENING_AMOUNT", tone: "error", detail: "An amount_minor is not a positive integer." },
              { code: "422 IDEMPOTENCY_KEY_REQUIRED", tone: "error", detail: "idempotency_key is shorter than 8 characters." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/accounting/period-close"
            summary="Closes a date range. lock_prior_period and memo are optional."
            request={closeExample}
            response={`{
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
}`}
            responseNote="state is CLOSED when lock_prior_period is omitted. It is LOCKED when lock_prior_period is true."
            states={[
              { code: "200 CLOSED", tone: "ok", detail: "The period is closed and not locked." },
              { code: "200 LOCKED", tone: "ok", detail: "The period is closed and prior periods are locked." },
              { code: "422 INVALID_PERIOD_WINDOW", tone: "error", detail: "period_start is after period_end." },
              { code: "422 IDEMPOTENCY_KEY_REQUIRED", tone: "error", detail: "idempotency_key is shorter than 8 characters." },
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default Accounting;
