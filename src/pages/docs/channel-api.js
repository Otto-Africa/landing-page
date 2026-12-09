import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, ExampleSwitcher, SimpleTable, Note } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;
const HOST = "https://api.ottoafrica.com";

/** RFC 5737 documentation-only addresses — not routable on the public internet. */
const DOC_CIDR = "203.0.113.10/32";
const DOC_CHANNEL_KEY = "ch_test_<key_id>|<secret>";
const DOC_BUSINESS_ID = "48291";

const PROVISION_EXAMPLES = [
  {
    label: "cURL",
    code: `curl -X POST "${HOST}/api/channel/merchants" \\
  -H "Authorization: Bearer ${DOC_CHANNEL_KEY}" \\
  -H "Idempotency-Key: prov-owner-2026-06-01-a" \\
  -H "Content-Type: application/json" \\
  -d '{
    "first_name": "Ama",
    "last_name": "Mensah",
    "phone_number": "0241234567",
    "country_code": "233",
    "business_name": "Kofi Foods Accra",
    "email": "owner@kofi-foods.example"
  }'`,
  },
  {
    label: "JavaScript",
    code: `const res = await fetch("${HOST}/api/channel/merchants", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.SCAN_CHANNEL_KEY}\`,
    "Idempotency-Key": "prov-owner-2026-06-01-a",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    first_name: "Ama",
    last_name: "Mensah",
    phone_number: "0241234567",
    country_code: "233",
    business_name: "Kofi Foods Accra",
    email: "owner@kofi-foods.example",
  }),
});
const body = await res.json();
console.log(body.data);`,
  },
];

const LIST_EXAMPLES = [
  {
    label: "cURL",
    code: `curl "${HOST}/api/channel/merchants?limit=25" \\
  -H "Authorization: Bearer ${DOC_CHANNEL_KEY}"`,
  },
  {
    label: "cURL (next page)",
    code: `curl "${HOST}/api/channel/merchants?limit=25&cursor=${DOC_BUSINESS_ID}" \\
  -H "Authorization: Bearer ${DOC_CHANNEL_KEY}"`,
  },
];

const LOCATIONS_EXAMPLES = [
  {
    label: "cURL",
    code: `curl "${HOST}/api/merchant/business-locations" \\
  -H "Authorization: Bearer ${DOC_CHANNEL_KEY}" \\
  -H "X-Business-Id: ${DOC_BUSINESS_ID}"`,
  },
];

const ROUTE_MATRIX_ROWS = [
  [c("POST"), c("/api/channel/merchants"), c("merchants.create"), c("Idempotency-Key"), "Provision a merchant you created."],
  [c("GET"), c("/api/channel/merchants"), c("merchants.read"), "—", "List businesses your channel provisioned."],
  [c("GET"), c("/api/channel/merchants/:businessId"), c("merchants.read"), "—", "Read one provisioned business."],
  [c("PATCH"), c("/api/channel/merchants/:businessId"), c("merchants.update"), "—", "Change business_name only."],
  [c("POST"), c("/api/channel/merchants/:businessId/suspend"), c("merchants.suspend"), "—", "Suspend a provisioned business."],
  [
    c("GET"),
    c("/api/merchant/business-locations"),
    c("merchant.locations.read"),
    c("X-Business-Id"),
    "Read locations for a business you created or one covered by an active grant.",
  ],
];

/**
 * Channel API: partner server keys, lifecycle, and opted-in merchant routes.
 */
const ChannelApi = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide-provision", label: "Provision a merchant" },
    { href: "#guide-owner", label: "Owner verification", depth: 2 },
    { href: "#guide-operate", label: "List, read, and locations" },
    { href: "#grants", label: "Grants vs lifecycle", depth: 2 },
    { href: "#matrix", label: "Route matrix" },
    { href: "#errors", label: "Errors" },
    { href: "#reference", label: "Reference" },
    { href: "#ref-lifecycle", label: "Lifecycle", depth: 2 },
    { href: "#ref-locations", label: "Locations", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Channel API - Scan Africa Documentation"
        description="Integrate as a channel partner: scoped server keys, merchant provisioning, and opted-in merchant routes with X-Business-Id."
        keywords="Scan channel API, ch_test, merchant provisioning, X-Business-Id, channel grants"
        url="https://ottoafrica.com/docs/channel-api"
      />
      <DocsLayout currentPage="/docs/channel-api" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Identity"
            title="Channel API"
            lead="A channel is a partner system identity. It uses scoped server keys to provision merchants and call a small, explicit route matrix on their behalf."
            notFor={
              <>
                Merchant-owned integrations use {c("sk_test_")}/{c("sk_live_")} keys. See{" "}
                <Link to="/docs/authentication">Authentication</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Key prefix", value: <>{c("ch_test_")} or {c("ch_live_")} (issued by Scan operators).</> },
              { label: "IP policy", value: <>Every channel key has enforced egress CIDRs (for example {c(DOC_CIDR)} in examples).</> },
              { label: "Business context", value: <>Send {c("X-Business-Id")} on opted-in {c("/api/merchant/...")} routes.</> },
              { label: "Host", value: c(HOST) },
            ]}
          />

          <Part id="guide-provision" label="Guide" title="Provision a merchant">
            Create a pending merchant and business in one call. Scan returns numeric {c("business_id")} and stable{" "}
            {c("business_public_id")}.
          </Part>
          <Steps>
            <Step title="Send a unique Idempotency-Key" call={{ method: "POST", path: "/api/channel/merchants", href: "#ref-create" }}>
              <p>
                Use 1–128 printable ASCII characters with no spaces. The same key and body replay the original response, even after key rotation.
                A different body with the same key returns {c("409")} with {c("IDEMPOTENCY_CONFLICT")}.
              </p>
            </Step>
            <Step title="Call from approved egress">
              <p>
                Requests must originate from a CIDR on the key. Channel keys always use enforced IP policy (no observe mode).
              </p>
            </Step>
            <Step title="Save the business id">
              <ExampleSwitcher examples={PROVISION_EXAMPLES} language="bash" />
            </Step>
          </Steps>

          <h3 id="guide-owner">Owner verification</h3>
          <p>
            Provisioning does not verify the owner or activate the business. The merchant user owns the account through the normal sign-in,
            OTP, and KYB flows in the Scan Business app. Your integration should hand off to those flows; see{" "}
            <Link to="/docs/authentication#guide-business">business sign-in</Link>.
          </p>

          <Part id="guide-operate" label="Guide" title="List merchants and read locations">
            Lifecycle routes only cover businesses your channel created. Grants unlock specific merchant routes for other businesses.
          </Part>
          <Steps>
            <Step title="List provisioned merchants" call={{ method: "GET", path: "/api/channel/merchants", href: "#ref-list" }}>
              <ExampleSwitcher examples={LIST_EXAMPLES} language="bash" />
              <p>
                Default page size is 25 (maximum 100). When more results exist, Scan sets response header {c("X-Next-Cursor")}; pass it as query{" "}
                {c("cursor")} on the next call.
              </p>
            </Step>
            <Step title="Read locations for a business" call={{ method: "GET", path: "/api/merchant/business-locations", href: "#ref-locations" }}>
              <p>
                Send {c("X-Business-Id")} with the numeric id from provisioning (or a granted business). The key needs{" "}
                {c("merchant.locations.read")} and either creation provenance or an active grant that includes the same scope.
              </p>
              <ExampleSwitcher examples={LOCATIONS_EXAMPLES} language="bash" />
            </Step>
          </Steps>

          <h3 id="grants">Grants vs lifecycle</h3>
          <SimpleTable
            head={["Access path", "Lifecycle list/update/suspend", "Opted-in merchant routes"]}
            rows={[
              [
                "Business your channel provisioned",
                "Yes",
                "Yes, when the key scope and grant rules match the route.",
              ],
              [
                "Existing business with an admin-approved grant",
                "No — grants never add lifecycle control",
                "Yes, only for scopes listed on the active grant",
              ],
            ]}
          />
          <Note>
            <p>
              Channel keys cannot mint SDK client tokens ({c("POST /api/auth/client-token")} returns {c("403 CHANNEL_ROUTE_DENIED")}). Other
              merchant routes remain unavailable unless explicitly opted in.
            </p>
          </Note>

          <Part id="matrix" label="Reference" title="Supported routes">
            Only these channel-facing routes are registered today.
          </Part>
          <SimpleTable head={["Method", "Path", "Key scope", "Extra headers", "Purpose"]} rows={ROUTE_MATRIX_ROWS} />

          <h3 id="errors">Errors</h3>
          <SimpleTable
            head={["Status", "Code (when present)", "Typical cause"]}
            rows={[
              [c("400"), c("BUSINESS_ID_REQUIRED"), <>Missing {c("X-Business-Id")} on an opted-in merchant route.</>],
              [c("400"), c("BUSINESS_ID_INVALID"), "Malformed or duplicate business header."],
              [c("400"), c("BUSINESS_ID_CONFLICT"), <>Conflicting {c("X-Business-Id")} on a lifecycle route with :businessId.</>],
              [c("400"), c("IDEMPOTENCY_KEY_REQUIRED"), "Missing or invalid Idempotency-Key on provision."],
              [c("401"), "—", "Missing, unknown, revoked, expired, or wrong-environment Bearer token."],
              [c("403"), c("IP_POLICY_DENIED"), "Request IP is not in the key allowlist."],
              [c("403"), c("SCOPE_MISSING"), "Key does not include the route scope."],
              [c("403"), c("CHANNEL_ROUTE_DENIED"), "Route requires a channel key or rejects channel callers."],
              [c("404"), "—", "Business not found or not accessible (same response for both)."],
              [c("409"), c("IDEMPOTENCY_CONFLICT"), "Idempotency-Key reused with a different body."],
              [c("409"), c("IDENTITY_UNAVAILABLE"), "Merchant contact already registered."],
              [c("429"), "—", <>Rate limit exceeded. See <Link to="/docs/rate-limits">Rate limits</Link>.</>],
            ]}
          />

          <Part id="reference" label="Reference" title="Calls">
            Path parameter {c(":businessId")} is the same numeric id as {c("business_id")} in provision responses and as {c("X-Business-Id")}.
          </Part>

          <h3 className="docs-ref-group" id="ref-lifecycle">Lifecycle</h3>
          <EndpointRef
            id="ref-create"
            method="POST"
            path="/api/channel/merchants"
            summary="Provisions a pending merchant and business owned by that merchant."
            headers={[
              { name: "Idempotency-Key", required: true, description: "1–128 printable ASCII, no whitespace." },
            ]}
            body={[
              { name: "first_name", type: "string", required: true },
              { name: "last_name", type: "string", required: true },
              { name: "phone_number", type: "string", required: true, description: "6 characters or more." },
              { name: "country_code", type: "string", description: "Optional. For example 233." },
              { name: "business_name", type: "string", required: true, description: "3–255 characters." },
              { name: "email", type: "string", description: "Optional valid email." },
            ]}
            request={`{
  "first_name": "Ama",
  "last_name": "Mensah",
  "phone_number": "0241234567",
  "country_code": "233",
  "business_name": "Kofi Foods Accra",
  "email": "owner@kofi-foods.example"
}`}
            response={`{
  "status": 201,
  "message": "Merchant provisioned",
  "data": {
    "business_id": ${DOC_BUSINESS_ID},
    "business_public_id": "biz_9f3c2a1b8e7d",
    "status": "pending"
  }
}`}
            states={[
              { code: "201", tone: "ok", detail: "New merchant and business created." },
              { code: "201 replay", tone: "ok", detail: "Same Idempotency-Key and body as an earlier success." },
              { code: "409 IDEMPOTENCY_CONFLICT", tone: "error", detail: "Same key, different body." },
              { code: "409 IDENTITY_UNAVAILABLE", tone: "error", detail: "Contact already registered." },
            ]}
          />
          <EndpointRef
            id="ref-list"
            method="GET"
            path="/api/channel/merchants"
            summary="Lists businesses created by your channel."
            query={[
              { name: "limit", type: "integer", description: "1–100. Default 25." },
              { name: "cursor", type: "integer", description: "business_id cursor from X-Next-Cursor." },
            ]}
            response={`{
  "status": 200,
  "data": {
    "merchants": [
      {
        "business_id": ${DOC_BUSINESS_ID},
        "business_public_id": "biz_9f3c2a1b8e7d",
        "business_name": "Kofi Foods Accra",
        "status": "pending",
        "created_at": "2026-06-01T10:15:30.000Z"
      }
    ],
    "next_cursor": null
  }
}`}
            states={[{ code: "200", tone: "ok", detail: "X-Next-Cursor header set when another page exists." }]}
          />
          <EndpointRef
            method="GET"
            path="/api/channel/merchants/:businessId"
            summary="Reads one channel-created business."
            response={`{
  "status": 200,
  "data": {
    "business_id": ${DOC_BUSINESS_ID},
    "business_public_id": "biz_9f3c2a1b8e7d",
    "business_name": "Kofi Foods Accra",
    "status": "pending",
    "created_at": "2026-06-01T10:15:30.000Z",
    "verification_status": "pending",
    "updated_at": "2026-06-01T10:15:30.000Z",
    "suspend_reason": null,
    "owner": {
      "user_id": 120044,
      "first_name": "Ama",
      "last_name": "Mensah",
      "phone_number": "+233241234567",
      "email": "owner@kofi-foods.example"
    }
  }
}`}
            states={[{ code: "404", tone: "error", detail: "Not provisioned by your channel." }]}
          />
          <EndpointRef
            method="PATCH"
            path="/api/channel/merchants/:businessId"
            summary="Updates business_name for a channel-created business."
            body={[{ name: "business_name", type: "string", required: true, description: "3–255 characters. No other fields." }]}
            request={`{ "business_name": "Kofi Foods — Osu" }`}
            response={`{
  "status": 200,
  "message": "Business updated",
  "data": {
    "business_id": ${DOC_BUSINESS_ID},
    "business_public_id": "biz_9f3c2a1b8e7d",
    "business_name": "Kofi Foods — Osu",
    "status": "pending",
    "created_at": "2026-06-01T10:15:30.000Z"
  }
}`}
            states={[{ code: "400", tone: "error", detail: "Unknown fields or invalid business_name." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/channel/merchants/:businessId/suspend"
            summary="Suspends a channel-created business."
            body={[{ name: "reason", type: "string", required: true, description: "3–500 characters." }]}
            request={`{ "reason": "Fraud review opened by partner risk desk" }`}
            response={`{
  "status": 200,
  "message": "Business suspension recorded",
  "data": {
    "business_id": ${DOC_BUSINESS_ID},
    "business_public_id": "biz_9f3c2a1b8e7d",
    "business_name": "Kofi Foods Accra",
    "status": "suspended",
    "created_at": "2026-06-01T10:15:30.000Z"
  }
}`}
            states={[{ code: "200", tone: "ok", detail: "Repeat calls return the suspended state." }]}
          />

          <h3 className="docs-ref-group" id="ref-locations">Locations (merchant route)</h3>
          <EndpointRef
            id="ref-locations"
            method="GET"
            path="/api/merchant/business-locations"
            summary="Lists locations for the business in X-Business-Id."
            headers={[{ name: "X-Business-Id", required: true, description: "Positive integer business id." }]}
            response={`{
  "status": 200,
  "data": [
    {
      "id": 901,
      "business_id": ${DOC_BUSINESS_ID},
      "name": "Osu branch",
      "address": "14 Oxford St, Accra",
      "city": "Accra",
      "region": "Greater Accra",
      "country": "GH",
      "latitude_microdegrees": 5765432,
      "longitude_microdegrees": -123456,
      "is_main_branch": true,
      "is_active": true
    }
  ]
}`}
            states={[
              { code: "403 SCOPE_MISSING", tone: "error", detail: "Key lacks merchant.locations.read." },
              { code: "404", tone: "error", detail: "Business missing or not eligible for your channel." },
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default ChannelApi;