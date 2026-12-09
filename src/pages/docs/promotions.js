import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable } from "../../components/docs/Guide";
import "./docs.css";

const BASE = "/api/merchant/promotions";
const PROGRAMS = "/api/merchant/programs";

const c = (text) => <code>{text}</code>;

const CREATE_REQUEST = `{
  "name": "Weekday lunch",
  "discount_type": "PERCENTAGE",
  "discount_percentage": 10,
  "days_of_week": ["mon", "tue", "wed", "thu", "fri"],
  "time_of_day": { "start": "11:00", "end": "15:00" },
  "min_purchase_amount": 20
}`;

const PROMO = `{
    "id": 12,
    "merchant_id": 4,
    "name": "Weekday lunch",
    "promo_code": "A1B2C3D4",
    "discount_type": "PERCENTAGE",
    "discount_percentage": 10,
    "discount_amount": null,
    "min_purchase_amount": 20,
    "status": "DRAFT",
    "runtime_status": "draft",
    "runtime_label": "Draft",
    "current_usage_count": 0
  }`;

const PROMO_RESPONSE = `{
  "message": "success",
  "data": ${PROMO}
}`;

const CREATE_RESPONSE = `{
  "message": "created",
  "data": ${PROMO}
}`;

const RESOLVE_RESPONSE = `{
  "message": "success",
  "data": {
    "eligible_rules": [],
    "ineligible_rules": [],
    "recommended_rule_id": 12,
    "discount_minor": 200,
    "application_preview": {
      "promotion_id": 12,
      "discount_minor": 200,
      "pre_discount_amount": 2000,
      "post_discount_amount": 1800,
      "source": "merchant_selected"
    },
    "qr_ttl_seconds": 900
  }
}`;

const PROGRAMS_RESPONSE = `{
  "message": "success",
  "data": {
    "multi_store": false,
    "can_manage": true,
    "summary": { "sales_minor": 0, "live_count": 1, "stores_covered": 1, "loyalty_members": 0 },
    "programs": [
      {
        "type": "promo",
        "id": 12,
        "name": "Weekday lunch",
        "status": "live",
        "code": "A1B2C3D4",
        "uses": 0,
        "sales_minor": 0
      }
    ]
  }
}`;

const HISTORY_RESPONSE = `{
  "message": "success",
  "data": {
    "items": [
      {
        "id": "promo_1",
        "kind": "used",
        "program": "Weekday lunch",
        "customer": "Ama Mensah",
        "points": null,
        "reward": null,
        "discount_minor": 200,
        "at": "2026-04-02T10:00:00.000Z"
      }
    ]
  }
}`;

const FEED_RESPONSE = `{
  "message": "success",
  "data": {
    "promotions": [
      {
        "id": 12,
        "name": "Weekday lunch",
        "promo_code": "A1B2C3D4",
        "status": "ACTIVE",
        "has_used": false,
        "can_use": true,
        "unavailable_reason": null
      }
    ],
    "pagination": { "current_page": 1, "last_page": 1, "per_page": 20, "total": 1 }
  }
}`;

const CUSTOMER_VALIDATE_RESPONSE = `{
  "message": "Promo code is valid",
  "data": { "valid": true, "original_amount": 20, "discount_amount": 2, "final_amount": 18, "promotion": { "id": 12, "status": "ACTIVE" } }
}`;

/** status is what is stored. runtime_status is how the promo acts now. */
const STATUS_ROWS = [
  [c("DRAFT"), c("draft"), "Customers cannot use the promo."],
  [c("ACTIVE"), <>{c("active")} or {c("scheduled")}</>, <>{c("scheduled")} when {c("start_date")} is in the future.</>],
  [c("PAUSED"), c("paused"), "Customers cannot use the promo until you make it active."],
  [c("EXPIRED"), c("expired"), "The end date passed."],
  [c("ARCHIVED"), c("archived"), "Customers cannot use the promo."],
];

const SCHEDULE_ROWS = [
  [c("days_of_week"), <>{c("mon")} to {c("sun")}.</>, "Clears a weekends-only or weekday rule."],
  [c("time_of_day"), <>{c("{ start, end }")}, for example {c("11:00")}.</>, "Clears set hours."],
  [c("min_purchase_amount"), "GHS.", "Removes the minimum."],
];

const MORE_ROWS = [
  [c("GET"), c(`${BASE}/archived`), "List the archived promotions."],
  [c("GET"), c(`${BASE}/for-card/:cardId`), "List the promotions linked to a gift card."],
  [c("GET"), c(`${BASE}/:id/analytics`), "Read the analytics of a promotion."],
  [c("GET"), c(`${BASE}/:id/usage`), "Read the use of a promotion."],
  [c("GET"), c(`${BASE}/:id/usage-history`), "List each use of a promotion."],
  [c("GET"), c(`${BASE}/discount-settings`), "Read the discount limits of the business."],
  [c("PUT"), c(`${BASE}/discount-settings`), <>Change the discount limits. Fields: {c("global_max_discount_pct")}, {c("max_discount_per_sale_minor")}, {c("daily_discount_cap_minor")}, {c("capture_fallback_policy")}, {c("qr_code_default_ttl_seconds")}, {c("program_roles")}.</>],
];

/**
 * Promotions and the programs desk. Guide first, then reference.
 */
const Promotions = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide-create", label: "Create a promotion" },
    { href: "#statuses", label: "Statuses", depth: 2 },
    { href: "#guide-checkout", label: "Apply a discount" },
    { href: "#guide-pause", label: "Pause or end a program" },
    { href: "#reference", label: "Reference" },
    { href: "#ref-promotions", label: "Promotions", depth: 2 },
    { href: "#ref-programs", label: "Programs desk", depth: 2 },
    { href: "#ref-customer", label: "Customer calls", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Promotions API - Scan Africa Documentation"
        description="Create promotions, set when they apply, and run the programs desk for loyalty, promos, and gift cards."
        keywords="Scan promotions, discount code, programs history"
        url="https://ottoafrica.com/docs/promotions"
      />
      <DocsLayout currentPage="/docs/promotions" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Loyalty"
            title="Promotions"
            lead="A promotion is a discount that a business gives at checkout. The programs desk lists promotions, loyalty programs, and gift cards together."
            notFor={
              <>
                For points, use <Link to="/docs/loyalty">Loyalty</Link>. For stored value, use{" "}
                <Link to="/docs/gift-cards">Gift cards</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base path", value: <>{c(BASE)} and {c(PROGRAMS)}</> },
              { label: "Sign in", value: <>Merchant. Customer session for {c("/api/customer/promotions")}. See <Link to="/docs/authentication">Authentication</Link>.</> },
              { label: "Amounts", value: <>{c("min_purchase_amount")} and {c("purchase_amount")} are GHS. Fields that end in {c("_minor")} are pesewas.</> },
              { label: "Records", value: "Checkout and the business app use the same promotion. A used promotion keeps its history." },
            ]}
          />

          <Part id="guide-create" label="Guide" title="Create a promotion">
            Create the discount, then make it active.
          </Part>

          <Steps>
            <Step title="Get a code" optional call={{ method: "POST", path: `${BASE}/generate-code`, href: "#ref-generate" }}>
              <p>Scan gives a new code. When you do not send a code on create, Scan makes one.</p>
            </Step>
            <Step title="Create the promotion" call={{ method: "POST", path: BASE, href: "#ref-create" }}>
              <p>Send {c("name")} and {c("discount_type")}. Add the amount, the days, the hours, and a minimum spend.</p>
            </Step>
            <Step title="Make the promotion active" call={{ method: "PUT", path: `${BASE}/:id/status`, href: "#ref-status" }}>
              <p>Send {c("status")} {c("ACTIVE")}. Read {c("runtime_status")} to see how the promotion acts now.</p>
            </Step>
          </Steps>

          <h3 id="statuses">Statuses</h3>
          <SimpleTable head={["status", "runtime_status", "Meaning"]} rows={STATUS_ROWS} />

          <h3 id="schedule">Clear a schedule rule</h3>
          <p>Send the field as {c("null")} on update to turn the rule off.</p>
          <SimpleTable head={["Field", "Value", "null does this"]} rows={SCHEDULE_ROWS} />

          <Part id="guide-checkout" label="Guide" title="Apply a discount">
            Find the discount for an amount before the customer pays.
          </Part>

          <Steps>
            <Step title="Get the discount" call={{ method: "POST", path: `${BASE}/resolve`, href: "#ref-resolve" }}>
              <p>Send the surface and {c("amount_minor")}. Add {c("promo_code")} when the customer has a code.</p>
              <p>Show {c("application_preview.post_discount_amount")} to the customer.</p>
            </Step>
          </Steps>
          <p>
            In the customer app, use <a href="#ref-customer-validate">customer validate-code</a>. It takes the amount in GHS.
          </p>

          <Part id="guide-pause" label="Guide" title="Pause or end a program">
            The programs desk acts on promotions, loyalty programs, and gift cards with the same calls.
          </Part>

          <Steps>
            <Step title="Find the program" call={{ method: "GET", path: PROGRAMS, href: "#ref-programs-list" }}>
              <p>Each program has a {c("type")} and an {c("id")}. Use both in the next call.</p>
            </Step>
            <Step title="Pause, resume, or end it" call={{ method: "POST", path: `${PROGRAMS}/:type/:id/pause`, href: "#ref-pause" }}>
              <p>Use {c("pause")}, {c("resume")}, or {c("end")} at the end of the path.</p>
              <p>For many programs, use the bulk call.</p>
            </Step>
          </Steps>

          <Part id="reference" label="Reference" title="Calls">
            What each call takes and what it returns.
          </Part>

          <h3 className="docs-ref-group" id="ref-promotions">Promotions</h3>

          <EndpointRef
            id="ref-create"
            method="POST"
            path={BASE}
            summary="Creates a promotion. When you do not send status, the promotion stays DRAFT until the window starts."
            body={[
              { name: "name", type: "string", required: true, description: <>The promotion name. {c("title")} also works.</> },
              { name: "discount_type", type: "string", required: true, description: <>{c("FIXED")}, {c("AMOUNT")}, {c("PERCENT")}, {c("PERCENTAGE")}, {c("FIXED_AMOUNT")}, or {c("BUY_X_GET_Y")}.</> },
              { name: "discount_percentage", type: "number", description: "For a percent discount." },
              { name: "discount_amount", type: "number", description: <>For an amount discount. Or send {c("discount_amount_minor")} in pesewas.</> },
              { name: "promo_code", type: "string", description: <>The code. {c("code")} also works. Without it, Scan makes one.</> },
              { name: "min_purchase_amount", type: "number", description: "The minimum spend in GHS." },
              { name: "days_of_week", type: "string[]", description: <>{c("mon")} to {c("sun")}.</> },
              { name: "time_of_day", type: "object", description: <>{c("start")} and {c("end")}.</> },
              { name: "start_date", type: "string", description: "When the promotion starts." },
              { name: "end_date", type: "string", description: "When the promotion ends. Send null for no end." },
              { name: "status", type: "string", description: <>{c("DRAFT")}, {c("ACTIVE")}, {c("PAUSED")}, {c("EXPIRED")}, or {c("ARCHIVED")}.</> },
              { name: "surfaces", type: "string[]", description: <>{c("invoice")}, {c("qr_collect")}, or {c("gift_card")}.</> },
              { name: "usage_limit_per_customer", type: "integer", description: "How many times one customer can use it." },
              { name: "budget_minor", type: "integer", description: "Scan stops the promotion after this much discount, in pesewas." },
              { name: "available_location_ids", type: "integer[]", description: "The stores. Up to 500." },
            ]}
            request={CREATE_REQUEST}
            response={CREATE_RESPONSE}
            states={[
              { code: "201 DRAFT", tone: "pending", detail: "Scan saved the promotion. It is not live." },
              { code: "201 ACTIVE", tone: "ok", detail: "You sent ACTIVE, or the window is open." },
              { code: "409", tone: "error", detail: "Another promotion uses that code." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "name or discount_type is missing, or a field has the wrong type." },
              { code: "422 PROMOTION_SETUP_INVALID", tone: "error", detail: "Scan cannot save the discount or the schedule." },
              { code: "400", tone: "error", detail: "Scan did not find the business." },
            ]}
          />

          <EndpointRef
            id="ref-list"
            method="GET"
            path={BASE}
            summary="Lists the promotions of the business."
            query={[
              { name: "surface", type: "string", description: <>{c("invoice")}, {c("qr_collect")}, or {c("gift_card")}.</> },
              { name: "status", type: "string", description: <>See <a href="#statuses">Statuses</a>.</> },
              { name: "scope", type: "string", description: <>{c("reusable")} or {c("single_use")}.</> },
            ]}
            response={`{ "message": "success", "data": [${PROMO}] }`}
            states={[{ code: "200", tone: "ok", detail: <>Each promotion has {c("status")} and {c("runtime_status")}.</> }]}
          />

          <EndpointRef
            id="ref-read"
            method="GET"
            path={`${BASE}/:id`}
            summary="Reads one promotion."
            pathParams={[{ name: "id", type: "integer", required: true, description: "The promotion id." }]}
            response={PROMO_RESPONSE}
            states={[
              { code: "200", tone: "ok", detail: "status is the stored status. runtime_status is how it acts now." },
              { code: "404", tone: "error", detail: "No promotion with that id." },
            ]}
          />

          <EndpointRef
            id="ref-update"
            method="PUT"
            path={`${BASE}/:id`}
            summary="Changes the rules. The body takes the same fields as create. Send only the fields to change."
            pathParams={[{ name: "id", type: "integer", required: true, description: "The promotion id." }]}
            request={CREATE_REQUEST}
            response={PROMO_RESPONSE}
            requestNote="Send days_of_week, time_of_day, or min_purchase_amount as null to clear that rule."
            states={[
              { code: "200", tone: "ok", detail: "The saved promotion." },
              { code: "409", tone: "error", detail: "Another promotion uses that code." },
              { code: "404", tone: "error", detail: "No promotion with that id." },
            ]}
          />

          <EndpointRef
            id="ref-status"
            method="PUT"
            path={`${BASE}/:id/status`}
            summary="Changes the status."
            pathParams={[{ name: "id", type: "integer", required: true, description: "The promotion id." }]}
            body={[{ name: "status", type: "string", required: true, description: <>{c("DRAFT")}, {c("ACTIVE")}, {c("PAUSED")}, {c("EXPIRED")}, or {c("ARCHIVED")}.</> }]}
            request={`{ "status": "ACTIVE" }`}
            response={PROMO_RESPONSE}
            responseNote="The promotion has the new status and the runtime_status that matches it."
            states={[
              { code: "200 ACTIVE", tone: "ok", detail: "runtime_status is active, or scheduled when the start date is in the future." },
              { code: "200 PAUSED", tone: "pending", detail: "runtime_status is paused." },
              { code: "409", tone: "error", detail: "Scan support paused this promotion. Contact support to turn it on again." },
              { code: "404", tone: "error", detail: "No promotion with that id." },
            ]}
          />

          <EndpointRef
            id="ref-delete"
            method="DELETE"
            path={`${BASE}/:id`}
            summary="Deletes a promotion that no customer used. A used promotion keeps its history, so Scan refuses the delete."
            pathParams={[{ name: "id", type: "integer", required: true, description: "The promotion id." }]}
            response={`{ "message": "success", "data": { "id": 12, "deleted": true } }`}
            states={[
              { code: "200", tone: "ok", detail: "Scan deleted the promotion." },
              { code: "409", tone: "error", detail: "Customers used this promotion. End and archive it." },
              { code: "404", tone: "error", detail: "No promotion with that id." },
            ]}
          />

          <EndpointRef
            id="ref-archive"
            method="POST"
            path={`${BASE}/:id/archive`}
            summary="Archives a promotion. Customers cannot use it."
            pathParams={[{ name: "id", type: "integer", required: true, description: "The promotion id." }]}
            response={`{ "message": "success", "data": { "id": 12, "status": "ARCHIVED" } }`}
            states={[{ code: "200 ARCHIVED", tone: "failed", detail: "status is ARCHIVED." }]}
          />

          <EndpointRef
            id="ref-restore"
            method="POST"
            path={`${BASE}/:id/restore`}
            summary="Restores an archived promotion as a draft."
            pathParams={[{ name: "id", type: "integer", required: true, description: "The promotion id." }]}
            response={`{ "message": "success", "data": { "id": 12, "status": "DRAFT" } }`}
            states={[{ code: "200 DRAFT", tone: "pending", detail: "status is DRAFT." }]}
          />

          <EndpointRef
            id="ref-validate"
            method="POST"
            path={`${BASE}/validate-code`}
            summary="Checks if a code belongs to this business."
            body={[{ name: "code", type: "string", required: true, description: "The code to check." }]}
            request={`{ "code": "A1B2C3D4" }`}
            response={`{ "message": "success", "data": { "valid": true, "promotionId": 12, "status": "ACTIVE" } }`}
            states={[
              { code: "200 valid", tone: "ok", detail: "valid is true. status is the stored status." },
              { code: "200 invalid", tone: "failed", detail: "valid is false. promotionId and status are null." },
            ]}
          />

          <EndpointRef
            id="ref-generate"
            method="POST"
            path={`${BASE}/generate-code`}
            summary="Gives a new code. No body."
            response={`{ "message": "success", "data": { "code": "A1B2C3D4", "promo_code": "A1B2C3D4" } }`}
            states={[
              { code: "200", tone: "ok", detail: "Send code on create." },
              { code: "503", tone: "error", detail: "Scan could not make a code." },
              { code: "400", tone: "error", detail: "No active business." },
            ]}
          />

          <EndpointRef
            id="ref-resolve"
            method="POST"
            path={`${BASE}/resolve`}
            summary="Finds the discount for a checkout amount."
            body={[
              { name: "surface", type: "string", required: true, description: <>{c("invoice")}, {c("qr_collect")}, or {c("gift_card")}.</> },
              { name: "amount_minor", type: "integer", required: true, description: "The amount before the discount, in pesewas." },
              { name: "promo_code", type: "string", description: "The code that the customer gave." },
              { name: "promotion_id", type: "integer", description: "One promotion to apply." },
              { name: "customer_id", type: "integer", description: "The customer." },
              { name: "at", type: "string", description: "The time to check. ISO 8601." },
            ]}
            returns={[
              { name: "discount_minor", type: "integer", description: "The recommended discount in pesewas." },
              { name: "application_preview", type: "object", description: "The amounts before and after the discount. null when no discount applies." },
              { name: "eligible_rules", type: "object[]", description: "Promotions that apply." },
              { name: "ineligible_rules", type: "object[]", description: "Promotions that do not apply." },
            ]}
            request={`{ "surface": "qr_collect", "amount_minor": 2000, "promo_code": "A1B2C3D4" }`}
            response={RESOLVE_RESPONSE}
            states={[
              { code: "200", tone: "ok", detail: "application_preview is null when nothing applies." },
              { code: "422", tone: "error", detail: "surface or amount_minor is missing." },
              { code: "400", tone: "error", detail: "Scan did not find the business." },
            ]}
          />

          <p>More promotion calls:</p>
          <SimpleTable head={["Method", "Path", "What it does"]} rows={MORE_ROWS} />

          <h3 className="docs-ref-group" id="ref-programs">Programs desk</h3>
          <p>
            {c(":type")} is {c("promo")}, {c("loyalty")}, or {c("gift_card")}. {c(":id")} is the program id.
          </p>

          <EndpointRef
            id="ref-programs-list"
            method="GET"
            path={PROGRAMS}
            summary="Lists the promotions, loyalty programs, and gift cards of the business."
            query={[{ name: "location_id", type: "integer", description: "Only this store." }]}
            response={PROGRAMS_RESPONSE}
            states={[
              { code: "200 live", tone: "ok", detail: "programs[].status is live." },
              { code: "200 paused", tone: "pending", detail: "The program is paused." },
              { code: "200 ended", tone: "failed", detail: "The program ended." },
            ]}
          />

          <EndpointRef
            id="ref-history"
            method="GET"
            path={`${PROGRAMS}/history`}
            summary="Lists the history of loyalty programs or promotions."
            query={[{ name: "type", type: "string", required: true, description: <>{c("loyalty")} or {c("promo")}.</> }]}
            response={HISTORY_RESPONSE}
            responseNote="A loyalty row has kind earned or redeemed, points as a count, and discount_minor null."
            states={[
              { code: "200 used", tone: "ok", detail: "A customer used a promotion." },
              { code: "200 earned", tone: "ok", detail: "A member earned loyalty points." },
              { code: "200 redeemed", tone: "ok", detail: "A member redeemed a reward. reward is the reward name." },
            ]}
          />

          <EndpointRef
            id="ref-program-read"
            method="GET"
            path={`${PROGRAMS}/:type/:id`}
            summary="Reads one program with sales and uses for each of the last six months."
            pathParams={[
              { name: "type", type: "string", required: true, description: <>{c("promo")}, {c("loyalty")}, or {c("gift_card")}.</> },
              { name: "id", type: "integer", required: true, description: "The program id." },
            ]}
            response={`{ "message": "success", "data": { "type": "promo", "id": 12, "status": "live" } }`}
            states={[
              { code: "200", tone: "ok", detail: "The program." },
              { code: "404 NOT_FOUND", tone: "error", detail: "No program with that type and id." },
            ]}
          />

          <EndpointRef
            id="ref-pause"
            method="POST"
            path={`${PROGRAMS}/:type/:id/pause`}
            summary="Pauses a program. location_ids limits the pause to those stores."
            body={[
              { name: "location_ids", type: "integer[]", description: "Only these stores." },
              { name: "note", type: "string", description: "500 characters or fewer." },
            ]}
            request={`{ "note": "Out of stock" }`}
            response={`{ "message": "success", "data": { "ok": true } }`}
            states={[
              { code: "200", tone: "pending", detail: "The program is paused." },
              { code: "404 NOT_FOUND", tone: "error", detail: "No program with that type and id." },
            ]}
          />

          <EndpointRef
            id="ref-resume"
            method="POST"
            path={`${PROGRAMS}/:type/:id/resume`}
            summary="Starts a paused program again, now or at a later time."
            body={[
              { name: "location_ids", type: "integer[]", description: "Only these stores." },
              { name: "at", type: "string", description: "When to resume. ISO 8601 with a time zone." },
              { name: "notify_pauser", type: "boolean", description: "Tell the person who paused it." },
            ]}
            response={`{ "message": "success", "data": { "ok": true } }`}
            responseNote="A resume at a later time returns scheduled_for as an ISO time."
            states={[{ code: "200", tone: "ok", detail: "The program runs again." }]}
          />

          <EndpointRef
            id="ref-end"
            method="POST"
            path={`${PROGRAMS}/:type/:id/end`}
            summary="Ends a program. No body."
            response={`{ "message": "success", "data": { "ok": true } }`}
            states={[{ code: "200", tone: "failed", detail: "The program ended." }]}
          />

          <EndpointRef
            id="ref-extend"
            method="POST"
            path={`${PROGRAMS}/:type/:id/extend`}
            summary="Moves the end date."
            body={[
              { name: "ends_at", type: "string", required: true, description: "The new end. ISO 8601 with a time zone." },
              { name: "location_ids", type: "integer[]", description: "Only these stores." },
              { name: "undo", type: "boolean", description: "True lets the end date move back, to undo an extension." },
            ]}
            request={`{ "ends_at": "2026-06-01T00:00:00.000Z" }`}
            response={`{
  "message": "success",
  "data": { "ok": true, "ends_at": "2026-06-01T00:00:00.000Z", "previous_ends_at": "2026-05-01T00:00:00.000Z" }
}`}
            states={[{ code: "200", tone: "ok", detail: "ends_at is the new end. previous_ends_at is the old end." }]}
          />

          <EndpointRef
            id="ref-stores"
            method="POST"
            path={`${PROGRAMS}/:type/:id/stores`}
            summary="Sets the stores of a program."
            body={[{ name: "location_ids", type: "integer[]", required: true, description: "The stores, or null." }]}
            states={[{ code: "200", tone: "ok", detail: "Scan saved the stores." }]}
          />

          <EndpointRef
            id="ref-duplicate"
            method="POST"
            path={`${PROGRAMS}/:type/:id/duplicate`}
            summary="Copies a promotion. Use type promo. No body."
            response={`{ "message": "success", "data": { "ok": true, "id": 13, "public_id": "018f6c3a-7b2e-7c4a-9d11-2a6b8c0e4f10" } }`}
            states={[{ code: "200", tone: "pending", detail: "The copy is a new draft. id is the new promotion." }]}
          />

          <EndpointRef
            id="ref-bulk"
            method="POST"
            path={`${PROGRAMS}/bulk`}
            summary="Pauses, resumes, ends, or sets stores for many programs."
            body={[
              { name: "action", type: "string", required: true, description: <>{c("pause")}, {c("resume")}, {c("end")}, or {c("stores")}.</> },
              { name: "items", type: "object[]", required: true, description: <>1 to 100. Each item has {c("type")} and {c("id")}.</> },
              { name: "location_ids", type: "integer[]", description: <>For {c("stores")}, or to limit the action to these stores.</> },
              { name: "note", type: "string", description: "500 characters or fewer." },
            ]}
            request={`{ "action": "pause", "items": [{ "type": "promo", "id": 12 }] }`}
            response={`{ "message": "success", "data": { "ok": true, "done": 1, "failed": [] } }`}
            states={[
              { code: "200", tone: "ok", detail: "ok is true when failed is empty. done is the count that changed." },
              { code: "200 partial", tone: "error", detail: "ok is false. failed lists the programs that did not change, with a message." },
            ]}
          />

          <h3 className="docs-ref-group" id="ref-customer">Customer calls</h3>
          <p>These calls use a customer session.</p>

          <EndpointRef
            id="ref-feed"
            method="GET"
            path="/api/customer/promotions/feed"
            summary="Lists the offers for the customer."
            query={[
              { name: "page", type: "integer", description: "The default is 1." },
              { name: "per_page", type: "integer", description: "The default is 20. Up to 100." },
              { name: "business_id", type: "integer", description: "Only this business." },
              { name: "gift_card_id", type: "integer", description: "Only offers for this gift card." },
              { name: "search", type: "string", description: "Text to find." },
            ]}
            response={FEED_RESPONSE}
            states={[
              { code: "200", tone: "ok", detail: "can_use is true when the customer is under the limit for each customer." },
              { code: "200 unavailable", tone: "pending", detail: "unavailable_reason is set when the offer is outside its dates, days, or hours." },
            ]}
          />

          <EndpointRef
            id="ref-saved"
            method="GET"
            path="/api/customer/promotions/saved"
            summary="Lists the promotions that this customer used."
            query={[
              { name: "active_only", type: "boolean", description: "Only active promotions." },
              { name: "page", type: "integer", description: "The default is 1." },
              { name: "per_page", type: "integer", description: "The default is 20. Up to 100." },
            ]}
            response={`{ "message": "success", "data": { "promotions": [], "pagination": { "current_page": 1, "last_page": 1, "per_page": 20, "total": 0 } } }`}
            states={[{ code: "200", tone: "ok", detail: "promotions is the list of used promotions." }]}
          />

          <EndpointRef
            id="ref-customer-read"
            method="GET"
            path="/api/customer/promotions/:id"
            summary="Reads one offer."
            pathParams={[{ name: "id", type: "integer", required: true, description: "The promotion id." }]}
            response={`{ "message": "success", "data": { "id": 12, "name": "Weekday lunch", "status": "ACTIVE", "can_use": true } }`}
            states={[
              { code: "200", tone: "ok", detail: "The offer." },
              { code: "404", tone: "error", detail: "No promotion with that id." },
            ]}
          />

          <EndpointRef
            id="ref-customer-validate"
            method="POST"
            path="/api/customer/promotions/validate-code"
            summary="Checks a code at checkout. Amounts are GHS."
            body={[
              { name: "promo_code", type: "string", required: true, description: <>The code. {c("code")} also works.</> },
              { name: "business_id", type: "integer", required: true, description: "The business." },
              { name: "purchase_amount", type: "number", description: "The amount before the discount, in GHS." },
              { name: "gift_card_id", type: "integer", description: "The gift card for the purchase." },
            ]}
            request={`{ "promo_code": "A1B2C3D4", "business_id": 4, "purchase_amount": 20 }`}
            response={CUSTOMER_VALIDATE_RESPONSE}
            states={[
              { code: "200 valid", tone: "ok", detail: "valid is true." },
              { code: "200 invalid", tone: "failed", detail: "Scan found the code, but it does not apply. message tells why." },
              { code: "404", tone: "error", detail: "The code is not valid or not available." },
              { code: "422", tone: "error", detail: "promo_code or business_id is missing." },
            ]}
          />

        </div>
      </DocsLayout>
    </>
  );
};

export default Promotions;
