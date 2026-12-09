import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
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
          <EndpointRef
            method="GET"
            path="/api/merchant/promotions"
            summary="Lists this business’s promotions."
            response={`{
  "message": "success",
  "data": [{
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
}]
}`}
            states={[
              { code: "200 DRAFT", tone: "pending", detail: "runtime_status is draft. The promo is not redeemable yet." },
              { code: "200 ACTIVE", tone: "ok", detail: "status is ACTIVE. runtime_status is active, or scheduled when start_date is still ahead." },
              { code: "200 PAUSED", tone: "pending", detail: "runtime_status is paused." },
              { code: "200 EXPIRED", tone: "failed", detail: "runtime_status is expired." },
              { code: "200 ARCHIVED", tone: "failed", detail: "runtime_status is archived." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/promotions"
            summary="Creates a promotion. discount_type is FIXED, AMOUNT, PERCENT, PERCENTAGE, FIXED_AMOUNT, or BUY_X_GET_Y. min_purchase_amount is GHS. Omit status to leave it DRAFT until the window has started."
            request={createPromo}
            response={`{
  "message": "created",
  "data": {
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
}
}`}
            states={[
              { code: "201 DRAFT", tone: "pending", detail: "The promo is saved and not live." },
              { code: "201 ACTIVE", tone: "ok", detail: "status was sent as ACTIVE, or the window is already open." },
              { code: "409", tone: "error", detail: "That promo code is already in use." },
              { code: "422 PROMOTION_SETUP_INVALID", tone: "error", detail: "The discount or schedule cannot be saved." },
              { code: "400", tone: "error", detail: "Business not found." },
            ]}
          />
          <EndpointRef
            method="GET"
            path="/api/merchant/promotions/:id"
            summary="Reads one promotion."
            response={`{ "message": "success", "data": {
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
} }`}
            states={[{ code: "200", tone: "ok", detail: "data.status is the stored status. data.runtime_status is how it behaves now." }, { code: "404", tone: "error", detail: "Promotion not found." }]}
          />
          <EndpointRef
            method="PUT"
            path="/api/merchant/promotions/:id"
            summary="Updates the rules. Send days_of_week, time_of_day, or min_purchase_amount as null to clear that rule."
            request={createPromo}
            response={`{ "message": "success", "data": {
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
} }`}
            states={[{ code: "200", tone: "ok", detail: "The saved promo is returned." }, { code: "404", tone: "error", detail: "Promotion not found." }]}
          />
          <EndpointRef
            method="DELETE"
            path="/api/merchant/promotions/:id"
            summary="Deletes an unused promotion."
            response={`{ "message": "success", "data": { "id": 12, "deleted": true } }`}
            states={[
              { code: "200", tone: "ok", detail: "The promo is deleted." },
              { code: "409", tone: "error", detail: "Customers have used this promo, so it can't be deleted. End and archive it instead." },
              { code: "404", tone: "error", detail: "Promotion not found." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/promotions/:id/archive"
            summary="Archives a promotion so it cannot be redeemed."
            response={`{ "message": "success", "data": { "id": 12, "status": "ARCHIVED" } }`}
            states={[{ code: "200 ARCHIVED", tone: "failed", detail: "status is ARCHIVED." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/promotions/:id/restore"
            summary="Restores an archived promotion to draft."
            response={`{ "message": "success", "data": { "id": 12, "status": "DRAFT" } }`}
            states={[{ code: "200 DRAFT", tone: "pending", detail: "status is DRAFT." }]}
          />
          <EndpointRef
            method="PUT"
            path="/api/merchant/promotions/:id/status"
            summary="Sets status to DRAFT, ACTIVE, PAUSED, EXPIRED, or ARCHIVED."
            request={`{ "status": "ACTIVE" }`}
            response={`{ "message": "success", "data": {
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
} }`}
            responseNote="The returned promo has the new status and a matching runtime_status."
            states={[
              { code: "200 ACTIVE", tone: "ok", detail: "runtime_status is active, or scheduled if the start date is in the future." },
              { code: "200 PAUSED", tone: "pending", detail: "runtime_status is paused." },
              { code: "409", tone: "error", detail: "Scan support paused this promotion. Contact support to switch it back on." },
              { code: "404", tone: "error", detail: "Promotion not found." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/promotions/validate-code"
            summary="Checks whether a code belongs to this business."
            request={`{ "code": "A1B2C3D4" }`}
            response={`{ "message": "success", "data": { "valid": true, "promotionId": 12, "status": "ACTIVE" } }`}
            states={[
              { code: "200 valid", tone: "ok", detail: "valid is true and status is the stored status." },
              { code: "200 invalid", tone: "failed", detail: "valid is false, promotionId is null, and status is null." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/promotions/generate-code"
            summary="Allocates a code. No body."
            response={`{ "message": "success", "data": { "code": "A1B2C3D4", "promo_code": "A1B2C3D4" } }`}
            states={[{ code: "200", tone: "ok", detail: "Use code on create." }, { code: "503", tone: "error", detail: "Could not allocate a code." }, { code: "400", tone: "error", detail: "No active business." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/promotions/resolve"
            summary="Resolves the discount for a checkout. amount_minor is pesewas."
            request={`{ "surface": "qr_collect", "amount_minor": 2000, "promo_code": "A1B2C3D4" }`}
            response={`{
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
}`}
            states={[
              { code: "200", tone: "ok", detail: "discount_minor is the recommended discount in pesewas. application_preview is null when nothing applies." },
              { code: "400", tone: "error", detail: "Business not found." },
            ]}
          />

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
          <EndpointRef
            method="GET"
            path="/api/merchant/programs"
            summary="Lists promos, loyalty, and gift cards for this business."
            response={`{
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
}`}
            states={[
              { code: "200 live", tone: "ok", detail: "programs[].status is live." },
              { code: "200 paused", tone: "pending", detail: "The program is paused." },
              { code: "200 ended", tone: "failed", detail: "The program has ended." },
            ]}
          />
          <EndpointRef
            method="GET"
            path="/api/merchant/programs/history"
            summary="History for the loyalty or promos tab."
            request={`{ "type": "promo" }`}
            requestNote="Query string. type is loyalty or promo."
            response={`{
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
}`}
            responseNote="A loyalty history row uses kind earned or redeemed, points as a point count, and discount_minor null."
            states={[{ code: "200 used", tone: "ok", detail: "A promo redemption. kind is used." }, { code: "200 earned", tone: "ok", detail: "Loyalty points earned." }, { code: "200 redeemed", tone: "ok", detail: "A loyalty reward was redeemed. reward is the reward name." }]}
          />
          <EndpointRef
            method="GET"
            path="/api/merchant/programs/:type/:id"
            summary="Reads one program. type is promo, loyalty, or gift_card. Detail includes sales and uses for each of the last six months."
            response={`{ "message": "success", "data": { "type": "promo", "id": 12, "status": "live" } }`}
            states={[{ code: "200", tone: "ok", detail: "The program detail." }, { code: "404 NOT_FOUND", tone: "error", detail: "Program not found." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/programs/:type/:id/pause"
            summary="Pauses a program. location_ids limits the pause to those stores. note is optional."
            request={`{ "note": "Out of stock" }`}
            response={`{ "message": "success", "data": { "ok": true } }`}
            states={[{ code: "200", tone: "pending", detail: "The program is paused." }, { code: "404 NOT_FOUND", tone: "error", detail: "Program not found." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/programs/:type/:id/resume"
            summary="Resumes a paused program."
            response={`{ "message": "success", "data": { "ok": true } }`}
            responseNote="A scheduled resume returns scheduled_for as an ISO time."
            states={[{ code: "200", tone: "ok", detail: "The program is running again." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/programs/:type/:id/end"
            summary="Ends a program."
            response={`{ "message": "success", "data": { "ok": true } }`}
            states={[{ code: "200", tone: "failed", detail: "The program has ended." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/programs/:type/:id/extend"
            summary="Moves the end date."
            request={`{ "ends_at": "2026-06-01T00:00:00.000Z" }`}
            response={`{
  "message": "success",
  "data": { "ok": true, "ends_at": "2026-06-01T00:00:00.000Z", "previous_ends_at": "2026-05-01T00:00:00.000Z" }
}`}
            states={[{ code: "200", tone: "ok", detail: "ends_at is the new end. previous_ends_at is the old one." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/programs/:type/:id/duplicate"
            summary="Duplicates a promo. type is promo."
            response={`{ "message": "success", "data": { "ok": true, "id": 13, "public_id": "018f6c3a-7b2e-7c4a-9d11-2a6b8c0e4f10" } }`}
            states={[{ code: "200", tone: "pending", detail: "The copy is a new draft. id is the new promo." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/programs/bulk"
            summary="Pauses, resumes, ends, or sets stores for many programs. action is pause, resume, end, or stores."
            request={`{ "action": "pause", "items": [{ "type": "promo", "id": 12 }] }`}
            response={`{ "message": "success", "data": { "ok": true, "done": 1, "failed": [] } }`}
            states={[
              { code: "200", tone: "ok", detail: "ok is true when failed is empty. done is how many succeeded." },
              { code: "200 partial", tone: "error", detail: "ok is false. failed lists the programs that did not change, with a message." },
            ]}
          />

          <h2 id="customers">Customer paths</h2>
          <EndpointRef
            method="GET"
            path="/api/customer/promotions/feed"
            summary="Offers for the customer. Query page, per_page, business_id, gift_card_id, and search."
            response={`{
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
}`}
            states={[
              { code: "200", tone: "ok", detail: "can_use is true when the customer is under the per-customer limit." },
              { code: "200 unavailable", tone: "pending", detail: "unavailable_reason is set when the promo is outside its dates, days, or hours." },
            ]}
          />
          <EndpointRef
            method="GET"
            path="/api/customer/promotions/saved"
            summary="Promos this customer has used. Query active_only, page, and per_page."
            response={`{ "message": "success", "data": { "promotions": [], "pagination": { "current_page": 1, "last_page": 1, "per_page": 20, "total": 0 } } }`}
            states={[{ code: "200", tone: "ok", detail: "promotions is the used list." }]}
          />
          <EndpointRef
            method="GET"
            path="/api/customer/promotions/:id"
            summary="Reads one offer."
            response={`{ "message": "success", "data": { "id": 12, "name": "Weekday lunch", "status": "ACTIVE", "can_use": true } }`}
            states={[{ code: "200", tone: "ok", detail: "The offer." }, { code: "404", tone: "error", detail: "Promotion not found." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/promotions/validate-code"
            summary="Checks a code at checkout. purchase_amount is GHS."
            request={`{ "promo_code": "A1B2C3D4", "business_id": 4, "purchase_amount": 20 }`}
            response={`{
  "message": "Promo code is valid",
  "data": { "valid": true, "original_amount": 20, "discount_amount": 2, "final_amount": 18, "promotion": { "id": 12, "status": "ACTIVE" } }
}`}
            states={[
              { code: "200 valid", tone: "ok", detail: "valid is true. Amounts are GHS." },
              { code: "200 invalid", tone: "failed", detail: "The code was found but does not apply. message explains why." },
              { code: "404", tone: "error", detail: "Promotion code is invalid or unavailable." },
              { code: "422", tone: "error", detail: "promo_code or business_id is missing." },
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default Promotions;
