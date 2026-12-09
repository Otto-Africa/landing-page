import React from 'react';
import DocsLayout from '../../layout/DocsLayout';
import SEO from '../../components/SEO';
import EndpointRef from '../../components/EndpointRef';
import DocsOpener from '../../components/DocsOpener';
import './docs.css';

/**
 * Gift Cards.
 * Route-level components compose shared UI primitives so merchant workflows stay consistent across the portal.
 */
const GiftCards = () => {


  const onThisPageItems = [
    { href: '#overview', label: 'Overview' },
    { href: '#when-why-how', label: 'When, why, and how' },
    { href: '#merchant-types', label: 'Merchant Types & Gift Card Types' },
    { href: '#catalogue', label: 'Catalogue' },
    { href: '#design', label: 'Design and sold cards' },
    { href: '#till', label: 'Till' },
    { href: '#customer', label: 'Customer cards' },
  ];

  return (
    <>
      <SEO
        title="Gift Cards API - Scan Africa API Documentation"
        description="Learn how to create, manage, and redeem digital gift cards using Scan Africa API. Complete guide with code examples."
        keywords="gift card API, digital gift cards, gift card management, gift card redemption, Scan gift cards"
        url="https://ottoafrica.com/docs/gift-cards"
      />
      <DocsLayout
        currentPage="/docs/gift-cards"
      
      onThisPageItems={onThisPageItems}
      nutshell="Create a gift card design, issue and spend it at the till, and let customers list and claim their cards."
    >
      <div className="docs-content">
        <h1 id="overview">Gift Cards API</h1>

        <DocsOpener
          lead="A gift card is stored value on Scan. A template is the reusable design. An instance is one purchased card with a balance."
          when="Use gift cards when you sell stored-value cards, issue a card after purchase, check a balance, or redeem at checkout. Use Loyalty when you track points, not cash value."
          why="Templates keep denominations and rules in one place. Instances carry the live balance. Scan records issue and redeem so your store and Scan stay aligned."
          how="Authenticate with a Bearer API key. POST /api/merchant/giftcards/create with title and color_codes. Spend at the till with POST /api/merchant/giftcards/till/:ref/spend and amount_minor in pesewas."
        />

        <h2>Overview</h2>

        <p>
          Scan supports two types of gift cards:
        </p>

        <ul className="list-disc list-inside space-y-2 mb-6">
          <li><strong>Gift Card Templates:</strong> Reusable designs that define denominations, styling, and redemption rules</li>
          <li><strong>Gift Card Instances:</strong> Individual gift cards purchased by customers with unique codes</li>
        </ul>

        <h2 id="merchant-types">Merchant Types & Gift Card Types</h2>

        <p>
          Scan distinguishes two <strong>merchant categories</strong> (set at signup): <strong>Merchant</strong> and <strong>Investment provider</strong>.
        </p>
        <ul className="list-disc list-inside space-y-2 mb-4">
          <li><strong>Merchant:</strong> Can create and manage <strong>regular gift cards</strong> only (templates and instances).</li>
          <li><strong>Investment provider:</strong> Can create both <strong>regular gift cards</strong> and <strong>investment certificates</strong> (investment gift products, e.g. held in trust, NAV-based).</li>
        </ul>
        <p>
          Gift card templates have a <code>certificate_type</code>: <code>STANDARD</code> (regular gift card) or <code>INVESTMENT</code> (investment certificate). When creating a template via the API, you may send <code>certificate_type</code>; default is <code>STANDARD</code>. Only businesses registered as <strong>Investment providers</strong> may create templates with <code>certificate_type: "INVESTMENT"</code>; otherwise the API returns <strong>403</strong>.
        </p>
        <p>
          Listing templates (e.g. <code>GET /merchant/giftcards/templates</code>) returns all templates for your business; each includes <code>certificate_type</code>. For the Investment Certificates API (list certificates, reconciliation, sync value), see <a href="/docs/investment-certificates" className="text-scan-blue hover:underline">Investment Certificates</a> — those endpoints are only available to businesses registered as Investment providers.
        </p>
        <p>
          <strong>API keys:</strong> Keys are scoped by your business type. Keys created for a <strong>Merchant</strong> business can call gift card, transactions, and related endpoints but <em>cannot</em> call investment certificate endpoints. Keys created for an <strong>Investment provider</strong> business have full access, including investment certificate endpoints. In the merchant portal (Settings → API Keys), each key shows its type (Merchant or Investment provider).
        </p>

        <h2 id="catalogue">Catalogue</h2>
        <p>
          Create and update cards on these paths.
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
              <td><code>/api/merchant/giftcards/templates</code></td>
              <td>List templates. Each includes <code>certificate_type</code></td>
            </tr>
            <tr>
              <td><code>GET</code> or <code>POST</code></td>
              <td><code>/api/merchant/giftcards/all</code></td>
              <td>List the catalogue</td>
            </tr>
            <tr>
              <td><code>POST</code></td>
              <td><code>/api/merchant/giftcards/create</code></td>
              <td>Create a card</td>
            </tr>
            <tr>
              <td><code>POST</code></td>
              <td><code>/api/merchant/giftcards/show</code></td>
              <td>Read one card</td>
            </tr>
            <tr>
              <td><code>PUT</code></td>
              <td><code>/api/merchant/giftcards/update/:id</code></td>
              <td>Update picture, schedule, campaign dates, design, and occasion</td>
            </tr>
            <tr>
              <td><code>PUT</code></td>
              <td><code>/api/merchant/giftcards/status/:id</code></td>
              <td>Pause, end, or activate. Sold cards need a holder decision</td>
            </tr>
            <tr>
              <td><code>GET</code></td>
              <td><code>/api/merchant/giftcards/holders/:id</code></td>
              <td>Cards of this design that still hold money</td>
            </tr>
            <tr>
              <td><code>GET</code></td>
              <td><code>/api/merchant/giftcards/till/lookup?q=</code></td>
              <td>Find a sold card by code or phone</td>
            </tr>
            <tr>
              <td><code>POST</code></td>
              <td><code>/api/merchant/giftcards/till/:ref/spend</code></td>
              <td>Spend at the till. Body <code>amount_minor</code></td>
            </tr>
            <tr>
              <td><code>POST</code></td>
              <td><code>/api/merchant/giftcards/till/issue</code></td>
              <td>Issue a card that is already paid</td>
            </tr>
            <tr>
              <td><code>GET</code></td>
              <td><code>/api/merchant/giftcards/till/:ref</code></td>
              <td>Read one sold card</td>
            </tr>
            <tr>
              <td><code>POST</code></td>
              <td><code>/api/merchant/giftcards/till/:ref/cancel</code></td>
              <td>Cancel a till card</td>
            </tr>
            <tr>
              <td><code>POST</code></td>
              <td><code>/api/merchant/giftcards/till/:ref/reissue</code></td>
              <td>Reissue a till card</td>
            </tr>
            <tr>
              <td><code>GET</code></td>
              <td><code>/api/merchant/giftcards/archived</code></td>
              <td>List ended cards</td>
            </tr>
            <tr>
              <td><code>POST</code></td>
              <td><code>/api/merchant/giftcards/all-activities</code></td>
              <td>List catalogue activity</td>
            </tr>
          </tbody>
        </table>
        <p>
          Programs list and explore return each card’s colour, photo, occasion,
          and design. Refunded and reissued cards are not counted as extra sales.
        </p>

        <h2 id="design">Design and sold cards</h2>
        <p>
          Send <code>card_design</code> and <code>occasion</code> on create or
          update. The design is stored on the card and drawn at any size.
          Positions, stroke widths, and stamp sizes are thousandths of the card
          (0–1000).
        </p>
        <ul className="list-disc list-inside space-y-2 mb-4">
          <li>
            <code>card_design.v</code> is <code>1</code>. <code>strokes</code> are{" "}
            <code>{"{ p, w, c? }"}</code>. <code>stamps</code> are{" "}
            <code>{"{ k, x, y, s, r, c? }"}</code>.
          </li>
          <li>
            Stamp <code>k</code> is one of heart, star, sparkle, smile, flower,
            sun, moon, gift, party, cake, crown, bolt, music, leaf, coffee, diamond.
          </li>
          <li>
            <code>card_design.i</code> is an occasion picture: birthday, celebrate,
            thanks, love, christmas, eid, ghana.
          </li>
          <li>
            Ink <code>c</code> is six hex digits. Leave it out and the app picks
            dark or light ink from the card colour.
          </li>
          <li>
            <code>occasion</code> is what the card is for: any, birthday, celebrate,
            thanks, love, wedding, graduation, baby, christmas, eid, ghana, holiday.
            Send null or an empty string to clear it.
          </li>
        </ul>
        <p>
          Pausing (<code>PAUSED</code>) or ending (<code>ARCHIVED</code>) a card
          that still holds money returns <code>409</code>{" "}
          <code>HOLDERS_DECISION_REQUIRED</code> until you send <code>holders</code>.
        </p>
        <ul className="list-disc list-inside space-y-2 mb-6">
          <li><code>holders: "keep"</code> leaves the balance on the cards.</li>
          <li>
            <code>holders: "last_day"</code> with <code>spend_until</code> ends the
            card and texts holders. The last day is at least 30 days away. Ending only.
          </li>
          <li>
            <code>holders: "refund"</code> ends the card and refunds what is left
            to each holder’s Scan wallet. The response includes{" "}
            <code>holder_refund</code> with what went back and what could not.
            Ending only. The holder notice names the card by its code.
          </li>
        </ul>

        <h2 id="till">Till</h2>
        <p>
          Lookup takes <code>q</code>. Spend sends <code>amount_minor</code> in
          pesewas. Cancel and reissue use the sold card <code>ref</code>.
        </p>
        <EndpointRef
          method="POST"
          path="/api/merchant/giftcards/create"
          summary="Creates a template. status DRAFT keeps the first card off the shelf. denominations are GHS amounts. certificate_type is STANDARD or INVESTMENT."
          request={`{
  "title": "Welcome",
  "color_codes": ["#F24F4E"],
  "status": "DRAFT",
  "denominations": [25, 50, 100],
  "certificate_type": "STANDARD"
}`}
          response={`{
  "message": "Gift card created",
  "data": {
    "title": "Welcome",
    "status": "DRAFT",
    "certificate_type": "STANDARD"
  }
}`}
          responseNote="data is the saved template, including its id."
          states={[
            { code: "201 DRAFT", tone: "pending", detail: "The template is saved and not live." },
            { code: "201 ACTIVE", tone: "ok", detail: "The template is live. An unverified business cannot publish." },
            { code: "403", tone: "error", detail: "certificate_type INVESTMENT is only for an investment provider." },
            { code: "409 HOLDERS_DECISION_REQUIRED", tone: "error", detail: "Pausing or archiving a card that still has a sold balance needs a holders decision: keep, last_day, or refund." },
          ]}
        />
        <EndpointRef
          method="POST"
          path="/api/merchant/giftcards/till/:ref/spend"
          summary="Spends a sold card at the till. amount_minor is pesewas."
          request={`{ "amount_minor": 2500 }`}
          response={`{
  "message": "success",
  "data": {
    "id": "GC1042",
    "code_last4": "1042",
    "value_minor": 10000,
    "balance_minor": 7500,
    "status": "ACTIVE",
    "can_spend": true
  }
}`}
          states={[
            { code: "200 ACTIVE", tone: "ok", detail: "balance_minor is what is left. can_spend stays true while that balance is above zero." },
            { code: "200 EXPIRED", tone: "failed", detail: "The card is past expires_at. status is EXPIRED and can_spend is false." },
            { code: "422", tone: "error", detail: "amount_minor is missing or larger than the balance." },
            { code: "404", tone: "error", detail: "No sold card with that ref." },
          ]}
        />

        <h2 id="customer">Customer cards</h2>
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
              <td><code>/api/customer/giftcards/my-cards</code></td>
              <td>Cards the customer holds</td>
            </tr>
            <tr>
              <td><code>GET</code></td>
              <td><code>/api/customer/giftcards/explore</code></td>
              <td>Cards they can browse</td>
            </tr>
            <tr>
              <td><code>GET</code></td>
              <td><code>/api/customer/giftcards/claim</code></td>
              <td>A card waiting to be claimed</td>
            </tr>
            <tr>
              <td><code>POST</code></td>
              <td><code>/api/customer/giftcards/get-by-order-id</code></td>
              <td>Read the card for an order</td>
            </tr>
            <tr>
              <td><code>GET</code></td>
              <td><code>/api/customer/giftcards/:id/transactions</code></td>
              <td>Movements on one card</td>
            </tr>
            <tr>
              <td><code>PUT</code></td>
              <td><code>/api/customer/giftcards/:id/mark-seen</code></td>
              <td>Mark the card seen</td>
            </tr>
          </tbody>
        </table>
        <p>
          Buying a card is a money-flow intent: <code>GIFT_SELF</code>,{" "}
          <code>GIFT_OTHER</code>, or <code>GIFT_SHARE</code>. See{" "}
          <a href="/docs/transfers">transfers</a>.
        </p>
      </div>
    </DocsLayout>
    </>
  );
};

export default GiftCards;
