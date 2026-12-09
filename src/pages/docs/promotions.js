import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import CodeBlock from "../../components/CodeBlock";
import DocsOpener from "../../components/DocsOpener";
import "./docs.css";

/**
 * Merchant promotions and the shared programs desk.
 */
const Promotions = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#when-why-how", label: "When, why, and how" },
    { href: "#promotions", label: "Promotions" },
    { href: "#schedule", label: "Schedule" },
    { href: "#programs", label: "Programs desk" },
    { href: "#customers", label: "Customer paths" },
  ];

  const createPromo = `{
  "name": "Weekday lunch",
  "discount_type": "PERCENTAGE",
  "discount_percentage": 10,
  "days_of_week": ["mon", "tue", "wed", "thu", "fri"],
  "time_of_day": { "start": "11:00", "end": "15:00" },
  "min_purchase_amount": 20
}`;

  return (
    <>
      <SEO
        title="Promotions API - Scan Africa Documentation"
        description="Create promotions, set when they apply, and run the programs desk for loyalty, promos, and gift cards."
        keywords="Scan promotions, discount code, programs history"
        url="https://ottoafrica.com/docs/promotions"
      />
      <DocsLayout
        currentPage="/docs/promotions"
        onThisPageItems={onThisPageItems}
        nutshell="Promotions are discount rules. The programs desk lists loyalty, promos, and gift cards together."
      >
        <div className="docs-content">
          <h1 id="overview">Promotions</h1>

          <DocsOpener
            lead="A promotion is a discount a business offers at checkout. The programs desk is the list of loyalty, promos, and gift cards for that business."
            when="Use promotions when you create a code, turn a schedule on or off, or refuse a delete after customers have used the offer. Use the programs desk for history, pause, resume, and end across those three products."
            why="Checkout and the business app share one promotion record. A used promo keeps its history, so delete does not wipe redemptions."
            how="Authenticate as a merchant. POST /api/merchant/promotions. Send days_of_week or time_of_day as null to turn that rule off. DELETE returns 409 when the promo has been used."
          />

          <p>
            Loyalty points live on <Link to="/docs/loyalty">loyalty</Link>.
            Stored-value cards live on <Link to="/docs/gift-cards">gift cards</Link>.
          </p>

          <h2 id="promotions">Promotions</h2>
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
                <td><code>/api/merchant/promotions</code></td>
                <td>List promotions</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/promotions</code></td>
                <td>Create a promotion</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/merchant/promotions/:id</code></td>
                <td>Read one promotion</td>
              </tr>
              <tr>
                <td><code>PUT</code></td>
                <td><code>/api/merchant/promotions/:id</code></td>
                <td>Update a promotion</td>
              </tr>
              <tr>
                <td><code>DELETE</code></td>
                <td><code>/api/merchant/promotions/:id</code></td>
                <td>Delete an unused promotion</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/promotions/:id/archive</code></td>
                <td>Archive a promotion</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/promotions/:id/restore</code></td>
                <td>Restore an archived promotion</td>
              </tr>
              <tr>
                <td><code>PUT</code></td>
                <td><code>/api/merchant/promotions/:id/status</code></td>
                <td>Change status</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/promotions/validate-code</code></td>
                <td>Check a code</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/promotions/generate-code</code></td>
                <td>Generate a code</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/promotions/resolve</code></td>
                <td>Resolve the discount for a checkout</td>
              </tr>
            </tbody>
          </table>
          <p>
            <code>DELETE</code> returns <code>409</code> when customers have
            used the promo. End and archive it instead. The message is
            “Customers have used this promo, so it can't be deleted.”
          </p>
          <CodeBlock language="json" code={createPromo} />

          <h2 id="schedule">Schedule</h2>
          <p>
            Weekends-only, set hours, and a minimum spend can each be turned
            off after they were saved.
          </p>
          <ul className="list-disc list-inside space-y-2 mb-6">
            <li>
              <code>days_of_week</code> is <code>mon</code> through{" "}
              <code>sun</code>. Send <code>null</code> to clear a weekends-only
              or weekday rule.
            </li>
            <li>
              <code>time_of_day</code> limits the hours. Send <code>null</code>{" "}
              to clear set hours.
            </li>
            <li>
              <code>min_purchase_amount</code> is the minimum in GHS. Send{" "}
              <code>null</code> to remove the minimum.
            </li>
          </ul>

          <h2 id="programs">Programs desk</h2>
          <p>
            One list covers promos, loyalty, and gift cards. History is loyalty
            and promos. <code>type</code> is <code>promo</code>,{" "}
            <code>loyalty</code>, or <code>gift_card</code>.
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
                <td><code>/api/merchant/programs</code></td>
                <td>List programs</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/merchant/programs/history?type=loyalty|promo</code></td>
                <td>History for the loyalty or promos tab</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/merchant/programs/:type/:id</code></td>
                <td>Read one program</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/programs/:type/:id/pause</code></td>
                <td>Pause</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/programs/:type/:id/resume</code></td>
                <td>Resume</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/programs/:type/:id/end</code></td>
                <td>End</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/programs/:type/:id/extend</code></td>
                <td>Move the end date</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/programs/:type/:id/duplicate</code></td>
                <td>Duplicate</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/programs/bulk</code></td>
                <td>Pause, resume, end, or set stores for many programs</td>
              </tr>
            </tbody>
          </table>
          <p>
            Program detail includes sales and uses for each of the last six
            months. A loyalty earn rate under one point per cedi is returned as
            a phrase such as “1 point per GHS 10”.
          </p>

          <h2 id="customers">Customer paths</h2>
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
                <td><code>/api/customer/promotions/feed</code></td>
                <td>Offers for the customer</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/customer/promotions/saved</code></td>
                <td>Saved offers</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/customer/promotions/:id</code></td>
                <td>Read one offer</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/customer/promotions/validate-code</code></td>
                <td>Check a code at checkout</td>
              </tr>
            </tbody>
          </table>
        </div>
      </DocsLayout>
    </>
  );
};

export default Promotions;
