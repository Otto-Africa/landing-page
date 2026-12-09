import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable, Note } from "../../components/docs/Guide";
import "./docs.css";

const BASE = "/api/merchant/loyalty";

const c = (text) => <code>{text}</code>;

const CREATE_REQUEST = `{
  "name": "Store Rewards",
  "description": "Earn points on every purchase",
  "trigger_activities": ["invoice_payment", "wallet_transfer_completed"],
  "status": "DRAFT"
}`;

const CREATE_RESPONSE = `{
  "message": "created",
  "data": {
    "id": 12,
    "name": "Store Rewards",
    "description": "Earn points on every purchase",
    "status": "DRAFT"
  }
}`;

const REWARD_REQUEST = `{
  "name": "Free coffee",
  "points_required": 100,
  "reward_type": "FREE_ITEM",
  "reward_value": 25,
  "stock_quantity": null
}`;

const LEVELS_REQUEST = `{
  "levels": [
    {
      "name": "Regular",
      "missions": [{ "kind": "VISITS", "target": 5, "window_days": null }],
      "reward": { "reward_type": "DISCOUNT_PERCENTAGE", "value": 10, "name": "10% off" }
    }
  ]
}`;

const LEVELS_RESPONSE = `{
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
}`;

const VOUCHER_RESPONSE = `{
  "message": "success",
  "data": {
    "code": "ABCD-1234",
    "status": "USED",
    "used_at": "2026-04-02T10:00:00.000Z",
    "customer_name": "Ama Mensah"
  }
}`;

const TRIGGERS = [
  "invoice_payment",
  "gift_card_purchase",
  "gift_card_redemption",
  "wallet_transfer_completed",
  "birthday_annual",
  "platform_join_anniversary_annual",
  "first_transaction_anniversary_annual",
  "gift_card_share_link_used",
  "shared_gift_card_claimed",
  "gift_card_purchase_for_others",
  "lifetime_spend_milestone_crossed",
];

const MISSION_ROWS = [
  [c("VISITS"), "Scan payments to the business."],
  [c("SPEND"), "Money spent at the business, in pesewas."],
  [c("STREAK_WEEKS"), "Weeks in a row with a visit."],
];

const PROGRAM_ROWS = [
  [c("GET"), c(`${BASE}/programs`), "List the programs that are not archived."],
  [c("GET"), c(`${BASE}/programs/archived`), "List the archived programs."],
  [c("GET"), c(`${BASE}/programs/:id`), "Read one program."],
  [c("DELETE"), c(`${BASE}/programs/:id`), "Delete a program. You cannot undo this."],
  [c("PUT"), c(`${BASE}/programs/:id/archive`), "Archive a program."],
  [c("PUT"), c(`${BASE}/programs/:id/restore`), "Restore an archived program."],
  [c("PUT"), c(`${BASE}/programs/:id/set-default`), "Make the program the default."],
  [c("GET"), c(`${BASE}/programs/:id/analytics`), "Read the analytics of a program."],
  [c("GET"), c(`${BASE}/setup-context`), "Read the customer count and the average spend for each visit. Use it while you create a program."],
  [c("GET"), c(`${BASE}/programs/:id/members`), "List the members of a program."],
  [c("GET"), c(`${BASE}/programs/:id/levels`), "Read the levels, the missions, and the member count on each level."],
];

const REWARD_ROWS = [
  [c("GET"), c(`${BASE}/rewards/program/:programId`), "List the rewards of a program."],
  [c("GET"), c(`${BASE}/rewards/program/:programId/analytics`), "Read the analytics of the rewards."],
  [c("PUT"), c(`${BASE}/rewards/:id`), <>Change a reward. Send only the fields to change. There is no {c("GET")} of one reward.</>],
  [c("DELETE"), c(`${BASE}/rewards/:id`), "Delete a reward."],
];

const CUSTOMER_ROWS = [
  [c("GET"), c("/api/customer/loyalty/clubs"), "List the clubs that the customer joined."],
  [c("GET"), c("/api/customer/loyalty/clubs/search?q=&page="), "Search running clubs by club or business name, one page at a time."],
  [c("GET"), c("/api/customer/loyalty/clubs/:id"), "Read one club with mission progress. This call marks new vouchers as seen."],
  [c("POST"), c("/api/customer/loyalty/clubs/:id/join"), "Join a club. The id is the public UUID of the program. 10 calls a minute."],
  [c("POST"), c("/api/customer/loyalty/clubs/:id/leave"), "Leave a club."],
  [c("GET"), c("/api/customer/loyalty/programs/:id"), "Read one program."],
  [c("POST"), c("/api/customer/loyalty/programs/:id/join"), "Join a program. 10 calls a minute."],
  [c("GET"), c("/api/customer/loyalty/memberships"), "List the memberships."],
  [c("GET"), c("/api/customer/loyalty/memberships/:id/rewards"), "List the rewards of a membership."],
  [c("GET"), c("/api/customer/profile/loyalty/points"), "Read the loyalty points on the profile."],
  [c("GET"), c("/api/customer/startup"), <>App startup. Each membership has {c("merchant_name")} and {c("merchant_logo")}.</>],
  [c("GET"), c("/api/loyalty/programs/:id"), "Public read of a live program."],
  [c("POST"), c("/api/loyalty/programs/:id/join"), "Public join."],
];

/**
 * Loyalty: run a points program, add club levels, use a voucher at the till. Guide first, then reference.
 */
const Loyalty = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide-program", label: "Start a program" },
    { href: "#guide-club", label: "Add club levels" },
    { href: "#guide-voucher", label: "Use a voucher at the till" },
    { href: "#reference", label: "Reference" },
    { href: "#ref-programs", label: "Programs", depth: 2 },
    { href: "#ref-rewards", label: "Rewards", depth: 2 },
    { href: "#ref-clubs", label: "Clubs and vouchers", depth: 2 },
    { href: "#ref-customer", label: "Customer calls", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Loyalty Management API - Scan Africa Documentation"
        description="Create loyalty programs, enroll members, manage rewards, and redeem points on the Scan API."
        keywords="Scan loyalty, loyalty programs, rewards, member code, points"
        url="https://ottoafrica.com/docs/loyalty"
      />
      <DocsLayout currentPage="/docs/loyalty" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Loyalty"
            title="Loyalty programs"
            lead="A program gives members points for activity at one business. A club is the same program with levels. A member reaches a level by missions and gets a voucher for the till."
            notFor={
              <>
                For discounts, use <Link to="/docs/promotions">Promotions</Link>. For stored value, use{" "}
                <Link to="/docs/gift-cards">Gift cards</Link>. For checkout widgets, see <Link to="/docs/sdks">SDKs</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base path", value: c(BASE) },
              { label: "Sign in", value: <>Merchant for {c(BASE)}. Customer session for {c("/api/customer/loyalty")}. See <Link to="/docs/identity">Identity</Link>.</> },
              { label: "Live programs", value: "One live program for each business." },
              { label: "Amounts", value: <>{c("reward_value")} is GHS. {c("SPEND")} missions count pesewas.</> },
            ]}
          />

          <Part id="guide-program" label="Guide" title="Start a program">
            Create the program as a draft, give it a reward, then make it live.
          </Part>

          <Steps>
            <Step title="Create the program" call={{ method: "POST", path: `${BASE}/programs`, href: "#ref-create" }}>
              <p>Send {c("name")} and at least one value in {c("trigger_activities")}.</p>
              <p>Send {c("status")} {c("DRAFT")}. Without it, Scan makes the program live at once.</p>
            </Step>
            <Step title="Add a reward" call={{ method: "POST", path: `${BASE}/rewards/program/:programId`, href: "#ref-reward" }}>
              <p>Send the reward name and the points that a member needs.</p>
            </Step>
            <Step title="Make the program live" call={{ method: "PUT", path: `${BASE}/programs/:id`, href: "#ref-update" }}>
              <p>Send {c("status")} {c("ACTIVE")}. Scan refuses this when the program has no active reward.</p>
              <p>Scan also refuses it when another program of the business is live.</p>
            </Step>
          </Steps>

          <Part id="guide-club" label="Guide" title="Add club levels">
            Levels turn a program into a club. Each level has missions and a voucher.
          </Part>

          <Steps>
            <Step title="Save the levels" call={{ method: "PUT", path: `${BASE}/programs/:id/levels`, href: "#ref-levels" }}>
              <p>Send one to five levels in order. Each level after the first needs one to three missions.</p>
              <p>A level keeps its place. A member who reached a level keeps that voucher when you change later missions.</p>
            </Step>
          </Steps>

          <h3 id="missions">How missions count</h3>
          <p>
            Missions count Scan payments to the business after the member joined. {c("window_days")} limits visits and spend to
            the last N days.
          </p>
          <SimpleTable head={["kind", "What it counts"]} rows={MISSION_ROWS} />
          <Note title="Rules">
            <p>A member who leaves and joins again starts missions and levels again. Vouchers that the member unlocked stay.</p>
            <p>
              When you add levels to a program that exists, earlier spend counts only points from purchases. Purchases are
              invoice payments, wallet transfers, orders, and gift card purchase or redemption. Welcome and birthday bonuses are
              not spend.
            </p>
          </Note>

          <Part id="guide-voucher" label="Guide" title="Use a voucher at the till">
            A member shows a voucher code. The cashier checks it, then marks it used.
          </Part>

          <Steps>
            <Step title="Check the voucher" call={{ method: "GET", path: `${BASE}/vouchers/:code`, href: "#ref-voucher-check" }}>
              <p>Show the reward and the member name to the cashier.</p>
            </Step>
            <Step title="Mark the voucher used" call={{ method: "POST", path: `${BASE}/vouchers/use`, href: "#ref-voucher-use" }}>
              <p>Ask the cashier to confirm first. You cannot use a voucher two times.</p>
            </Step>
          </Steps>

          <Part id="reference" label="Reference" title="Calls">
            What each call takes and what it returns.
          </Part>

          <h3 className="docs-ref-group" id="ref-programs">Programs</h3>

          <EndpointRef
            id="ref-create"
            method="POST"
            path={`${BASE}/programs`}
            summary="Creates a points program. The program is ACTIVE unless you send status DRAFT."
            body={[
              { name: "name", type: "string", required: true, description: "The program name." },
              { name: "trigger_activities", type: "string[]", required: true, description: "The activities that give points. Send at least one value from the list below." },
              { name: "description", type: "string", description: "A short text for members." },
              { name: "status", type: "string", description: <>{c("DRAFT")} or {c("ACTIVE")}. The default is {c("ACTIVE")}.</> },
              { name: "points_earning_rate", type: "number", description: "The default is 1." },
              { name: "points_expiry_months", type: "integer", description: "The default is 12. Send null when points do not expire." },
              { name: "join_at_till", type: "boolean", description: "True enrolls customers who pay at the till." },
              { name: "color_codes", type: "string[]", description: "Up to five colours." },
              { name: "card_design", type: "object", description: <>The same shape as the gift card design. See <Link to="/docs/gift-cards#ref-design">Card design</Link>.</> },
            ]}
            request={CREATE_REQUEST}
            response={CREATE_RESPONSE}
            states={[
              { code: "201 DRAFT", tone: "pending", detail: "Scan saved the program. The program is not live." },
              { code: "201 ACTIVE", tone: "ok", detail: "The program is live." },
              { code: "403 PUBLISH_REQUIRES_VERIFICATION", tone: "error", detail: "ACTIVE only: Scan did not verify the business." },
              { code: "409 LOYALTY_CLUB_ALREADY_LIVE", tone: "error", detail: "ACTIVE only: another program of this business is live." },
              { code: "422", tone: "error", detail: "name or trigger_activities is missing, or card_design is not valid." },
            ]}
          />
          <p>Values for {c("trigger_activities")}:</p>
          <p>{TRIGGERS.map((t, i) => (<React.Fragment key={t}>{i > 0 ? ", " : null}{c(t)}</React.Fragment>))}.</p>

          <EndpointRef
            id="ref-update"
            method="PUT"
            path={`${BASE}/programs/:id`}
            summary="Changes a program. Send only the fields to change. A change to ACTIVE needs an active reward."
            pathParams={[{ name: "id", type: "integer", required: true, description: "The program id." }]}
            body={[
              { name: "status", type: "string", description: <>{c("DRAFT")}, {c("ACTIVE")}, {c("PAUSED")}, or {c("ARCHIVED")}.</> },
              { name: "name", type: "string", description: "The program name." },
            ]}
            request={`{ "status": "ACTIVE" }`}
            states={[
              { code: "200", tone: "ok", detail: "Scan saved the change." },
              { code: "422", tone: "error", detail: "The status is not valid, or the program has no active reward. Scan says: “Add a reward before going live, so members have something to earn.”" },
              { code: "403 PUBLISH_REQUIRES_VERIFICATION", tone: "error", detail: "ACTIVE only: Scan did not verify the business." },
              { code: "409 LOYALTY_CLUB_ALREADY_LIVE", tone: "error", detail: "ACTIVE only: another program of this business is live." },
              { code: "404", tone: "error", detail: "No program with that id." },
            ]}
          />

          <EndpointRef
            id="ref-member-add"
            method="POST"
            path={`${BASE}/programs/:id/members`}
            summary="Adds a customer to a program by phone number, at the till."
            pathParams={[{ name: "id", type: "integer", required: true, description: "The program id." }]}
            body={[
              { name: "phone", type: "string", required: true, description: "9 to 20 characters." },
              { name: "name", type: "string", description: "120 characters or fewer." },
            ]}
            request={`{ "phone": "0241234567", "name": "Ama Mensah" }`}
            states={[
              { code: "200", tone: "ok", detail: "The customer is a member." },
              { code: "422", tone: "error", detail: "phone is missing or has the wrong length." },
            ]}
          />

          <SimpleTable head={["Method", "Path", "What it does"]} rows={PROGRAM_ROWS} />

          <h3 className="docs-ref-group" id="ref-rewards">Rewards</h3>

          <EndpointRef
            id="ref-reward"
            method="POST"
            path={`${BASE}/rewards/program/:programId`}
            summary="Creates a reward that a member can claim with points."
            pathParams={[{ name: "programId", type: "integer", required: true, description: "The program id." }]}
            body={[
              { name: "name", type: "string", required: true, description: "The reward name." },
              { name: "points_required", type: "number", required: true, description: "The points a member needs. More than 0." },
              { name: "reward_type", type: "string", description: <>{c("DISCOUNT_PERCENTAGE")}, {c("DISCOUNT_AMOUNT")}, {c("GIFT_CARD_VALUE")}, {c("FREE_ITEM")}, or {c("UPGRADE")}.</> },
              { name: "reward_value", type: "number", description: <>GHS. Scan stores pesewas. Older callers send {c("reward_value_pesewas")}.</> },
              { name: "stock_quantity", type: "integer", description: "The stock. Send null for no limit." },
              { name: "item_public_id", type: "UUID", description: "The catalogue item that a FREE_ITEM reward gives." },
              { name: "description", type: "string", description: "A short text for members." },
              { name: "is_active", type: "boolean", description: "False makes the reward inactive." },
            ]}
            request={REWARD_REQUEST}
            states={[
              { code: "201", tone: "ok", detail: "Scan created the reward." },
              { code: "422", tone: "error", detail: "name is missing, points_required is not more than 0, or reward_type is not supported." },
              { code: "404", tone: "error", detail: "No program with that id." },
            ]}
          />

          <SimpleTable head={["Method", "Path", "What it does"]} rows={REWARD_ROWS} />

          <h3 className="docs-ref-group" id="ref-clubs">Clubs and vouchers</h3>

          <EndpointRef
            id="ref-levels"
            method="PUT"
            path={`${BASE}/programs/:id/levels`}
            summary="Saves one to five levels in the order sent."
            pathParams={[{ name: "id", type: "integer", required: true, description: "The program id." }]}
            body={[
              { name: "levels", type: "object[]", required: true, description: "1 to 5 levels." },
              { name: "levels[].name", type: "string", required: true, description: "60 characters or fewer." },
              { name: "levels[].missions", type: "object[]", required: true, description: <>Up to 3. Each one has {c("kind")}, {c("target")}, and {c("window_days")}.</> },
              { name: "missions[].kind", type: "string", required: true, description: <>{c("VISITS")}, {c("SPEND")}, or {c("STREAK_WEEKS")}.</> },
              { name: "missions[].target", type: "integer", required: true, description: "More than 0." },
              { name: "missions[].window_days", type: "integer", description: "1 to 366, or null for no limit." },
              { name: "levels[].reward", type: "object", required: true, description: "The voucher of the level, or null." },
              { name: "reward.reward_type", type: "string", required: true, description: <>{c("DISCOUNT_AMOUNT")}, {c("DISCOUNT_PERCENTAGE")}, or {c("FREE_ITEM")}.</> },
              { name: "reward.value", type: "number", description: "GHS off, percent off, or the GHS value of the free item." },
              { name: "reward.name", type: "string", required: true, description: "1 to 255 characters." },
            ]}
            request={LEVELS_REQUEST}
            response={LEVELS_RESPONSE}
            states={[
              { code: "200", tone: "ok", detail: "Scan saved the levels in the order sent." },
              { code: "422", tone: "error", detail: "No level, more than five levels, more than three missions, or a level after the first has no mission." },
            ]}
          />

          <EndpointRef
            id="ref-voucher-check"
            method="GET"
            path={`${BASE}/vouchers/:code`}
            summary="Shows what a voucher is for, before the cashier uses it."
            pathParams={[{ name: "code", type: "string", required: true, description: "The voucher code." }]}
            states={[
              { code: "200", tone: "ok", detail: "The voucher with the member name." },
              { code: "404", tone: "error", detail: "No voucher with that code." },
            ]}
          />

          <EndpointRef
            id="ref-voucher-use"
            method="POST"
            path={`${BASE}/vouchers/use`}
            summary="Marks a voucher used. Confirm in the client before this call."
            body={[{ name: "code", type: "string", required: true, description: "8 to 16 characters. Scan stores the code as ABCD-1234." }]}
            request={`{ "code": "ABCD1234" }`}
            response={VOUCHER_RESPONSE}
            states={[
              { code: "200 USED", tone: "ok", detail: "The status changed from READY to USED." },
              { code: "409 LOYALTY_VOUCHER_NOT_READY", tone: "error", detail: "Someone used the voucher, or the voucher is not ready." },
              { code: "404", tone: "error", detail: "No voucher with that code." },
            ]}
          />

          <h3 className="docs-ref-group" id="ref-customer">Customer calls</h3>
          <p>These calls use a customer session. The {c("/api/loyalty")} calls are public.</p>

          <EndpointRef
            id="ref-redeem"
            method="POST"
            path="/api/customer/loyalty/rewards/redeem"
            summary="Redeems a reward with the points of the customer."
            body={[
              { name: "reward_id", type: "integer", required: true, description: "The reward id." },
              { name: "idempotency_key", type: "string", description: "8 characters or more. Without it, Scan uses one key for each customer and reward." },
            ]}
            request={`{ "reward_id": 7, "idempotency_key": "8f14e45f-ceea-467f-a0d6-4e9a0c1b2d3e" }`}
            states={[
              { code: "200", tone: "ok", detail: "Scan redeemed the reward." },
              { code: "422", tone: "error", detail: "reward_id is not a positive integer, or Scan cannot redeem the reward. message tells why." },
            ]}
          />

          <SimpleTable head={["Method", "Path", "What it does"]} rows={CUSTOMER_ROWS} />
        </div>
      </DocsLayout>
    </>
  );
};

export default Loyalty;
