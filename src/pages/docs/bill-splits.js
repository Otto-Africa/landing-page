import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import CodeBlock from "../../components/CodeBlock";
import DocsOpener from "../../components/DocsOpener";
import "./docs.css";

/**
 * Customer bill splits and the public pay link for one share.
 */
const BillSplits = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#when-why-how", label: "When, why, and how" },
    { href: "#owner", label: "Owner" },
    { href: "#pay", label: "Paying a share" },
    { href: "#link", label: "Public link" },
  ];

  const createSplit = `{
  "source_kind": "MONEY_FLOW",
  "source_ref": "TX-71804284308610573",
  "mode": "EQUAL",
  "include_owner": true,
  "note": "Lunch",
  "participants": [
    { "user_ref": "ama" }
  ],
  "idempotency_key": "7c9e6679-7425-40de-944b-e07fc1f90ae7"
}`;

  return (
    <>
      <SEO
        title="Bill splits API - Scan Africa Documentation"
        description="Split a Scan payment with friends. Each friend gets a share and a pay link."
        keywords="Scan bill split, split a bill, request money"
        url="https://ottoafrica.com/docs/bill-splits"
      />
      <DocsLayout
        currentPage="/docs/bill-splits"
        onThisPageItems={onThisPageItems}
        nutshell="Split a merchant payment with Scan friends. Each share is paid with a wallet send or a public link."
      >
        <div className="docs-content">
          <h1 id="overview">Bill splits</h1>

          <DocsOpener
            lead="A bill split divides one merchant payment into shares. The owner invites friends. Each friend pays their share from a Scan wallet or from a link."
            when="Use a split after a merchant payment that is eligible. Do not combine a split with a promo code or with escrow."
            why="Friends pay the owner with a normal Scan-to-Scan send. Scan marks the share paid when that send succeeds, so the owner does not reconcile it by hand."
            how="GET /api/customer/bill-splits/eligibility for the payment. POST /api/customer/bill-splits to create shares. A friend pays with money flow intent SEND_SCAN and extras.bill_split_share_id, or opens the public link."
          />

          <p>
            The send itself is <Link to="/docs/transfers">money flow</Link>.
            Amounts are pesewas on that send. The owner’s wallet is the
            destination.
          </p>

          <h2 id="owner">Owner</h2>
          <p>
            The owner sees every share. A participant sees their own share and
            the summary. Reminders are limited to one every 12 hours per share,
            and three manual reminders in total.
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
                <td><code>/api/customer/bill-splits/eligibility?source_kind=&amp;source_ref=</code></td>
                <td>Whether this payment can be split</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/customer/bill-splits</code></td>
                <td>Create the split</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/customer/bill-splits</code></td>
                <td>List splits. Query <code>role</code> and <code>status</code></td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/customer/bill-splits/:id</code></td>
                <td>Read one split</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/customer/bill-splits/by-ref/:ref</code></td>
                <td>Open a share from its reference</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/customer/bill-splits/:id/shares/:shareId/remind</code></td>
                <td>Remind a friend</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/customer/bill-splits/:id/shares/:shareId/mark-cash</code></td>
                <td>Owner marks a share paid in cash</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/customer/bill-splits/:id/shares/:shareId/remove</code></td>
                <td>Remove a pending share</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/customer/bill-splits/:id/cancel</code></td>
                <td>Cancel the split</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/customer/bill-split-shares/:shareId/decline</code></td>
                <td>Participant declines</td>
              </tr>
            </tbody>
          </table>
          <CodeBlock language="json" code={createSplit} />

          <h2 id="pay">Paying a share</h2>
          <p>
            There is no separate pay-share money route. Quote and submit{" "}
            <code>SEND_SCAN</code> on <code>/api/money-flow/v1</code> with{" "}
            <code>extras.bill_split_share_id</code>. When that transaction
            succeeds, the share becomes paid. A failed send leaves the share
            pending.
          </p>

          <h2 id="link">Public link</h2>
          <p>
            Each share has its own token. The page is{" "}
            <code>/split/:token</code>. Anyone with the link can read that
            share only, then pay it.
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
                <td><code>/api/public/bill-split-shares/:token</code></td>
                <td>Read that share: owner, business, amount, state</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/public/bill-split-shares/:token/pay</code></td>
                <td>Start or reuse the share’s collect</td>
              </tr>
            </tbody>
          </table>
        </div>
      </DocsLayout>
    </>
  );
};

export default BillSplits;
