import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, Note } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;
const TX = "/api/merchant/transactions";

const LIST = `{
  "status": 200,
  "message": "Activities retrieved successfully",
  "data": [
    {
      "id": 1042,
      "activity_type": "SALE",
      "type": "payment",
      "title": "Payment received",
      "customer_name": "Kofi Mensah",
      "description": "Lunch order",
      "amount": 5000,
      "points": null,
      "status": "Paid",
      "created_at": "2026-04-02T10:00:00.000Z",
      "order_id": null,
      "gift_card_id": null,
      "payment_public_id": "col_1042",
      "payment_intent_type": "COLLECT"
    }
  ],
  "meta": {
    "page": 1,
    "perPage": 20,
    "total": 150,
    "totalPages": 8,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}`;

const RECENT = `{
  "status": 200,
  "message": "success",
  "data": [
    {
      "reference": "TX-71804284308610573",
      "transaction_type": "TRANSFER",
      "currency": "GHS",
      "amount_pesewas": 5000,
      "status": "SUCCEEDED",
      "created_at": "2026-04-02T10:00:00.000Z",
      "updated_at": "2026-04-02T10:00:05.000Z"
    }
  ]
}`;

const FILTERS = [
  { name: "page", type: "integer", description: "The page number. Starts at 1." },
  { name: "per_page", type: "integer", description: "Items on each page. 100 or fewer." },
  { name: "activity_type", type: "string", description: <>One activity type, for example {c("SALE")}, {c("EXPENSE")}, or {c("TRANSFER")}.</> },
  { name: "activity_types", type: "string", description: "More than one activity type, with commas between them." },
  { name: "direction", type: "string", description: <>{c("inflow")} for money in. {c("outflow")} for money out.</> },
  { name: "status", type: "string", description: "Shows only items with this status." },
  { name: "search_param", type: "string", description: <>Search text. {c("search")} is the same filter.</> },
  { name: "date_filter", type: "string", description: "A date range preset." },
  { name: "start_date", type: "string", description: "The first date of the range." },
  { name: "end_date", type: "string", description: "The last date of the range." },
  { name: "sort_by", type: "string", description: "The sort order." },
];

/**
 * Transactions: the activity feed of a business.
 */
const Transactions = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide", label: "Reconcile your activity" },
    { href: "#reference", label: "Reference" },
    { href: "#ref-list", label: "List activity", depth: 2 },
    { href: "#ref-recent", label: "Recent movements", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Transactions API - Scan Africa Documentation"
        description="Read the activity feed of a Scan business: sales, expenses, invoices, transfers, gift cards, and loyalty."
        keywords="transaction API, payment transactions, transaction history, Scan transactions"
        url="https://ottoafrica.com/docs/transactions"
      />
      <DocsLayout currentPage="/docs/transactions" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Payments"
            title="Transactions"
            lead="Read the activity of a business in one feed: sales, expenses, invoices, transfers, gift cards, and loyalty."
            notFor={
              <>
                For the status of one payment, read it in <Link to="/docs/transfers#ref-read">Transfers</Link>. For live events, use <Link to="/docs/webhooks">Webhooks</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base path", value: c(TX) },
              { label: "Sign in", value: "Business session." },
              { label: "Amounts", value: "Pesewas. 100 pesewas = GHS 1.00." },
              { label: "Pages", value: <>Up to 100 items on each page. Read {c("meta")} for the page count.</> },
            ]}
          />

          <Part id="guide" label="Guide" title="Reconcile your activity">
            Read the feed one page at a time and match each item to your records.
          </Part>
          <Steps>
            <Step title="Read the first page" call={{ method: "GET", path: TX, href: "#ref-list" }}>
              <p>Set the date range and {c("per_page")}. Add {c("direction")} or {c("activity_type")} to make the list smaller.</p>
            </Step>
            <Step title="Match each item">
              <p>
                Use {c("payment_public_id")} to find the payment in your records. {c("amount")} is in pesewas.
              </p>
            </Step>
            <Step title="Read the next page" call={{ method: "GET", path: TX, href: "#ref-list" }}>
              <p>
                While {c("meta.hasNextPage")} is true, add 1 to {c("page")} and read again.
              </p>
            </Step>
          </Steps>

          <Part id="reference" label="Reference" title="Calls">
            The feed is the same for GET and POST.
          </Part>

          <EndpointRef
            id="ref-list"
            method="GET"
            path={TX}
            summary={<>Lists the activity of the business, one page at a time. To send the filters as a JSON body, use {c(`POST ${TX}`)}.</>}
            query={FILTERS}
            returns={[
              { name: "data[].activity_type", type: "string", description: <>For example {c("SALE")}, {c("INVOICE_PAYMENT")}, {c("EXPENSE")}, {c("REFUND")}, or {c("TRANSFER")}.</> },
              { name: "data[].amount", type: "integer", description: "The amount in pesewas." },
              { name: "data[].status", type: "string", description: "A label to show the person." },
              { name: "data[].payment_public_id", type: "string", description: "The id of the payment, when the item is a payment." },
              { name: "meta", type: "object", description: <>{c("page")}, {c("perPage")}, {c("total")}, {c("totalPages")}, {c("hasNextPage")}, and {c("hasPrevPage")}.</> },
            ]}
            request={`GET ${TX}?page=1&per_page=20&direction=inflow`}
            response={LIST}
            states={[{ code: "200", tone: "ok", detail: <>{c("data")} is empty when no item matches.</> }]}
          />
          <EndpointRef
            id="ref-recent"
            method="GET"
            path={`${TX}/recent`}
            summary="Lists the 50 latest money movements of your businesses. There are no filters."
            returns={[
              { name: "data[].reference", type: "string", description: "The reference of the movement." },
              { name: "data[].transaction_type", type: "string", description: "The kind of movement." },
              { name: "data[].amount_pesewas", type: "integer", description: "The amount in pesewas." },
              { name: "data[].status", type: "string", description: "The status of the movement." },
            ]}
            response={RECENT}
            states={[{ code: "200", tone: "ok", detail: "The newest movement is first." }]}
          />
          <Note>
            <p>There is no call to read one item by id.</p>
          </Note>
        </div>
      </DocsLayout>
    </>
  );
};

export default Transactions;
