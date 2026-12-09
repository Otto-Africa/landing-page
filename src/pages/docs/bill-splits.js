import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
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

  const split = `{
  "message": "success",
  "data": {
    "split_id": "spl_a1b2c3d4e5f6",
    "share_ref": "SHR-1042",
    "link_url": "https://ottoafrica.com/split/SHR-1042",
    "role": "OWNER",
    "status": "OPEN",
    "business_name": "Ama Shop",
    "total_minor": 4000,
    "currency": "GHS",
    "mode": "EQUAL",
    "include_owner": true,
    "note": "Lunch",
    "owner": { "name": "Kofi Mensah", "tag": "kofi", "avatar": null },
    "owner_share_minor": 2000,
    "collected_minor": 0,
    "outstanding_minor": 2000,
    "friend_count": 1,
    "paid_count": 0,
    "paid_at": "2026-04-02T10:00:00.000Z",
    "expires_at": "2026-04-03T10:00:00.000Z",
    "created_at": "2026-04-02T10:00:00.000Z",
    "shares": [
      {
        "share_id": "sps_a1b2c3d4e5f6",
        "name": "Ama Mensah",
        "tag": "ama",
        "amount_minor": 2000,
        "status": "PENDING",
        "paid_at": null,
        "in_flight": false,
        "link_url": "https://ottoafrica.com/split/token",
        "can_remind": true,
        "decline_reason": null
      }
    ],
    "my_share": null,
    "pay_destination": null
  }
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
            destination. A split <code>status</code> is <code>OPEN</code>,{" "}
            <code>SETTLED</code>, or <code>CANCELLED</code>. A share{" "}
            <code>status</code> is <code>PENDING</code>, <code>PAID</code>,{" "}
            <code>PAID_CASH</code>, <code>DECLINED</code>, <code>EXPIRED</code>,
            or <code>CANCELLED</code>. <code>in_flight</code> is true while a
            pending share has a send in progress.
          </p>

          <h2 id="owner">Owner</h2>
          <p>
            The owner sees every share. A participant sees their own share and
            the summary. Reminders are limited to one every 12 hours per share,
            and three manual reminders in total. Reads and mutations return the
            split object below. A list wraps it in <code>splits</code>.
          </p>
          <EndpointRef
            method="GET"
            path="/api/customer/bill-splits/eligibility"
            summary="Whether this payment can be split."
            request={`{ "source_kind": "MONEY_FLOW", "source_ref": "TX-71804284308610573" }`}
            requestNote="Query string. source_kind is MONEY_FLOW, BUNDLE, COLLECT, or ORDER."
            response={`{
  "message": "success",
  "data": {
    "eligible": true,
    "split_id": null,
    "reason": null,
    "total_minor": 4000,
    "business_name": "Ama Shop"
  }
}`}
            states={[
              { code: "200 eligible", tone: "ok", detail: "eligible is true. Create the split." },
              { code: "200 not eligible", tone: "error", detail: "eligible is false. reason explains why, or split_id is the split that already exists." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/bill-splits"
            summary="Creates the split. mode is EQUAL or CUSTOM. CUSTOM shares need amount_minor. idempotency_key is a UUID."
            request={`{
  "source_kind": "MONEY_FLOW",
  "source_ref": "TX-71804284308610573",
  "mode": "EQUAL",
  "include_owner": true,
  "note": "Lunch",
  "participants": [{ "user_ref": "ama" }],
  "idempotency_key": "7c9e6679-7425-40de-944b-e07fc1f90ae7"
}`}
            response={split}
            states={[
              { code: "200 OPEN", tone: "ok", detail: "status is OPEN. Each friend’s share is PENDING." },
              { code: "409 SPLIT_EXISTS", tone: "error", detail: "This payment already has a split." },
              { code: "422", tone: "error", detail: "The payment is not eligible, or a CUSTOM share amount does not add up." },
            ]}
          />
          <EndpointRef
            method="GET"
            path="/api/customer/bill-splits"
            summary="Lists splits. Query role is OWNER or PARTICIPANT. status filters the list."
            request={`{ "role": "OWNER", "status": "OPEN" }`}
            requestNote="Query string."
            response={`{
  "message": "success",
  "data": { "splits": [] }
}`}
            responseNote="Each item in splits has the same fields as the create response."
            states={[
              { code: "200 OPEN", tone: "pending", detail: "At least one share is still PENDING." },
              { code: "200 SETTLED", tone: "ok", detail: "Every share is paid, declined, expired, or cancelled." },
              { code: "200 CANCELLED", tone: "failed", detail: "The owner cancelled the split." },
            ]}
          />
          <EndpointRef
            method="GET"
            path="/api/customer/bill-splits/:id"
            summary="Reads one split."
            response={split}
            states={[
              { code: "200", tone: "ok", detail: "The caller is the owner or a participant." },
              { code: "404 SPLIT_NOT_FOUND", tone: "error", detail: "No split with that id for this caller." },
            ]}
          />
          <EndpointRef
            method="GET"
            path="/api/customer/bill-splits/by-ref/:ref"
            summary="Opens a share from its reference."
            response={split}
            states={[{ code: "200", tone: "ok", detail: "Same split object as GET by id." }, { code: "404", tone: "error", detail: "The reference does not match a share this caller can see." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/bill-splits/:id/shares/:shareId/remind"
            summary="Reminds a friend. No body."
            response={split}
            states={[
              { code: "200", tone: "ok", detail: "The reminder was sent. can_remind is false until the next window." },
              { code: "409", tone: "error", detail: "The share is not pending, or the reminder limit is used." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/bill-splits/:id/shares/:shareId/mark-cash"
            summary="Owner marks a share paid in cash. No body."
            response={split}
            responseNote="That share’s status becomes PAID_CASH."
            states={[
              { code: "200 PAID_CASH", tone: "ok", detail: "The share is recorded as paid outside Scan." },
              { code: "409 SHARE_CLOSED", tone: "error", detail: "The share is already settled." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/bill-splits/:id/shares/:shareId/remove"
            summary="Removes a pending share. No body."
            response={split}
            responseNote="That share’s status becomes CANCELLED."
            states={[
              { code: "200 CANCELLED", tone: "ok", detail: "The waiting share is removed." },
              { code: "409 SHARE_CLOSED", tone: "error", detail: "The share is not pending, or a payment is in flight." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/bill-splits/:id/cancel"
            summary="Cancels the split. Pending shares become CANCELLED. No body."
            response={split}
            responseNote="status becomes CANCELLED."
            states={[
              { code: "200 CANCELLED", tone: "failed", detail: "Friends no longer need to pay." },
              { code: "409 SPLIT_CLOSED", tone: "error", detail: "The split is already closed." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/bill-split-shares/:shareId/decline"
            summary="The participant declines. reason is optional."
            request={`{ "reason": "I already paid you" }`}
            response={split}
            responseNote="The caller’s share status becomes DECLINED."
            states={[
              { code: "200 DECLINED", tone: "failed", detail: "The share is declined." },
              { code: "404 SHARE_NOT_FOUND", tone: "error", detail: "This share is not for the signed-in user." },
              { code: "409 SHARE_CLOSED", tone: "error", detail: "The share is already closed, or a payment is in progress." },
            ]}
          />

          <h2 id="pay">Paying a share</h2>
          <p>
            There is no separate pay-share money route. Quote and submit{" "}
            <code>SEND_SCAN</code> on <code>/api/money-flow/v1</code> with{" "}
            <code>extras.bill_split_share_id</code>. When that transaction
            status is <code>SUCCEEDED</code>, the share becomes{" "}
            <code>PAID</code>. A <code>FAILED</code> send leaves the share{" "}
            <code>PENDING</code>.
          </p>
          <EndpointRef
            method="POST"
            path="/api/money-flow/v1/quotes"
            summary="Quote the friend’s share. bill_split_share_id is the share_id."
            request={`{
  "intent": "SEND_SCAN",
  "subject_ref": { "type": "SCAN_TAG", "id": "kofi" },
  "amount_minor": 2000,
  "extras": { "bill_split_share_id": "sps_a1b2c3d4e5f6" }
}`}
            response={`{
  "message": "success",
  "data": {
    "quote_id": "qt_0123456789abcdef0123456789abcdef",
    "intent": "SEND_SCAN",
    "amount_minor": 2000,
    "currency": "GHS"
  }
}`}
            states={[
              { code: "200", tone: "ok", detail: "Quote the share, then verify the PIN and submit." },
              { code: "422", tone: "error", detail: "The share is not open for this payer." },
            ]}
          />

          <h2 id="link">Public link</h2>
          <p>
            Each share has its own token. The page is{" "}
            <code>/split/:token</code>. Anyone with the link can read that
            share only, then pay it. The public share <code>state</code> is{" "}
            <code>OPEN</code>, <code>PAYING</code>, <code>PAID</code>, or{" "}
            <code>CLOSED</code>.
          </p>
          <EndpointRef
            method="GET"
            path="/api/public/bill-split-shares/:token"
            summary="Reads that share: owner, business, amount, and state."
            response={`{
  "message": "success",
  "data": {
    "status": "OPEN",
    "owner_name": "Kofi M.",
    "owner_avatar": null,
    "business_name": "Ama Shop",
    "total_minor": 4000,
    "currency": "GHS",
    "note": "Lunch",
    "paid_at": "2026-04-02T10:00:00.000Z",
    "expires_at": "2026-04-03T10:00:00.000Z",
    "app_link": "scanafrica://split/token",
    "share": {
      "name": "Ama M.",
      "avatar": null,
      "amount_minor": 2000,
      "state": "OPEN",
      "paid_at": null
    },
    "methods": ["MOMO", "CARD"]
  }
}`}
            states={[
              { code: "200 OPEN", tone: "pending", detail: "The share can be paid." },
              { code: "200 PAYING", tone: "pending", detail: "A payment is already in progress." },
              { code: "200 PAID", tone: "ok", detail: "The share is paid." },
              { code: "200 CLOSED", tone: "failed", detail: "The split is cancelled, expired, or the share was declined." },
              { code: "404 SPLIT_NOT_FOUND", tone: "error", detail: "The token is not a pay link." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/public/bill-split-shares/:token/pay"
            summary="Starts or reuses the share’s collect. No body."
            response={`{
  "message": "success",
  "data": {
    "collect_public_id": "col_1042",
    "amount_minor": 2000,
    "currency": "GHS",
    "collector_name": "Kofi M.",
    "business_name": "Ama Shop"
  }
}`}
            states={[
              { code: "200", tone: "pending", detail: "Pay collect_public_id with the public collect card or direct-debit paths." },
              { code: "409 SHARE_ALREADY_PAID", tone: "ok", detail: "This share is already paid." },
              { code: "409 SHARE_CLOSED", tone: "failed", detail: "The request is closed or expired." },
              { code: "409 SHARE_PAYMENT_IN_PROGRESS", tone: "pending", detail: "The share is being paid in the Scan app." },
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default BillSplits;
