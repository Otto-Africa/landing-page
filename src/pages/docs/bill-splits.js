import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;
const BS = "/api/customer/bill-splits";
const MF = "/api/money-flow/v1";
const PUBLIC = "/api/public/bill-split-shares/:token";

const SPLIT = `{
  "message": "success",
  "data": {
    "split_id": "spl_0123456789abcdef01234567",
    "share_ref": "SHR1042ABC",
    "link_url": "https://ottoafrica.com/split/SHR1042ABC",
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
        "share_id": "sps_0123456789abcdef01234567",
        "name": "Ama Mensah",
        "tag": "ama",
        "amount_minor": 2000,
        "status": "PENDING",
        "paid_at": null,
        "in_flight": false,
        "link_url": "https://ottoafrica.com/split/AB12CD34EF56GH78",
        "can_remind": true,
        "decline_reason": null
      }
    ],
    "my_share": null,
    "pay_destination": null
  }
}`;

const SPLIT_ID = { name: "id", type: "string", required: true, description: <>The split id: {c("spl_")} and 24 hex characters.</> };
const SHARE_ID = { name: "shareId", type: "string", required: true, description: <>The share id: {c("sps_")} and 24 hex characters.</> };
const SOURCE_KIND = { name: "source_kind", type: "string", required: true, description: <>{c("MONEY_FLOW")}, {c("BUNDLE")}, {c("COLLECT")}, or {c("ORDER")}.</> };
const SOURCE_REF = { name: "source_ref", type: "string", required: true, description: "The id of the payment to split. 4 to 128 letters, digits, - or _." };

const SPLIT_STATUS_ROWS = [
  [c("OPEN"), "At least one share is pending."],
  [c("SETTLED"), "Every share is paid, declined, expired, or cancelled."],
  [c("CANCELLED"), "The owner cancelled the split."],
];

const SHARE_STATUS_ROWS = [
  [c("PENDING"), <>The friend did not pay yet. {c("in_flight")} is true while a payment is in progress.</>],
  [c("PAID"), "The friend paid with Scan."],
  [c("PAID_CASH"), "The owner recorded a cash payment."],
  [c("DECLINED"), "The friend declined."],
  [c("EXPIRED"), "The split expired before the friend paid."],
  [c("CANCELLED"), "The owner removed the share or cancelled the split."],
];

/**
 * Bill splits: divide one business payment between friends.
 */
const BillSplits = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide-split", label: "Split a bill" },
    { href: "#guide-pay", label: "Pay a share in the app" },
    { href: "#guide-link", label: "Pay a share from a link" },
    { href: "#statuses", label: "Statuses", depth: 2 },
    { href: "#reference", label: "Reference" },
    { href: "#ref-owner", label: "Owner calls", depth: 2 },
    { href: "#ref-friend", label: "Friend calls", depth: 2 },
    { href: "#ref-public", label: "Pay link calls", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Bill splits API - Scan Africa Documentation"
        description="Split a Scan payment with friends. Each friend gets a share and a pay link."
        keywords="Scan bill split, split a bill, request money"
        url="https://ottoafrica.com/docs/bill-splits"
      />
      <DocsLayout currentPage="/docs/bill-splits" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Payments"
            title="Bill splits"
            lead="Divide one business payment into shares. Each friend pays their share to the owner from the Scan app or from a link."
            notFor={<>Do not use a split with a promo code or with <Link to="/docs/escrow">Escrow</Link>.</>}
          />

          <Facts
            items={[
              { label: "Base path", value: c(BS) },
              { label: "Sign in", value: "Customer session." },
              { label: "Friends", value: "1 to 20 for each split." },
              { label: "Reminders", value: "One every 12 hours for each share. Three manual reminders in total." },
            ]}
          />

          <Part id="guide-split" label="Guide" title="Split a bill">
            The owner paid a business. The owner now asks friends for their shares.
          </Part>
          <Steps>
            <Step title="Check that the payment can be split" call={{ method: "GET", path: `${BS}/eligibility`, href: "#ref-eligibility" }}>
              <p>Send the kind and id of the payment. If {c("eligible")} is false, {c("reason")} tells you why.</p>
            </Step>
            <Step title="Create the split" call={{ method: "POST", path: BS, href: "#ref-create" }}>
              <p>
                Add each friend by tag. Use {c("EQUAL")} for equal shares, or {c("CUSTOM")} with an amount for each friend.
              </p>
              <p>Each share has a {c("link_url")}. Send it to a friend who does not use the app.</p>
            </Step>
            <Step title="Follow the shares" call={{ method: "GET", path: `${BS}/:id`, href: "#ref-read" }}>
              <p>Read the split to see each share. Remind a friend who did not pay.</p>
              <p>Record a cash payment, remove a share, or cancel the split when necessary.</p>
            </Step>
          </Steps>

          <Part id="guide-pay" label="Guide" title="Pay a share in the app">
            A friend pays with a normal Scan-to-Scan send. There is no separate pay call.
          </Part>
          <Steps>
            <Step title="Get a quote for the share" call={{ method: "POST", path: `${MF}/quotes`, href: "#ref-quote" }}>
              <p>
                Quote {c("SEND_SCAN")} to the owner. Put the {c("share_id")} in {c("extras.bill_split_share_id")}.
              </p>
            </Step>
            <Step title="Check the PIN and submit" call={{ method: "POST", path: `${MF}/transactions`, href: "/docs/transfers#ref-submit" }}>
              <p>
                Do the same steps as in <Link to="/docs/transfers">Transfers</Link>.
              </p>
              <p>
                When the transaction is {c("SUCCEEDED")}, the share becomes {c("PAID")}. A {c("FAILED")} transaction leaves the share {c("PENDING")}.
              </p>
            </Step>
            <Step title="Or decline the share" optional call={{ method: "POST", path: "/api/customer/bill-split-shares/:shareId/decline", href: "#ref-decline" }}>
              <p>The friend can say why.</p>
            </Step>
          </Steps>

          <Part id="guide-link" label="Guide" title="Pay a share from a link">
            A person without the app opens {c("/split/:token")}. The link shows one share only.
          </Part>
          <Steps>
            <Step title="Read the share" call={{ method: "GET", path: PUBLIC, href: "#ref-public" }}>
              <p>Show the owner, the business, and the amount. Pay only when {c("share.state")} is {c("OPEN")}.</p>
            </Step>
            <Step title="Open a collect for the share" call={{ method: "POST", path: `${PUBLIC}/pay`, href: "#ref-public-pay" }}>
              <p>Scan returns a {c("collect_public_id")}.</p>
            </Step>
            <Step title="Pay the collect">
              <p>
                Use the card or MoMo calls in <Link to="/docs/payments#ref-public">Payments</Link>.
              </p>
            </Step>
          </Steps>

          <h3 id="statuses">Statuses</h3>
          <p>The split has a status. Each share has its own status.</p>
          <SimpleTable head={["Split status", "Meaning"]} rows={SPLIT_STATUS_ROWS} />
          <SimpleTable head={["Share status", "Meaning"]} rows={SHARE_STATUS_ROWS} />

          <Part id="reference" label="Reference" title="Calls">
            The owner sees every share. A friend sees their own share and the summary. Every split call returns the split object.
          </Part>

          <h3 className="docs-ref-group" id="ref-owner">Owner calls</h3>
          <EndpointRef
            id="ref-eligibility"
            method="GET"
            path={`${BS}/eligibility`}
            summary="Tells you if a payment can be split."
            query={[SOURCE_KIND, SOURCE_REF]}
            returns={[
              { name: "eligible", type: "boolean", description: "True when you can create a split." },
              { name: "reason", type: "string", description: "Why the payment cannot be split." },
              { name: "split_id", type: "string", description: "The split that exists for this payment." },
              { name: "total_minor", type: "integer", description: "The payment amount in pesewas." },
            ]}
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
              { code: "200 not eligible", tone: "error", detail: "eligible is false. Read reason, or split_id when a split exists." },
            ]}
          />
          <EndpointRef
            id="ref-create"
            method="POST"
            path={BS}
            summary="Creates the split. Each friend share starts as PENDING."
            body={[
              SOURCE_KIND,
              SOURCE_REF,
              { name: "mode", type: "string", required: true, description: <>{c("EQUAL")} or {c("CUSTOM")}.</> },
              { name: "participants", type: "object[]", required: true, description: <>1 to 20 friends. Each has {c("user_ref")} (the tag) and, for {c("CUSTOM")}, {c("amount_minor")}.</> },
              { name: "idempotency_key", type: "string", required: true, description: "A UUID for this split." },
              { name: "include_owner", type: "boolean", description: "Gives the owner a share too. The default is true." },
              { name: "note", type: "string", description: "120 characters or fewer." },
            ]}
            request={`{
  "source_kind": "MONEY_FLOW",
  "source_ref": "TX-71804284308610573",
  "mode": "EQUAL",
  "include_owner": true,
  "note": "Lunch",
  "participants": [{ "user_ref": "ama" }],
  "idempotency_key": "7c9e6679-7425-40de-944b-e07fc1f90ae7"
}`}
            response={SPLIT}
            states={[
              { code: "200 OPEN", tone: "ok", detail: "Scan created the split." },
              { code: "409 SPLIT_EXISTS", tone: "error", detail: "This payment has a split." },
              { code: "422", tone: "error", detail: "The payment cannot be split, or the CUSTOM amounts do not add up." },
            ]}
          />
          <EndpointRef
            method="GET"
            path={BS}
            summary="Lists splits."
            query={[
              { name: "role", type: "string", description: <>{c("OWNER")} (default) or {c("PARTICIPANT")}.</> },
              { name: "status", type: "string", description: <>{c("OPEN")}, {c("SETTLED")}, {c("CANCELLED")}, or {c("PENDING")}.</> },
            ]}
            response={`{
  "message": "success",
  "data": { "splits": [] }
}`}
            responseNote="Each item in splits has the same fields as the create response."
            states={[{ code: "200", tone: "ok", detail: "splits is the list." }]}
          />
          <EndpointRef
            id="ref-read"
            method="GET"
            path={`${BS}/:id`}
            summary="Reads one split."
            pathParams={[SPLIT_ID]}
            response={SPLIT}
            states={[
              { code: "200", tone: "ok", detail: "The caller is the owner or a friend on the split." },
              { code: "404 SPLIT_NOT_FOUND", tone: "error", detail: "The caller has no split with this id." },
            ]}
          />
          <EndpointRef
            method="GET"
            path={`${BS}/by-ref/:ref`}
            summary="Opens a split from its share reference."
            pathParams={[{ name: "ref", type: "string", required: true, description: "10 or 16 capital letters and digits." }]}
            response={SPLIT}
            states={[
              { code: "200", tone: "ok", detail: "The same object as the read by id." },
              { code: "404", tone: "error", detail: "The reference does not match a split that the caller can see." },
            ]}
          />
          <EndpointRef
            method="POST"
            path={`${BS}/:id/shares/:shareId/remind`}
            summary="Reminds a friend. No body."
            pathParams={[SPLIT_ID, SHARE_ID]}
            response={SPLIT}
            states={[
              { code: "200", tone: "ok", detail: "Scan sent the reminder. can_remind is false until the next window." },
              { code: "409", tone: "error", detail: "The share is not pending, or the reminder limit is used." },
            ]}
          />
          <EndpointRef
            method="POST"
            path={`${BS}/:id/shares/:shareId/mark-cash`}
            summary="Records that a friend paid in cash. The share becomes PAID_CASH. No body."
            pathParams={[SPLIT_ID, SHARE_ID]}
            response={SPLIT}
            states={[
              { code: "200 PAID_CASH", tone: "ok", detail: "Scan recorded the share as paid outside Scan." },
              { code: "409 SHARE_CLOSED", tone: "error", detail: "The share is closed." },
            ]}
          />
          <EndpointRef
            method="POST"
            path={`${BS}/:id/shares/:shareId/remove`}
            summary="Removes a pending share. The share becomes CANCELLED. No body."
            pathParams={[SPLIT_ID, SHARE_ID]}
            response={SPLIT}
            states={[
              { code: "200 CANCELLED", tone: "ok", detail: "Scan removed the share." },
              { code: "409 SHARE_CLOSED", tone: "error", detail: "The share is not pending, or a payment is in progress." },
            ]}
          />
          <EndpointRef
            method="POST"
            path={`${BS}/:id/cancel`}
            summary="Cancels the split. Pending shares become CANCELLED. No body."
            pathParams={[SPLIT_ID]}
            response={SPLIT}
            states={[
              { code: "200 CANCELLED", tone: "failed", detail: "The friends do not need to pay." },
              { code: "409 SPLIT_CLOSED", tone: "error", detail: "The split is closed." },
            ]}
          />

          <h3 className="docs-ref-group" id="ref-friend">Friend calls</h3>
          <EndpointRef
            id="ref-quote"
            method="POST"
            path={`${MF}/quotes`}
            summary={<>A normal {c("SEND_SCAN")} quote to the owner. See <Link to="/docs/transfers#ref-quote">Create a quote</Link>.</>}
            body={[{ name: "extras.bill_split_share_id", type: "string", required: true, description: <>The {c("share_id")} of the friend.</> }]}
            request={`{
  "intent": "SEND_SCAN",
  "subject_ref": { "type": "SCAN_TAG", "id": "kofi" },
  "amount_minor": 2000,
  "extras": { "bill_split_share_id": "sps_0123456789abcdef01234567" }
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
              { code: "200", tone: "ok", detail: "Check the PIN, then submit." },
              { code: "422", tone: "error", detail: "The share is not open for this payer." },
            ]}
          />
          <EndpointRef
            id="ref-decline"
            method="POST"
            path="/api/customer/bill-split-shares/:shareId/decline"
            summary="The friend declines their share. The share becomes DECLINED."
            pathParams={[SHARE_ID]}
            body={[{ name: "reason", type: "string", description: "Why the friend declines. 120 characters or fewer." }]}
            request={`{ "reason": "I already paid you" }`}
            response={SPLIT}
            states={[
              { code: "200 DECLINED", tone: "failed", detail: "Scan declined the share." },
              { code: "404 SHARE_NOT_FOUND", tone: "error", detail: "The share is not for the signed-in user." },
              { code: "409 SHARE_CLOSED", tone: "error", detail: "The share is closed, or a payment is in progress." },
            ]}
          />

          <h3 className="docs-ref-group" id="ref-public">Pay link calls</h3>
          <p>These calls do not need a sign-in. {c(":token")} is 16 capital letters and digits.</p>
          <EndpointRef
            method="GET"
            path={PUBLIC}
            summary="Reads one share: the owner, the business, the amount, and the state."
            returns={[
              { name: "share.state", type: "string", description: <>{c("OPEN")}, {c("PAYING")}, {c("PAID")}, or {c("CLOSED")}.</> },
              { name: "methods", type: "string[]", description: "The ways to pay." },
              { name: "app_link", type: "string", description: "Opens the share in the Scan app." },
            ]}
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
    "app_link": "scanafrica://split/AB12CD34EF56GH78",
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
              { code: "200 OPEN", tone: "pending", detail: "The share is ready to pay." },
              { code: "200 PAYING", tone: "pending", detail: "A payment is in progress." },
              { code: "200 PAID", tone: "ok", detail: "The share is paid." },
              { code: "200 CLOSED", tone: "failed", detail: "The split is cancelled or expired, or the friend declined." },
              { code: "404 SPLIT_NOT_FOUND", tone: "error", detail: "The token is not a pay link." },
            ]}
          />
          <EndpointRef
            id="ref-public-pay"
            method="POST"
            path={`${PUBLIC}/pay`}
            summary="Opens a collect for the share, or returns the open one. No body."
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
              { code: "200", tone: "pending", detail: "Pay collect_public_id with the card or MoMo calls in Payments." },
              { code: "409 SHARE_ALREADY_PAID", tone: "ok", detail: "The share is paid." },
              { code: "409 SHARE_CLOSED", tone: "failed", detail: "The split is closed or expired." },
              { code: "409 SHARE_PAYMENT_IN_PROGRESS", tone: "pending", detail: "The friend is paying the share in the Scan app." },
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default BillSplits;
