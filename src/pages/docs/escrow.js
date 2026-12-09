import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import CodeBlock from "../../components/CodeBlock";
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

  const escrowExtra = `{
  "intent": "PAY_MERCHANT",
  "subject_ref": { "type": "SCAN_TAG", "id": "shop-tag" },
  "amount_minor": 5000,
  "extras": {
    "escrow": { "terms_version": "escrow-terms-v1" }
  }
}`;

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
            be up to 90 days ahead.
          </p>

          <h2 id="fund">Funding</h2>
          <p>
            Send <code>extras.escrow</code> on a <code>PAY_MERCHANT</code> or{" "}
            <code>SEND_SCAN</code> quote. The only field is the terms version
            the payer is accepting.
          </p>
          <CodeBlock language="json" code={escrowExtra} />
          <p>
            The quote returns <code>required_acks</code> of{" "}
            <code>ESCROW_TERMS</code> and an <code>escrow</code> object with the
            id, acceptance window, and release window. Submit the transaction
            with <code>acknowledgements: ["ESCROW_TERMS"]</code>. Treat HTTP
            202 the same way as any other in-flight send: the hold is not final
            until the transaction status says so.
          </p>

          <h2 id="lifecycle">Lifecycle</h2>
          <p>
            Customers call <code>/api/customer/escrows</code>. Businesses that
            received the payment call <code>/api/merchant/escrows</code>.
            Release, cancel, and send-back are payer actions on the customer
            path.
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
                <td><code>GET</code></td>
                <td><code>/api/customer/escrows</code></td>
                <td>List escrows</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/customer/escrows/summary</code></td>
                <td>Open counts and amounts still held</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/customer/escrows/:id</code></td>
                <td>Read one escrow, including both sides’ evidence</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>.../escrows/:id/accept</code></td>
                <td>Recipient accepts</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>.../escrows/:id/decline</code></td>
                <td>Recipient declines</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>.../escrows/:id/deliver</code></td>
                <td>Recipient marks delivered</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>.../escrows/:id/evidence</code></td>
                <td>Attach proof, including photos</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>.../escrows/:id/release</code></td>
                <td>Payer releases the hold</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>.../escrows/:id/cancel</code></td>
                <td>Payer cancels</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>.../escrows/:id/send-back</code></td>
                <td>Payer sends the money back</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>.../escrows/:id/disputes</code></td>
                <td>Open a dispute</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>.../escrows/:id/cancellation</code></td>
                <td>Ask to cancel</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>.../escrows/:id/cancellation/agree</code></td>
                <td>Agree to cancel</td>
              </tr>
            </tbody>
          </table>
          <p>
            Replace <code>...</code> with <code>/api/customer</code> or{" "}
            <code>/api/merchant</code>. Merchant paths omit release, cancel,
            and send-back.
          </p>
        </div>
      </DocsLayout>
    </>
  );
};

export default Escrow;
