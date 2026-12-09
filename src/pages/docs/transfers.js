import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import CodeBlock from "../../components/CodeBlock";
import EndpointRef from "../../components/EndpointRef";
import DocsOpener from "../../components/DocsOpener";
import "./docs.css";

/**
 * Canonical money movement for customers and businesses.
 */
const Transfers = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#when-why-how", label: "When, why, and how" },
    { href: "#quote", label: "Quote" },
    { href: "#verify", label: "PIN" },
    { href: "#submit", label: "Submit" },
    { href: "#read", label: "Read" },
    { href: "#intents", label: "Quote requests" },
    { href: "#lookup", label: "Lookup" },
    { href: "#earlier", label: "Earlier payout paths" },
  ];

  const quoteExample = `{
  "intent": "SEND_SCAN",
  "subject_ref": { "type": "SCAN_TAG", "id": "ama" },
  "amount_minor": 2000,
  "source_id": "src_wallet"
}`;

  const quoteResponse = `{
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

  const pinResponse = `{
  "message": "success",
  "data": { "auth_token": "6ba7b814-9dad-11d1-80b4-00c04fd430c8" }
}`;

  const submitResponse = `{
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

  const errorResponse = `{
  "error": true,
  "code": "AUTH_FAILED",
  "message": "Wrong PIN.",
  "errors": { "code": ["AUTH_FAILED"] }
}`;

  const pinExample = `{
  "method": "PIN",
  "credential": "147258",
  "quote_id": "qt_..."
}`;

  const submitExample = `{
  "intent": "SEND_SCAN",
  "subject_ref": { "type": "SCAN_CUSTOMER", "id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8" },
  "quote_id": "qt_...",
  "source_id": "src_wallet",
  "auth_token": "<from PIN verify>",
  "note": "Lunch"
}`;

  const quotePayloads = `[
  {
    "intent": "SEND_SCAN",
    "subject_ref": { "type": "SCAN_TAG", "id": "ama" },
    "amount_minor": 2000,
    "source_id": "src_wallet",
    "extras": { "bill_split_share_id": "share_123" }
  },
  {
    "intent": "PAY_MERCHANT",
    "subject_ref": { "type": "SCAN_TAG", "id": "shop" },
    "amount_minor": 5000,
    "source_id": "src_wallet",
    "extras": { "promo_code": "WELCOME", "qr_id": "qr_123" }
  },
  {
    "intent": "FULFIL_PAYMENT_REQUEST",
    "subject_ref": { "type": "PAYMENT_REQUEST", "id": "req_123" },
    "amount_minor": 5000,
    "source_id": "src_wallet",
    "extras": { "collect_ids": ["col_1", "col_2"] }
  },
  {
    "intent": "SEND_MOMO",
    "subject_ref": { "type": "MOMO_LOOKUP", "msisdn": "233241234567", "network": "MTN" },
    "amount_minor": 2000,
    "source_id": "src_wallet",
    "extras": { "bill_id": "bill_123" }
  },
  {
    "intent": "SEND_BANK",
    "subject_ref": {
      "type": "BANK_ACCOUNT_LOOKUP",
      "bank_code": "300302",
      "bank_name": "Example Bank",
      "account_number": "1234567890"
    },
    "amount_minor": 10000,
    "source_id": "src_wallet"
  },
  {
    "intent": "TOPUP_WALLET",
    "subject_ref": { "type": "SCAN_WALLET", "id": "self" },
    "amount_minor": 2000,
    "source_id": "src_wallet"
  },
  {
    "intent": "GIFT_SELF",
    "subject_ref": { "type": "GIFT_BRAND", "id": "42" },
    "amount_minor": 5000,
    "source_id": "src_wallet",
    "extras": { "message": "For me" }
  },
  {
    "intent": "GIFT_OTHER",
    "subject_ref": { "type": "GIFT_BRAND", "id": "42" },
    "amount_minor": 5000,
    "source_id": "src_wallet",
    "extras": {
      "recipient": { "kind": "PHONE", "value": "233241234567", "name": "Ama" },
      "message": "Happy birthday",
      "send_at": "2026-12-25T09:00:00.000Z"
    }
  },
  {
    "intent": "GIFT_SHARE",
    "subject_ref": { "type": "USER_GIFT_CARD", "id": "42" },
    "amount_minor": 2000,
    "extras": {
      "recipients": [{ "phone": "233241234567", "amount_minor": 2000 }],
      "message": "Share"
    }
  },
  {
    "intent": "SAVE_TOPUP",
    "subject_ref": { "type": "SAVINGS_GOAL", "id": "goal_123" },
    "amount_minor": 10000,
    "source_id": "src_wallet"
  },
  {
    "intent": "INVEST_TOPUP",
    "subject_ref": { "type": "FIXED_DEPOSIT_POSITION", "id": "pos_123" },
    "amount_minor": 100000,
    "source_id": "src_wallet"
  },
  {
    "intent": "WITHDRAW_PLAN",
    "subject_ref": { "type": "SAVINGS_GOAL", "id": "goal_123" },
    "amount_minor": 5000,
    "source_id": "src_wallet"
  },
  {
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
  },
  {
    "intent": "INVEST_GIFT",
    "subject_ref": { "type": "CERTIFICATE_PRODUCT", "id": "CERT01" },
    "amount_minor": 100000,
    "extras": {
      "recipient_phone": "233241234567",
      "recipient_name": "Ama",
      "message": "For you",
      "color_code": "F24F4E"
    }
  }
]`;

  const submitSubjects = `[
  {
    "intent": "SEND_SCAN",
    "subject_ref": { "type": "SCAN_CUSTOMER", "id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8" }
  },
  {
    "intent": "PAY_MERCHANT",
    "subject_ref": { "type": "SCAN_BUSINESS", "id": "6ba7b811-9dad-11d1-80b4-00c04fd430c8" }
  },
  {
    "intent": "SEND_MOMO",
    "subject_ref": { "type": "MOMO_BENEFICIARY", "id": "6ba7b812-9dad-11d1-80b4-00c04fd430c8" }
  },
  {
    "intent": "SEND_BANK",
    "subject_ref": { "type": "BANK_BENEFICIARY", "id": "6ba7b813-9dad-11d1-80b4-00c04fd430c8" }
  }
]`;

  return (
    <>
      <SEO
        title="Transfers API - Scan Africa Documentation"
        description="Move money with the Scan money-flow API: quote, PIN, then submit. Internal sends stay in progress until the recipient is credited."
        keywords="Scan transfers, money flow, wallet transfer, mobile money, bank payout"
        url="https://ottoafrica.com/docs/transfers"
      />
      <DocsLayout
        currentPage="/docs/transfers"
        onThisPageItems={onThisPageItems}
        nutshell="One money API for customers and businesses: quote, confirm the PIN, then submit. HTTP 202 means the send is accepted and not finished."
      >
        <div className="docs-content">
          <h1 id="overview">Transfers</h1>

          <DocsOpener
            lead="Transfers, pays, gifts, savings, and investments all go through /api/money-flow/v1. The same three calls serve a customer session and a business session."
            when="Use this API when money moves: Scan-to-Scan, MoMo, bank, a merchant pay, a gift card, a plan, or a fixed deposit. Use Payments collect when a business is requesting money. Use Bill splits or Escrow when the send is shared or held."
            why="Quote, PIN, and submit stay in that order. The quote names the fee and the person. Submit does not report success for an internal send until the recipient is credited."
            how="GET readiness if you need open rails. POST quotes. POST auth/verify with the PIN. POST transactions with an Idempotency-Key header. Poll the transaction when the response is 202."
          />

          <p>
            Base path: <code>/api/money-flow/v1</code>. Amounts are pesewas.
            A business session can quote <code>SEND_SCAN</code>,{" "}
            <code>SEND_MOMO</code>, <code>SEND_BANK</code>, and{" "}
            <code>TOPUP_WALLET</code>. Other intents are customer payments.
          </p>
          <p>
            Related: <Link to="/docs/payments">payments</Link>,{" "}
            <Link to="/docs/pin">transaction PIN</Link>,{" "}
            <Link to="/docs/bill-splits">bill splits</Link>, and{" "}
            <Link to="/docs/escrow">escrow</Link>.
          </p>

          <h2 id="quote">Quote</h2>
          <EndpointRef
            id="quote-call"
            method="POST"
            path="/api/money-flow/v1/quotes"
            summary="Prices the payment. The quote resolves who receives the money. source_id defaults to src_wallet. extras is optional. A quote expires after five minutes."
            request={quoteExample}
            response={quoteResponse}
            responseNote="eta.kind is INSTANT or MINUTES. required_acks is INVESTMENT_RISK or ESCROW_TERMS when the payment needs an acknowledgement. shortfall_minor is what the wallet is missing."
            states={[
              { code: "200", tone: "ok", detail: "Quote created. data.quote_id is what you verify and submit." },
              { code: "422 PRODUCT_UNAVAILABLE", tone: "error", detail: "A business session quoted an intent other than SEND_SCAN, SEND_MOMO, SEND_BANK, or TOPUP_WALLET." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "The body is missing a field, or extras has a key this intent does not accept." },
              { code: "503 RAIL_UNAVAILABLE", tone: "failed", detail: "MoMo or bank is turned off, or the source balance cannot be read." },
              { code: "401 UNAUTHORIZED", tone: "error", detail: "The caller is not signed in." },
            ]}
          />

          <h2 id="verify">PIN</h2>
          <EndpointRef
            id="verify-call"
            method="POST"
            path="/api/money-flow/v1/auth/verify"
            summary="Checks the six-digit transaction PIN against the quote. The auth token lasts two minutes and is single use."
            request={pinExample}
            response={pinResponse}
            states={[
              { code: "200", tone: "ok", detail: "PIN accepted. data.auth_token goes on the submit body." },
              { code: "403 AUTH_FAILED", tone: "failed", detail: "Wrong PIN, or method was not PIN." },
              { code: "423 AUTH_LOCKED", tone: "failed", detail: "Five failures. Try again in 15 minutes." },
              { code: "409 QUOTE_EXPIRED", tone: "error", detail: "The quote is missing or older than five minutes. Quote again." },
            ]}
          />
          <p>A failed verify uses this body. <code>code</code> is the state.</p>
          <CodeBlock language="json" code={errorResponse} />

          <h2 id="submit">Submit</h2>
          <EndpointRef
            id="submit-call"
            method="POST"
            path="/api/money-flow/v1/transactions"
            summary="Submits the quote. Idempotency-Key is a UUID header. The body does not include destination, extras, or idempotency_key."
            requestNote="Investment quotes send acknowledgements: [INVESTMENT_RISK]. Escrow quotes send [ESCROW_TERMS]. note is optional and at most 80 characters."
            request={submitExample}
            response={submitResponse}
            responseNote="HTTP 202 when status is PROCESSING or PENDING_SETTLEMENT. HTTP 200 when the payment has already finished. Show sending on 202. Show success only when status is SUCCEEDED."
            states={[
              { code: "SUCCEEDED", tone: "ok", detail: "HTTP 200. The payment finished." },
              { code: "PROCESSING", tone: "pending", detail: "HTTP 202. Accepted. The recipient is not credited yet." },
              { code: "PENDING_SETTLEMENT", tone: "pending", detail: "HTTP 202. Accepted and waiting on settlement." },
              { code: "AWAITING_USER_ACTION", tone: "pending", detail: "The payer still has to approve MoMo or finish card checkout. user_action is on the body." },
              { code: "CREATED", tone: "pending", detail: "Recorded and not sent yet." },
              { code: "FAILED", tone: "failed", detail: "The payment did not complete. failure.code, failure.message, and failure.retryable are set." },
              { code: "EXPIRED", tone: "failed", detail: "The prompt or quote window ended." },
              { code: "CANCELLED", tone: "failed", detail: "The payer stopped a prompt that had not been approved." },
            ]}
          />

          <h2 id="read">Read</h2>
          <EndpointRef
            id="read-call"
            method="GET"
            path="/api/money-flow/v1/transactions/:id"
            summary="The same transaction body as submit. This read also returns payments that were not created on this API, so an older payment id does not 404."
            response={submitResponse}
            states={[
              { code: "SUCCEEDED", tone: "ok", detail: "Finished." },
              { code: "PROCESSING", tone: "pending", detail: "Still sending. Poll again." },
              { code: "PENDING_SETTLEMENT", tone: "pending", detail: "Still settling." },
              { code: "AWAITING_USER_ACTION", tone: "pending", detail: "Waiting on the payer. cancellable is true only before they approve." },
              { code: "FAILED", tone: "failed", detail: "Stopped. Read failure.retryable before you quote again." },
              { code: "EXPIRED", tone: "failed", detail: "The window ended." },
              { code: "CANCELLED", tone: "failed", detail: "The payer cancelled an unapproved prompt." },
            ]}
          />
          <p>
            <code>GET /api/money-flow/v1/transactions?idempotency_key=</code>{" "}
            looks up that submit by the UUID header.{" "}
            <code>GET /api/money-flow/v1/transactions/pending</code> lists what
            is still open. A customer session can{" "}
            <code>POST /api/money-flow/v1/transactions/:id/retry-prompt</code>{" "}
            or <code>POST /api/money-flow/v1/transactions/:id/cancel</code>.
            While the payment is still open, this read loads the processor
            record and maps it onto the statuses above.{" "}
            <code>GET /api/money-flow/v1/readiness</code> says which rails can
            move money now.
          </p>

          <h2 id="intents">Quote requests</h2>
          <p>
            Every quote request is one of these bodies. <code>extras</code> may also
            include <code>acks</code>. Any other key is rejected. A business
            session that quotes anything other than <code>SEND_SCAN</code>,{" "}
            <code>SEND_MOMO</code>, <code>SEND_BANK</code>, or{" "}
            <code>TOPUP_WALLET</code> gets <code>422</code>{" "}
            <code>PRODUCT_UNAVAILABLE</code>. MoMo and bank quotes return{" "}
            <code>503</code> <code>RAIL_UNAVAILABLE</code> when external
            transfers are turned off.
          </p>
          <CodeBlock language="json" code={quotePayloads} />
          <ul className="list-disc list-inside space-y-2 mb-6">
            <li>
              <code>SEND_SCAN</code> extras: <code>bill_split_share_id</code>,{" "}
              <code>bill_id</code>, <code>escrow</code> (
              <code>{`{ "terms_version": "escrow-terms-v1" }`}</code>
              ). Quote subject is the tag. Submit subject is{" "}
              <code>SCAN_CUSTOMER</code> or <code>SCAN_BUSINESS</code> with a
              UUID.
            </li>
            <li>
              <code>PAY_MERCHANT</code> and <code>FULFIL_PAYMENT_REQUEST</code>{" "}
              extras: <code>promo_code</code>, <code>escrow</code>,{" "}
              <code>collect_request_id</code>, <code>collect_ids</code>,{" "}
              <code>qr_id</code>. The server sets{" "}
              <code>collect_request_id</code> from the payment-request subject.
              Quote <code>PAY_MERCHANT</code> with a tag. Submit it as{" "}
              <code>SCAN_BUSINESS</code> UUID. The payment-request id is the
              same string on quote and submit.
            </li>
            <li>
              <code>SEND_MOMO</code> and <code>SEND_BANK</code> extras:{" "}
              <code>bill_id</code>. <code>bank_name</code> is optional on the
              lookup. Submit uses <code>MOMO_BENEFICIARY</code> or{" "}
              <code>BANK_BENEFICIARY</code> with the UUID the quote resolved.
            </li>
            <li>
              <code>TOPUP_WALLET</code>, <code>SAVE_TOPUP</code>,{" "}
              <code>INVEST_TOPUP</code>, and <code>WITHDRAW_PLAN</code> accept
              only <code>acks</code> in extras. Withdraw subject is{" "}
              <code>SAVINGS_GOAL</code> or <code>FIXED_DEPOSIT_POSITION</code>.
              Those subjects are the same on submit.
            </li>
            <li>
              <code>GIFT_SELF</code> and <code>GIFT_OTHER</code> extras:{" "}
              <code>recipient</code> (<code>kind</code> <code>PHONE</code>,{" "}
              <code>EMAIL</code>, or <code>SCAN_USER</code>, plus{" "}
              <code>value</code> and optional <code>name</code>),{" "}
              <code>message</code>, <code>send_at</code>. The brand id is the
              subject. A <code>brand_id</code> in extras is ignored. The brand
              id is a numeric string, same on submit.
            </li>
            <li>
              <code>GIFT_SHARE</code> extras: <code>recipients</code> (1–20,
              each with <code>phone</code> or <code>email</code>, optional{" "}
              <code>name</code>, and <code>amount_minor</code> that sums to
              the quote), <code>message</code>. The card id is the source.
              Omit <code>source_id</code> or send <code>src_gift_</code> plus
              that id. The card id is numeric, same on submit.
            </li>
            <li>
              <code>INVEST_OPEN</code> extras: <code>name</code>,{" "}
              <code>tenor_days</code>, <code>auto_rollover</code>,{" "}
              <code>capitalize</code>, <code>purpose</code>. Subject id is the
              literal <code>new</code>.
            </li>
            <li>
              <code>INVEST_GIFT</code> extras: <code>recipient_phone</code>,{" "}
              <code>recipient_name</code>, <code>message</code>,{" "}
              <code>color_code</code>, <code>recipient_kyc</code> (object, when
              the product asks for it). It pays from MoMo, not{" "}
              <code>src_wallet</code>. Subject id is the certificate product
              code, 1–8 letters, digits, or hyphens.
            </li>
          </ul>
          <p>
            Submit subjects that differ from the quote. The other intents
            repeat the quote <code>subject_ref</code>.
          </p>
          <CodeBlock language="json" code={submitSubjects} />

          <h2 id="lookup">Lookup</h2>
          <p>
            Resolve a Scan person by phone, email, name, or <code>@tag</code>.
            Recent destinations are the caller’s own.
          </p>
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
                <td><code>POST</code></td>
                <td><code>/api/money-flow/v1/destinations/resolve</code></td>
                <td>Find a Scan recipient</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/money-flow/v1/destinations/recents</code></td>
                <td>Recent recipients</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/money-flow/v1/momo/resolve</code></td>
                <td>Confirm a MoMo name</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/money-flow/v1/banks/resolve</code></td>
                <td>Confirm a bank account name</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/money-flow/v1/wallet</code></td>
                <td>Customer wallet for Send and Pay</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/money-flow/v1/banks</code></td>
                <td>Bank list</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/money-flow/v1/funding-sources</code></td>
                <td>Sources the customer can pay from</td>
              </tr>
            </tbody>
          </table>

          <h2 id="earlier">Earlier payout paths</h2>
          <p>
            New sends use money flow. These paths are still registered for
            existing merchant payouts.
          </p>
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
                <td><code>POST</code></td>
                <td><code>/api/merchant/transfer</code></td>
                <td>Create a merchant payout</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/merchant/transfer/:id</code></td>
                <td>Read that payout</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/transfer/:id/settle</code></td>
                <td>Settle a pay-later payout</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/external-transfers/momo/validate</code></td>
                <td>Confirm a MoMo name before a legacy merchant payout</td>
              </tr>
            </tbody>
          </table>
          <p>
            Send a Scan wallet, MoMo, or bank payment through money flow. The
            quote’s <code>fee_minor</code> is the fee.
          </p>
        </div>
      </DocsLayout>
    </>
  );
};

export default Transfers;
