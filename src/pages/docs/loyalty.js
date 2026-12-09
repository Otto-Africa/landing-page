import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import DocsOpener from "../../components/DocsOpener";
import "./docs.css";

/**
 * Loyalty Management module.
 */
const Loyalty = () => {
  const onThisPageItems = [
    { href: "#purpose", label: "Overview" },
    { href: "#when-why-how", label: "When, why, and how" },
    { href: "#programs", label: "Programs" },
    { href: "#members", label: "Members" },
    { href: "#rewards", label: "Rewards" },
    { href: "#clubs", label: "Clubs" },
    { href: "#customer", label: "Customer paths" },
  ];

  const createProgram = `{
  "name": "Store Rewards",
  "description": "Earn points on every purchase"
}`;

  return (
    <>
      <SEO
        title="Loyalty Management API - Scan Africa Documentation"
        description="Create loyalty programs, enroll members, manage rewards, and redeem points on the Scan API."
        keywords="Scan loyalty, loyalty programs, rewards, member code, points"
        url="https://ottoafrica.com/docs/loyalty"
      />
      <DocsLayout
        currentPage="/docs/loyalty"
        onThisPageItems={onThisPageItems}
        nutshell="Loyalty programs enroll members and redeem points. A club is that program as levels, missions, and till vouchers."
      >
        <div className="docs-content">
          <h1 id="purpose">Loyalty Management</h1>

          <DocsOpener
            lead="Loyalty Management lets a merchant run a points program. A club is the same program as levels a member reaches by missions, with a voucher to show at the till."
            when="Use this module when you create a program, list members, define rewards, or let a customer redeem. Use clubs when members advance by visits, spend, or a weekly streak. Use Gift Cards when the product is stored value, not points."
            why="A program is the rule set for one business. Levels keep their place, so a member who reached a level keeps that voucher when you edit later missions."
            how="Authenticate as a merchant. POST /api/merchant/loyalty/programs, then rewards or PUT levels. A club can go live only after it has a reward. Customers join, leave, and redeem with a customer session."
          />

          <p>
            See <Link to="/docs/identity">Identity</Link>. Offers are on{" "}
            <Link to="/docs/promotions">promotions</Link>. Gift card products
            are on <Link to="/docs/gift-cards">gift cards</Link>.
          </p>

          <h2 id="programs">Programs</h2>
          <p>
            A program is the loyalty rule set for one business. You can archive,
            restore, and set a default program.
          </p>
          <EndpointRef
            method="POST"
            path="/api/merchant/loyalty/programs"
            summary="Creates a program. status is DRAFT, ACTIVE, PAUSED, or ARCHIVED. A second live club returns 409 LOYALTY_CLUB_ALREADY_LIVE."
            request={createProgram}
            response={`{
  "message": "created",
  "data": {
    "id": 12,
    "name": "Store Rewards",
    "description": "Earn points on every purchase",
    "status": "DRAFT"
  }
}`}
            states={[
              { code: "201 DRAFT", tone: "pending", detail: "The program is saved and not live." },
              { code: "201 ACTIVE", tone: "ok", detail: "The program is live. A club needs a reward before it can go live." },
              { code: "409 LOYALTY_CLUB_ALREADY_LIVE", tone: "error", detail: "This business already has a live club." },
              { code: "422", tone: "error", detail: "name is missing, or card_design is not valid." },
            ]}
          />
          <p>
            Archive, restore, and set-default are <code>PUT</code>. There is
            no GET of one reward by id. Status on a program is{" "}
            <code>DRAFT</code>, <code>ACTIVE</code>, <code>PAUSED</code>, or{" "}
            <code>ARCHIVED</code>.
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
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/programs</code>
                </td>
                <td>List active programs</td>
              </tr>
              <tr>
                <td>
                  <code>POST</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/programs</code>
                </td>
                <td>Create a program</td>
              </tr>
              <tr>
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/programs/:id</code>
                </td>
                <td>Read one program</td>
              </tr>
              <tr>
                <td>
                  <code>PUT</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/programs/:id</code>
                </td>
                <td>Update a program</td>
              </tr>
              <tr>
                <td>
                  <code>PUT</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/programs/:id/archive</code>
                </td>
                <td>Archive a program</td>
              </tr>
              <tr>
                <td>
                  <code>PUT</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/programs/:id/restore</code>
                </td>
                <td>Restore an archived program</td>
              </tr>
              <tr>
                <td>
                  <code>PUT</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/programs/:id/set-default</code>
                </td>
                <td>Set the default program</td>
              </tr>
              <tr>
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/programs/:id/analytics</code>
                </td>
                <td>Read program analytics</td>
              </tr>
            </tbody>
          </table>

          <h2 id="members">Members</h2>
          <p>
            Members belong to a program. List members for one program ID.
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
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/programs/:id/members</code>
                </td>
                <td>List members</td>
              </tr>
              <tr>
                <td>
                  <code>POST</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/programs/:id/members</code>
                </td>
                <td>Add a member by phone</td>
              </tr>
            </tbody>
          </table>

          <h2 id="rewards">Rewards</h2>
          <p>
            Rewards are items a member can claim with points. Create rewards
            under a program.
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
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/rewards/program/:programId</code>
                </td>
                <td>List rewards for a program</td>
              </tr>
              <tr>
                <td>
                  <code>POST</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/rewards/program/:programId</code>
                </td>
                <td>Create a reward</td>
              </tr>
              <tr>
                <td>
                  <code>PUT</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/rewards/:id</code>
                </td>
                <td>Update a reward</td>
              </tr>
              <tr>
                <td>
                  <code>DELETE</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/rewards/:id</code>
                </td>
                <td>Delete a reward</td>
              </tr>
            </tbody>
          </table>

          <h2 id="clubs">Clubs</h2>
          <p>
            A club is one active program with up to five levels. Each level
            after the first has one to three missions. Mission{" "}
            <code>kind</code> is <code>VISITS</code> (payments),{" "}
            <code>SPEND</code> (pesewas), or <code>STREAK_WEEKS</code>.{" "}
            <code>window_days</code> limits visits and spend to the last N
            days. Missions count Scan payments to that business since the
            member joined. Leaving and joining again starts missions and levels
            over. Vouchers already unlocked stay with the member.
          </p>
          <p>
            When levels are added to an existing program, spend already earned
            counts only points from purchases: invoice payments, wallet
            transfers, orders, and gift card purchase or redemption. Welcome
            and birthday bonuses are not spend.
          </p>
          <p>
            Going live requires a reward. The API answers “Add a reward before
            going live, so members have something to earn.” A second live
            program is refused while one is already live.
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
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/programs/:id/levels</code>
                </td>
                <td>Read levels, missions, and how many members are on each</td>
              </tr>
              <tr>
                <td>
                  <code>PUT</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/programs/:id/levels</code>
                </td>
                <td>Save levels in order. Send one to five levels</td>
              </tr>
              <tr>
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/vouchers/:code</code>
                </td>
                <td>Look up a voucher at the till</td>
              </tr>
              <tr>
                <td>
                  <code>POST</code>
                </td>
                <td>
                  <code>/api/merchant/loyalty/vouchers/use</code>
                </td>
                <td>Mark a voucher used. Body is <code>code</code></td>
              </tr>
            </tbody>
          </table>
          <EndpointRef
            method="PUT"
            path="/api/merchant/loyalty/programs/:id/levels"
            summary="Saves one to five levels in order. Mission kind is VISITS, SPEND, or STREAK_WEEKS. A level after the first has one to three missions."
            request={`{
  "levels": [
    {
      "name": "Regular",
      "missions": [{ "kind": "VISITS", "target": 5, "window_days": null }],
      "reward": { "reward_type": "DISCOUNT_PERCENTAGE", "value": 10, "name": "10% off" }
    }
  ]
}`}
            response={`{
  "message": "success",
  "data": {
    "levels": [
      {
        "id": "018f6c3a-7b2e-7c4a-9d11-2a6b8c0e4f10",
        "position": 1,
        "name": "Regular",
        "missions": [{ "kind": "VISITS", "target": 5, "window_days": null, "title": "5 visits" }],
        "reward": { "reward_type": "DISCOUNT_PERCENTAGE", "value": 10, "name": "10% off" },
        "members": 0
      }
    ],
    "members_before_first_level": 0,
    "vouchers": { "ready": 0, "used": 0 }
  }
}`}
            states={[
              { code: "200", tone: "ok", detail: "Levels are saved in the order sent." },
              { code: "422", tone: "error", detail: "More than five levels, or a level has more than three missions." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/loyalty/vouchers/use"
            summary="Marks a till voucher used. Confirm in the client before this call."
            request={`{ "code": "ABCD1234" }`}
            requestNote="The code is 8 letters or digits. Scan stores it as ABCD-1234."
            response={`{
  "message": "success",
  "data": {
    "code": "ABCD-1234",
    "status": "USED",
    "used_at": "2026-04-02T10:00:00.000Z",
    "customer_name": "Ama Mensah"
  }
}`}
            states={[
              { code: "200 USED", tone: "ok", detail: "status was READY and is now USED." },
              { code: "409 LOYALTY_VOUCHER_NOT_READY", tone: "error", detail: "The voucher was already used, or it cannot be used yet." },
              { code: "404", tone: "error", detail: "No voucher with that code." },
            ]}
          />
          <p>
            <code>reward.value</code> is GHS off, percent off, or what a free
            item is worth in GHS. <code>reward_type</code> is{" "}
            <code>DISCOUNT_AMOUNT</code>, <code>DISCOUNT_PERCENTAGE</code>, or{" "}
            <code>FREE_ITEM</code>. <code>POST .../vouchers/use</code> marks the
            code used, so confirm in the client before that call.
          </p>

          <h2 id="customer">Customer paths</h2>
          <p>
            Customers read memberships and redeem rewards with a customer
            session.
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
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/customer/loyalty/clubs</code>
                </td>
                <td>Clubs the customer has joined</td>
              </tr>
              <tr>
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/customer/loyalty/clubs/search?q=&amp;page=</code>
                </td>
                <td>Search running clubs by club or business name, a page at a time</td>
              </tr>
              <tr>
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/customer/loyalty/clubs/:id</code>
                </td>
                <td>One club, with mission progress. This call marks new vouchers seen</td>
              </tr>
              <tr>
                <td>
                  <code>POST</code>
                </td>
                <td>
                  <code>/api/customer/loyalty/clubs/:id/join</code>
                </td>
                <td>Join by choice. The id is the program’s public UUID</td>
              </tr>
              <tr>
                <td>
                  <code>POST</code>
                </td>
                <td>
                  <code>/api/customer/loyalty/clubs/:id/leave</code>
                </td>
                <td>Leave the club</td>
              </tr>
              <tr>
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/customer/loyalty/memberships</code>
                </td>
                <td>List memberships</td>
              </tr>
              <tr>
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/customer/startup</code>
                </td>
                <td>App startup. Each membership includes <code>merchant_name</code> and <code>merchant_logo</code></td>
              </tr>
              <tr>
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/loyalty/programs/:id</code>
                </td>
                <td>Public read of a live program</td>
              </tr>
              <tr>
                <td>
                  <code>POST</code>
                </td>
                <td>
                  <code>/api/loyalty/programs/:id/join</code>
                </td>
                <td>Public join</td>
              </tr>
              <tr>
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/customer/loyalty/memberships/:id/rewards</code>
                </td>
                <td>List rewards for a membership</td>
              </tr>
              <tr>
                <td>
                  <code>POST</code>
                </td>
                <td>
                  <code>/api/customer/loyalty/rewards/redeem</code>
                </td>
                <td>Redeem a reward</td>
              </tr>
              <tr>
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/customer/profile/loyalty/points</code>
                </td>
                <td>Read loyalty points on the profile</td>
              </tr>
            </tbody>
          </table>
          <p>
            Client SDKs for checkout widgets are on{" "}
            <Link to="/docs/sdks">SDKs</Link>.
          </p>
        </div>
      </DocsLayout>
    </>
  );
};

export default Loyalty;
