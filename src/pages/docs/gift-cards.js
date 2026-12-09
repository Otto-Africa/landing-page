import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable, Note } from "../../components/docs/Guide";
import "./docs.css";

const BASE = "/api/merchant/giftcards";
const TILL = `${BASE}/till`;

const c = (text) => <code>{text}</code>;

const CREATE_REQUEST = `{
  "title": "Welcome",
  "color_codes": ["#F24F4E"],
  "status": "DRAFT",
  "denominations": [25, 50, 100],
  "certificate_type": "STANDARD"
}`;

const CREATE_RESPONSE = `{
  "message": "Gift card created",
  "data": {
    "title": "Welcome",
    "status": "DRAFT",
    "certificate_type": "STANDARD"
  }
}`;

const STATUS_REQUEST = `{
  "status": "ARCHIVED",
  "holders": "last_day",
  "spend_until": "2027-02-01"
}`;

const ISSUE_REQUEST = `{
  "design_id": "018f6c3a-7b2e-7c4a-9d11-2a6b8c0e4f10",
  "amount_minor": 10000,
  "payment_method": "CASH",
  "buyer_name": "Kofi Boateng",
  "buyer_phone": "0241234567",
  "recipient_name": "Ama Mensah",
  "recipient_phone": "0201234567",
  "message": "Happy birthday"
}`;

const SPEND_RESPONSE = `{
  "message": "success",
  "data": {
    "id": "GC1042",
    "code_last4": "1042",
    "value_minor": 10000,
    "balance_minor": 7500,
    "status": "ACTIVE",
    "can_spend": true
  }
}`;

/** The three answers to "what happens to money on cards already sold". */
const HOLDER_ROWS = [
  [c("keep"), "Pause or end", "The cards keep their balance."],
  [
    c("last_day"),
    "End only",
    <>Send {c("spend_until")} as a date at least 30 days away. Till cards stop on that day. Scan tells each holder by SMS and in the app.</>,
  ],
  [
    c("refund"),
    "End only",
    <>Scan refunds what is left to the Scan wallet of each holder. The response has {c("holder_refund")}. The notice to each holder names the card by its code.</>,
  ],
];

const CATALOGUE_ROWS = [
  [c("GET"), c(`${BASE}/templates`), <>List the gift cards of the business. Each one has {c("certificate_type")}.</>],
  [<>{c("GET")} or {c("POST")}</>, c(`${BASE}/all`), "List id, title, and status of each gift card. For older clients."],
  [c("POST"), c(`${BASE}/show`), <>Read one gift card. Body: {c("id")}.</>],
  [c("GET"), c(`${BASE}/archived`), "List the gift cards that ended."],
  [c("POST"), c(`${BASE}/all-activities`), "List the activity on all gift cards."],
];

const CUSTOMER_ROWS = [
  [c("GET"), c("/api/customer/giftcards/my-cards"), "List the cards that the customer holds."],
  [c("GET"), c("/api/customer/giftcards/explore"), <>List the cards that the customer can buy. Query: {c("search_param")}, {c("page")}, {c("per_page")}, {c("category_ids")}, {c("sort_by")}.</>],
  [c("GET"), c("/api/customer/cards/home"), "Read the cards home screen."],
  [c("GET"), c("/api/customer/giftcards/claim"), <>Read a card that waits for a claim. Query: {c("token")}, 16 to 255 characters.</>],
  [c("POST"), c("/api/customer/giftcards/get-by-order-id"), <>Read the card for an order. Body: {c("order_id")}.</>],
  [c("GET"), c("/api/customer/giftcards/:id/transactions"), "List the movements on one card."],
  [c("PUT"), c("/api/customer/giftcards/:id/mark-seen"), "Mark the card as seen."],
];

/**
 * Gift cards: create a card, sell it at the till, spend it at the till. Guide first, then reference.
 */
const GiftCards = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide-create", label: "Create a gift card" },
    { href: "#guide-sell", label: "Sell a card at the till" },
    { href: "#guide-spend", label: "Spend a card at the till" },
    { href: "#reference", label: "Reference" },
    { href: "#ref-catalogue", label: "Gift cards", depth: 2 },
    { href: "#ref-design", label: "Card design", depth: 2 },
    { href: "#ref-till", label: "Till", depth: 2 },
    { href: "#ref-customer", label: "Customer calls", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Gift Cards API - Scan Africa API Documentation"
        description="Learn how to create, manage, and redeem digital gift cards using Scan Africa API. Complete guide with code examples."
        keywords="gift card API, digital gift cards, gift card management, gift card redemption, Scan gift cards"
        url="https://ottoafrica.com/docs/gift-cards"
      />
      <DocsLayout currentPage="/docs/gift-cards" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Loyalty"
            title="Gift cards"
            lead="A gift card is stored value at one business. The business creates the gift card once. Each sold card has its own code and balance."
            notFor={
              <>
                For points and rewards, use <Link to="/docs/loyalty">Loyalty</Link>. For a customer who buys a card in the
                Scan app, use the {c("GIFT_SELF")}, {c("GIFT_OTHER")}, or {c("GIFT_SHARE")} intent in{" "}
                <Link to="/docs/transfers">Transfers</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base path", value: c(BASE) },
              { label: "Sign in", value: <>Merchant. Bearer API key. See <Link to="/docs/authentication">Authentication</Link>.</> },
              { label: "Amounts", value: <>Till calls use pesewas: {c("amount_minor")} {c("2500")} is GHS 25.00. {c("denominations")} on create are GHS.</> },
              { label: "Till access", value: <>Till calls need the {c("collect_payments")} permission. Cancel, reissue, and a free card need the owner or a manager.</> },
            ]}
          />

          <Part id="guide-create" label="Guide" title="Create a gift card">
            The gift card is the product. It sets the title, colours, amounts, and design.
          </Part>

          <Steps>
            <Step title="Create the gift card" call={{ method: "POST", path: `${BASE}/create`, href: "#ref-create" }}>
              <p>Send {c("title")} and at least one colour in {c("color_codes")}.</p>
              <p>Send {c("status")} {c("DRAFT")} to keep the card off sale. The first gift card of a business goes live when you do not send DRAFT.</p>
            </Step>
            <Step title="Put the card on sale" call={{ method: "PUT", path: `${BASE}/status/:id`, href: "#ref-status" }}>
              <p>Send {c("status")} {c("ACTIVE")}. A business that Scan did not verify gets 403.</p>
            </Step>
          </Steps>

          <Part id="guide-sell" label="Guide" title="Sell a card at the till">
            Record a card that the customer already paid for. Scan gives the card its own code.
          </Part>

          <Steps>
            <Step title="Issue the card" call={{ method: "POST", path: `${TILL}/issue`, href: "#ref-issue" }}>
              <p>Send the {c("design_id")} of a live gift card, the amount, the payment method, and the buyer name.</p>
              <p>The response shows the full code one time. Give the code to the buyer.</p>
            </Step>
          </Steps>

          <Part id="guide-spend" label="Guide" title="Spend a card at the till">
            Take part or all of the balance for a purchase in the store.
          </Part>

          <Steps>
            <Step title="Find the card" call={{ method: "GET", path: `${TILL}/lookup?q=`, href: "#ref-lookup" }}>
              <p>Send the card code or the phone number of the buyer or recipient.</p>
              <p>A phone search shows only the last four characters of each code.</p>
            </Step>
            <Step title="Check the balance" optional call={{ method: "GET", path: `${TILL}/:ref`, href: "#ref-till-read" }}>
              <p>Read {c("balance_minor")} and {c("can_spend")}.</p>
            </Step>
            <Step title="Spend the amount" call={{ method: "POST", path: `${TILL}/:ref/spend`, href: "#ref-spend" }}>
              <p>Send {c("amount_minor")} in pesewas. The response gives the balance that is left.</p>
              <p>When the balance is zero, the status becomes {c("REDEEMED")}.</p>
            </Step>
          </Steps>

          <Part id="reference" label="Reference" title="Calls">
            What each call takes and what it returns.
          </Part>

          <h3 className="docs-ref-group" id="ref-catalogue">Gift cards</h3>

          <Note title="Investment certificates">
            <p>
              A gift card has {c("certificate_type")} {c("STANDARD")} or {c("INVESTMENT")}. Only a business registered as an
              investment provider can create an INVESTMENT card. Other businesses get 403. See{" "}
              <Link to="/docs/investment-certificates">Investment certificates</Link>.
            </p>
          </Note>

          <EndpointRef
            id="ref-create"
            method="POST"
            path={`${BASE}/create`}
            summary="Creates a gift card. The first gift card of a business is ACTIVE unless you send DRAFT. Other gift cards are DRAFT unless you send a status."
            body={[
              { name: "title", type: "string", required: true, description: "The name of the card. 50 characters or fewer." },
              { name: "color_codes", type: "string[]", required: true, description: "At least one colour." },
              { name: "status", type: "string", description: <>{c("DRAFT")}, {c("ACTIVE")}, {c("PAUSED")}, {c("ARCHIVED")}, {c("SOLD_OUT")}, or {c("SUSPENDED")}.</> },
              { name: "denominations", type: "number[]", description: "Fixed amounts in GHS. Up to 12. Each amount is GHS 0.01 to GHS 100,000." },
              { name: "certificate_type", type: "string", description: <>{c("STANDARD")} (default) or {c("INVESTMENT")}.</> },
              { name: "card_design", type: "object", description: <>The drawing on the card. See <a href="#ref-design">Card design</a>.</> },
              { name: "occasion", type: "string", description: <>What the card is for. See <a href="#ref-design">Card design</a>.</> },
            ]}
            returns={[{ name: "data", type: "object", description: "The saved gift card, with its id." }]}
            request={CREATE_REQUEST}
            response={CREATE_RESPONSE}
            states={[
              { code: "201 DRAFT", tone: "pending", detail: "Scan saved the card. The card is not on sale." },
              { code: "201 ACTIVE", tone: "ok", detail: "Scan saved the card. The card is on sale." },
              { code: "400", tone: "error", detail: "title or color_codes is missing, title is too long, or an amount is not valid." },
              { code: "403", tone: "error", detail: "Scan did not verify the business and the status is not DRAFT. Or INVESTMENT is for investment providers only." },
            ]}
          />

          <EndpointRef
            id="ref-update"
            method="PUT"
            path={`${BASE}/update/:id`}
            summary="Changes the gift card. Send only the fields to change. The picture, schedule, campaign dates, design, and occasion can change."
            pathParams={[{ name: "id", type: "integer", required: true, description: "The gift card id." }]}
            body={[
              { name: "title", type: "string", description: "50 characters or fewer." },
              { name: "card_design", type: "object", description: <>See <a href="#ref-design">Card design</a>.</> },
              { name: "occasion", type: "string", description: "Send null or an empty string to clear it." },
            ]}
            states={[
              { code: "200", tone: "ok", detail: "Scan saved the change." },
              { code: "400", tone: "error", detail: "A field is not valid." },
              { code: "404", tone: "error", detail: "No gift card with that id." },
            ]}
          />

          <EndpointRef
            id="ref-status"
            method="PUT"
            path={`${BASE}/status/:id`}
            summary="Puts the card on sale, pauses it, or ends it. When sold cards still hold money, send holders to pause or end."
            pathParams={[{ name: "id", type: "integer", required: true, description: "The gift card id." }]}
            body={[
              { name: "status", type: "string", required: true, description: <>{c("ACTIVE")}, {c("PAUSED")}, {c("ARCHIVED")}, or another gift card status.</> },
              { name: "holders", type: "string", description: <>{c("keep")}, {c("last_day")}, or {c("refund")}. See the table below.</> },
              { name: "spend_until", type: "string", description: <>A date, YYYY-MM-DD. Only with {c("last_day")}.</> },
            ]}
            returns={[
              { name: "holder_refund", type: "object", description: <>Only with {c("refund")}. What went back to the holders and what did not.</> },
            ]}
            request={STATUS_REQUEST}
            states={[
              { code: "200", tone: "ok", detail: "Scan changed the status." },
              { code: "409 HOLDERS_DECISION_REQUIRED", tone: "error", detail: "Sold cards still hold money. Send holders." },
              { code: "400", tone: "error", detail: "The status is not valid, or last_day has no date at least 30 days away." },
              { code: "403", tone: "error", detail: "ACTIVE only: Scan did not verify the business." },
              { code: "404", tone: "error", detail: "No gift card with that id." },
            ]}
          />
          <SimpleTable head={["holders", "Use with", "What Scan does"]} rows={HOLDER_ROWS} />

          <EndpointRef
            id="ref-holders"
            method="GET"
            path={`${BASE}/holders/:id`}
            summary="Counts the sold cards of this gift card that still hold money. Read this before you pause or end the card."
            pathParams={[{ name: "id", type: "integer", required: true, description: "The gift card id." }]}
            returns={[
              { name: "cards", type: "integer", description: "Sold cards with a balance." },
              { name: "balance_minor", type: "integer", description: "The total balance in pesewas." },
              { name: "till_cards", type: "integer", description: "Cards sold at the till." },
              { name: "app_cards", type: "integer", description: "Cards bought in the Scan app." },
              { name: "last_day_min_notice_days", type: "integer", description: "Always 30." },
            ]}
            states={[
              { code: "200", tone: "ok", detail: "The counts." },
              { code: "404", tone: "error", detail: "No gift card with that id." },
            ]}
          />

          <p>
            These calls read gift cards and activity. Lists and explore return the colour, photo, occasion, and design of each
            card. Refunded and reissued cards do not count as more sales.
          </p>
          <SimpleTable head={["Method", "Path", "What it does"]} rows={CATALOGUE_ROWS} />

          <h3 className="docs-ref-group" id="ref-design">Card design</h3>
          <p>
            Send {c("card_design")} and {c("occasion")} on create or update. Positions, stroke widths, and stamp sizes are
            thousandths of the card, 0 to 1000.
          </p>
          <SimpleTable
            head={["Field", "Values"]}
            rows={[
              [c("card_design.v"), c("1")],
              [c("card_design.strokes"), <>Each stroke is {c("{ p, w, c? }")}.</>],
              [c("card_design.stamps"), <>Up to 24. Each stamp is {c("{ k, x, y, s, r, c? }")}.</>],
              [c("stamps[].k"), "heart, star, sparkle, smile, flower, sun, moon, gift, party, cake, crown, bolt, music, leaf, coffee, diamond"],
              [c("card_design.i"), "A picture: birthday, celebrate, thanks, love, christmas, eid, ghana"],
              [c("c"), "Ink. Six hex digits. When you do not send it, the app picks dark or light ink from the card colour."],
              [c("occasion"), "any, birthday, celebrate, thanks, love, wedding, graduation, baby, christmas, eid, ghana, holiday"],
            ]}
          />

          <h3 className="docs-ref-group" id="ref-till">Till</h3>

          <EndpointRef
            id="ref-issue"
            method="POST"
            path={`${TILL}/issue`}
            summary="Records a card that the customer already paid for. Scan gives the card its own code. The response shows the full code."
            body={[
              { name: "design_id", type: "UUID", required: true, description: "The public id of a live gift card." },
              { name: "amount_minor", type: "integer", required: true, description: "The card value in pesewas." },
              { name: "payment_method", type: "string", required: true, description: <>{c("CASH")}, {c("MOMO")}, {c("BANK")}, {c("CARD")}, or {c("FREE")}. FREE needs the owner or a manager.</> },
              { name: "buyer_name", type: "string", required: true, description: "1 to 255 characters." },
              { name: "buyer_phone", type: "string", description: "32 characters or fewer." },
              { name: "recipient_name", type: "string", description: "255 characters or fewer." },
              { name: "recipient_phone", type: "string", description: "32 characters or fewer." },
              { name: "message", type: "string", description: "500 characters or fewer." },
              { name: "payment_reference", type: "string", description: "64 characters or fewer." },
              { name: "paid_at", type: "string", description: "ISO 8601 with a time zone." },
              { name: "location_id", type: "integer", description: "The store that sold the card." },
            ]}
            returns={[
              { name: "id", type: "string", description: <>The card {c("ref")}. Use it in the other till calls.</> },
              { name: "code", type: "string", description: "The full card code." },
              { name: "balance_minor", type: "integer", description: "The balance in pesewas." },
            ]}
            request={ISSUE_REQUEST}
            states={[
              { code: "200", tone: "ok", detail: "Scan issued the card." },
              { code: "403", tone: "error", detail: "FREE: only the owner or a manager can give a card away." },
              { code: "404", tone: "error", detail: "No gift card with that design_id." },
              { code: "409", tone: "error", detail: "The gift card is not on sale." },
              { code: "422", tone: "error", detail: "A required field is missing or not valid." },
            ]}
          />

          <EndpointRef
            id="ref-lookup"
            method="GET"
            path={`${TILL}/lookup`}
            summary="Finds cards by code, or by the phone of the buyer or recipient. A phone search hides all but the last four characters of each code."
            query={[{ name: "q", type: "string", required: true, description: "A card code or a phone number. 4 to 40 characters." }]}
            returns={[
              { name: "by", type: "string", description: <>{c("code")} or {c("phone")}.</> },
              { name: "cards", type: "object[]", description: "The cards found. A phone search returns up to 20." },
            ]}
            states={[
              { code: "200", tone: "ok", detail: "cards is empty when Scan finds no card." },
              { code: "422 LOOKUP_QUERY_INVALID", tone: "error", detail: "q is not a code and not a phone number." },
              { code: "429", tone: "error", detail: "Too many lookups in 15 minutes. Ask the customer to show the QR code of the card." },
            ]}
          />

          <EndpointRef
            id="ref-till-read"
            method="GET"
            path={`${TILL}/:ref`}
            summary="Reads one sold card with its history, newest first."
            pathParams={[{ name: "ref", type: "string", required: true, description: "The card ref. 6 to 32 characters." }]}
            returns={[
              { name: "balance_minor", type: "integer", description: "The balance in pesewas." },
              { name: "status", type: "string", description: <>{c("ACTIVE")}, {c("REDEEMED")}, {c("CANCELLED")}, or {c("EXPIRED")}.</> },
              { name: "can_spend", type: "boolean", description: "True when the card is active, not expired, not paused, and has a balance." },
              { name: "history", type: "object[]", description: "Up to 100 movements." },
            ]}
            states={[
              { code: "200", tone: "ok", detail: "The card." },
              { code: "404", tone: "error", detail: "No sold card with that ref at this business." },
            ]}
          />

          <EndpointRef
            id="ref-spend"
            method="POST"
            path={`${TILL}/:ref/spend`}
            summary="Takes an amount from a sold card. A card can be spent in more than one purchase."
            pathParams={[{ name: "ref", type: "string", required: true, description: "The card ref. 6 to 32 characters." }]}
            body={[
              { name: "amount_minor", type: "integer", required: true, description: "The amount in pesewas." },
              { name: "note", type: "string", description: "255 characters or fewer." },
            ]}
            returns={[
              { name: "balance_minor", type: "integer", description: "The balance that is left." },
              { name: "status", type: "string", description: <>{c("REDEEMED")} when the balance is zero.</> },
              { name: "can_spend", type: "boolean", description: "False when nothing is left." },
            ]}
            request={`{ "amount_minor": 2500 }`}
            response={SPEND_RESPONSE}
            states={[
              { code: "200", tone: "ok", detail: "Scan took the amount. balance_minor is what is left." },
              { code: "409", tone: "error", detail: "The card expired, is not active, is paused, or has less than amount_minor." },
              { code: "422", tone: "error", detail: "amount_minor is missing or not a positive integer." },
              { code: "404", tone: "error", detail: "No sold card with that ref at this business." },
            ]}
          />

          <EndpointRef
            id="ref-cancel"
            method="POST"
            path={`${TILL}/:ref/cancel`}
            summary="Cancels a till card that has no spending and reverses its purchase for a refund. Owner or manager only."
            pathParams={[{ name: "ref", type: "string", required: true, description: "The card ref." }]}
            body={[{ name: "reason", type: "string", required: true, description: "4 to 500 characters." }]}
            states={[
              { code: "200", tone: "ok", detail: <>The status is {c("CANCELLED")}.</> },
              { code: "403 GIFT_CARD_MANAGER_ONLY", tone: "error", detail: "The caller is not the owner or a manager." },
              { code: "409", tone: "error", detail: "The card was bought online, is not active, or has spending on it. Reissue it instead." },
            ]}
          />

          <EndpointRef
            id="ref-reissue"
            method="POST"
            path={`${TILL}/:ref/reissue`}
            summary="Moves the balance of a lost card to a new code. The old code stops at once. The response shows the new code. Owner or manager only."
            pathParams={[{ name: "ref", type: "string", required: true, description: "The card ref." }]}
            body={[{ name: "reason", type: "string", required: true, description: "4 to 500 characters." }]}
            states={[
              { code: "200", tone: "ok", detail: "The new card." },
              { code: "403 GIFT_CARD_MANAGER_ONLY", tone: "error", detail: "The caller is not the owner or a manager." },
              { code: "409", tone: "error", detail: "The card is not active or has no balance." },
            ]}
          />

          <h3 className="docs-ref-group" id="ref-customer">Customer calls</h3>
          <p>These calls use a customer session.</p>
          <SimpleTable head={["Method", "Path", "What it does"]} rows={CUSTOMER_ROWS} />
        </div>
      </DocsLayout>
    </>
  );
};

export default GiftCards;
