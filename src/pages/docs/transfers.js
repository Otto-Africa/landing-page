import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import CodeBlock from "../../components/CodeBlock";
import DocsOpener from "../../components/DocsOpener";
import "./docs.css";

/**
 * Canonical money movement for customers and businesses.
 */
const Transfers = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#when-why-how", label: "When, why, and how" },
    { href: "#quote", label: "Quote, PIN, submit" },
    { href: "#status", label: "Status" },
    { href: "#intents", label: "Intents" },
    { href: "#lookup", label: "Lookup" },
    { href: "#earlier", label: "Earlier payout paths" },
  ];

  const quoteExample = `{
  "intent": "SEND_SCAN",
  "subject_ref": { "type": "SCAN_TAG", "id": "ama" },
  "amount_minor": 2000
}`;

  const submitExample = `{
  "intent": "SEND_SCAN",
  "subject_ref": { "type": "SCAN_CUSTOMER", "id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8" },
  "quote_id": "qt_...",
  "source_id": "src_wallet",
  "auth_token": "<from PIN verify>",
  "acknowledgements": []
}`;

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

          <h2 id="quote">Quote, PIN, submit</h2>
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
                <td><code>/api/money-flow/v1/readiness</code></td>
                <td>Which rails can move money now</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/money-flow/v1/quotes</code></td>
                <td>Price a payment. Returns <code>quote_id</code>, fee, and total debit</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/money-flow/v1/auth/verify</code></td>
                <td>
                  Body <code>method: "PIN"</code>, <code>credential</code>,{" "}
                  <code>quote_id</code>. Returns an auth token
                </td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/money-flow/v1/transactions</code></td>
                <td>Submit the quote. Send <code>Idempotency-Key</code> as a UUID header</td>
              </tr>
            </tbody>
          </table>
          <p>Quote a Scan tag. The quote resolves who receives the money.</p>
          <CodeBlock language="json" code={quoteExample} />
          <p>
            Submit uses the subject the quote resolved. Investment quotes ask
            for <code>acknowledgements: ["INVESTMENT_RISK"]</code>. Escrow
            quotes ask for <code>ESCROW_TERMS</code>. A bill-split share is{" "}
            <code>extras.bill_split_share_id</code> on a <code>SEND_SCAN</code>{" "}
            quote.
          </p>
          <CodeBlock language="json" code={submitExample} />

          <h2 id="status">Status</h2>
          <p>
            HTTP 200 means the transaction is finished. HTTP 202 with status{" "}
            <code>PROCESSING</code> or <code>PENDING_SETTLEMENT</code> means
            Scan accepted the send and has not credited the recipient yet.
            Show that as sending. Do not show success on 202.
          </p>
          <p>
            Poll <code>GET /api/money-flow/v1/transactions/:id</code>. That
            read also returns payments that were not created on this API, so
            an older payment id does not 404.{" "}
            <code>GET /api/money-flow/v1/transactions/pending</code> lists what
            is still open. A pending MoMo or card prompt can be resent or
            stopped with <code>POST .../transactions/:id/retry-prompt</code>{" "}
            and <code>POST .../transactions/:id/cancel</code> on a customer
            session.
          </p>

          <h2 id="intents">Intents</h2>
          <p>
            The quote <code>subject_ref</code> depends on the intent. Submit
            uses the resolved reference, which is often a public UUID rather
            than the tag you quoted.
          </p>
          <table className="docs-table mb-6">
            <thead>
              <tr>
                <th>Intent</th>
                <th>Quote subject</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>SEND_SCAN</code></td>
                <td><code>SCAN_TAG</code>. Submit uses <code>SCAN_CUSTOMER</code> or <code>SCAN_BUSINESS</code></td>
              </tr>
              <tr>
                <td><code>PAY_MERCHANT</code></td>
                <td><code>SCAN_TAG</code>, then <code>SCAN_BUSINESS</code></td>
              </tr>
              <tr>
                <td><code>SEND_MOMO</code></td>
                <td><code>MOMO_LOOKUP</code> with <code>msisdn</code> and <code>network</code></td>
              </tr>
              <tr>
                <td><code>SEND_BANK</code></td>
                <td><code>BANK_ACCOUNT_LOOKUP</code> with <code>bank_code</code> and <code>account_number</code></td>
              </tr>
              <tr>
                <td><code>TOPUP_WALLET</code></td>
                <td><code>SCAN_WALLET</code> id <code>self</code></td>
              </tr>
              <tr>
                <td><code>FULFIL_PAYMENT_REQUEST</code></td>
                <td><code>PAYMENT_REQUEST</code></td>
              </tr>
              <tr>
                <td><code>GIFT_SELF</code> / <code>GIFT_OTHER</code></td>
                <td><code>GIFT_BRAND</code></td>
              </tr>
              <tr>
                <td><code>GIFT_SHARE</code></td>
                <td><code>USER_GIFT_CARD</code></td>
              </tr>
              <tr>
                <td><code>SAVE_TOPUP</code> / <code>WITHDRAW_PLAN</code></td>
                <td><code>SAVINGS_GOAL</code>, or a fixed-deposit position on withdraw</td>
              </tr>
              <tr>
                <td><code>INVEST_OPEN</code></td>
                <td><code>NEW_FIXED_DEPOSIT</code> id <code>new</code></td>
              </tr>
              <tr>
                <td><code>INVEST_TOPUP</code></td>
                <td><code>FIXED_DEPOSIT_POSITION</code></td>
              </tr>
              <tr>
                <td><code>INVEST_GIFT</code></td>
                <td><code>CERTIFICATE_PRODUCT</code></td>
              </tr>
            </tbody>
          </table>
          <p>
            MoMo and bank quotes return <code>503</code> with{" "}
            <code>RAIL_UNAVAILABLE</code> when external transfers are turned
            off. Fixed deposits and certificate gifts are on this API. They
            are not a separate transfer host.
          </p>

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
                <td>Confirm a MoMo name before a legacy payout</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/customer/external-transfers/momo/validate</code></td>
                <td>Same name check on a customer session</td>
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
