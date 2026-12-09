import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, ExampleSwitcher, SimpleTable, Note } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;
const HOST = "https://api.ottoafrica.com";

const KEY_EXAMPLES = [
  {
    label: "cURL",
    code: `curl "${HOST}/api/merchant/transactions" \\
  -H "Authorization: Bearer $SCAN_API_KEY"`,
  },
  {
    label: "JavaScript",
    code: `await fetch("${HOST}/api/merchant/transactions", {
  headers: { Authorization: \`Bearer \${process.env.SCAN_API_KEY}\` },
});`,
  },
  {
    label: "Python",
    code: `requests.get(
    "${HOST}/api/merchant/transactions",
    headers={"Authorization": f"Bearer {os.environ['SCAN_API_KEY']}"},
)`,
  },
];

const PHONE = { name: "phone_number", type: "string", required: true, description: "The phone number. 6 characters or more." };
const COUNTRY = { name: "country_code", type: "string", description: <>For example {c("233")}.</> };

/**
 * Authentication: API keys and sign-in.
 */
const Authentication = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide-key", label: "Merchant server keys" },
    { href: "#guide-channel", label: "Channel partner keys", depth: 2 },
    { href: "#guide-business", label: "Sign in a business user" },
    { href: "#guide-customer", label: "Sign in a customer" },
    { href: "#errors", label: "Auth errors", depth: 2 },
    { href: "#reference", label: "Reference" },
    { href: "#ref-keys", label: "API keys", depth: 2 },
    { href: "#ref-business", label: "Business sign-in", depth: 2 },
    { href: "#ref-customer", label: "Customer sign-in", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Authentication - Scan Africa API Documentation"
        description="Authenticate with the Scan API: API keys for servers, and sign-in for business and customer apps."
        keywords="Scan API authentication, API keys, Bearer token, sign in"
        url="https://ottoafrica.com/docs/authentication"
      />
      <DocsLayout currentPage="/docs/authentication" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Identity"
            title="Authentication"
            lead="Send a Bearer token on every call. Merchant integrations use scoped server keys. Apps use sessions from sign-in. Channel partners use separate keys documented on the Channel API page."
            notFor={<>To pick a credential, see <Link to="/docs/identity">Identity</Link>.</>}
          />

          <Facts
            items={[
              { label: "Header", value: c("Authorization: Bearer <token>") },
              { label: "Merchant keys", value: <>{c("sk_test_")} / {c("sk_live_")} — full access of the user who created the key.</> },
              { label: "Channel keys", value: <>{c("ch_test_")} / {c("ch_live_")} — scoped routes only. See <Link to="/docs/channel-api">Channel API</Link>.</> },
              { label: "Sign-in limit", value: "8 sign-in calls each minute or fewer." },
            ]}
          />

          <Part id="guide-key" label="Guide" title="Merchant server keys">
            Use a merchant API key for calls your server makes on behalf of your business.
          </Part>
          <Steps>
            <Step title="Make a key" call={{ method: "POST", path: "/api/merchant/api-keys", href: "#ref-create-key" }}>
              <p>
                Copy {c("plain_text_token")} from the response. Scan does not show it again. You may include up to 32 egress CIDRs (for example{" "}
                {c("203.0.113.10/32")}) when creating the key.
              </p>
            </Step>
            <Step title="Send the key on each call">
              <ExampleSwitcher examples={KEY_EXAMPLES} language="bash" />
            </Step>
            <Step title="Tighten egress CIDRs" call={{ method: "PATCH", path: "/api/merchant/api-keys/:keyId/cidrs", href: "#ref-key-cidrs" }}>
              <p>
                Authorized business owners update {c("server_cidrs")} and optional {c("ip_policy_state")} ({c("observe")} or {c("enforced")}).
                Enforced keys deny requests from IPs outside the allowlist with {c("403 IP_POLICY_DENIED")}.
              </p>
            </Step>
            <Step title="Rotate after a leak">
              <p>Make a new key and put it on your server. There is no call to remove a key, so ask Scan support to remove the old key.</p>
            </Step>
          </Steps>
          <Note tone="warning">
            <p>
              Merchant keys inherit the creating user&apos;s access (no per-route scopes). A {c("sk_test_")} key can still move real money. See{" "}
              <Link to="/docs/testing">Testing</Link>.
            </p>
          </Note>

          <h3 id="guide-channel">Channel partner keys</h3>
          <p>
            Channels integrate through operator-issued {c("ch_test_")} or {c("ch_live_")} keys with explicit scopes, mandatory CIDR allowlists,
            and optional admin grants for existing businesses. Channel callers send {c("X-Business-Id")} on opted-in merchant routes. Lifecycle,
            provisioning, and the supported route matrix are on <Link to="/docs/channel-api">Channel API</Link>.
          </p>

          <Part id="guide-business" label="Guide" title="Sign in a business user">
            Use this in a business app. Do not store the password.
          </Part>
          <Steps>
            <Step title="Send the password" call={{ method: "POST", path: "/api/auth/merchant/login", href: "#ref-login" }}>
              <p>Send the email or the phone number, and the password.</p>
            </Step>
            <Step title="Send the code" optional call={{ method: "POST", path: "/api/auth/merchant/otp/verify", href: "#ref-otp" }}>
              <p>When Scan asks for a code, send the code from the SMS or email.</p>
            </Step>
            <Step title="Keep the session" call={{ method: "POST", path: "/api/auth/merchant/refresh", href: "#ref-refresh" }}>
              <p>Send the access token as the Bearer token. Refresh it before it expires.</p>
            </Step>
          </Steps>

          <Part id="guide-customer" label="Guide" title="Sign in a customer">
            A customer signs in with a phone number and a code. A new customer also gives a name.
          </Part>
          <Steps>
            <Step title="Send a code to the phone" call={{ method: "POST", path: "/api/auth/customer/flow/initiate", href: "#ref-initiate" }}>
              <p>Scan sends a code by SMS. Set {c("channel")} to {c("email")} to send it to the email on the account.</p>
            </Step>
            <Step title="Check the code" call={{ method: "POST", path: "/api/auth/customer/flow/verify", href: "#ref-verify" }}>
              <p>
                A known customer gets a session. A new customer gets a {c("registration_token")}.
              </p>
            </Step>
            <Step title="Finish sign-up" optional call={{ method: "POST", path: "/api/auth/customer/flow/complete", href: "#ref-complete" }}>
              <p>For a new customer, send the token and the name.</p>
            </Step>
          </Steps>

          <h3 id="errors">Auth errors</h3>
          <SimpleTable
            head={["Status", "Meaning", "What to do"]}
            rows={[
              [c("401"), "The token is missing, wrong, expired, revoked, or the wrong environment.", "Check the Bearer value and key prefix."],
              [c("403"), c("IP_POLICY_DENIED"), "Server key IP is outside the allowlist (channel keys always enforced)."],
              [c("403"), c("SCOPE_MISSING") + " / " + c("CHANNEL_ROUTE_DENIED"), "Channel key lacks scope or the route is not channel-enabled."],
              [c("403"), "Role or session", "Use a business user with permission for the action."],
              [c("429"), "Too many calls.", <>Wait, then retry. See <Link to="/docs/rate-limits">Rate limits</Link>.</>],
            ]}
          />

          <Part id="reference" label="Reference" title="Calls">
            Sign-in calls do not need a token.
          </Part>

          <h3 className="docs-ref-group" id="ref-keys">API keys</h3>
          <EndpointRef
            id="ref-create-key"
            method="POST"
            path="/api/merchant/api-keys"
            summary="Makes a key for the signed-in business user."
            body={[
              { name: "name", type: "string", required: true, description: "1 to 255 characters." },
              { name: "environment", type: "string", description: <>{c("test")} (default) or {c("live")}. It sets the prefix only.</> },
              {
                name: "server_cidrs",
                type: "string[]",
                description: <>Optional. Up to 32 CIDRs or hosts (for example {c("203.0.113.0/24")}).</>,
              },
            ]}
            request={`{
  "name": "Store till",
  "environment": "test",
  "server_cidrs": ["203.0.113.10/32"]
}`}
            response={`{
  "status": 201,
  "message": "API key generated",
  "data": {
    "id": 12,
    "name": "Store till",
    "environment": "test",
    "token_prefix": "sk_test_",
    "plain_text_token": "sk_test_12|<secret>"
  }
}`}
            states={[{ code: "201", tone: "ok", detail: "Scan made the key and sent a security notice." }]}
          />
          <EndpointRef
            id="ref-list-keys"
            method="GET"
            path="/api/merchant/api-keys"
            summary="Lists the keys of the signed-in business user."
            states={[{ code: "200", tone: "ok", detail: "data includes server_cidrs and ip_policy_state. Secrets are never returned." }]}
          />
          <EndpointRef
            id="ref-key-cidrs"
            method="PATCH"
            path="/api/merchant/api-keys/:keyId/cidrs"
            summary="Updates egress CIDRs for one merchant server key you own."
            body={[
              { name: "server_cidrs", type: "string[]", required: true, description: "1–32 validated CIDR strings." },
              { name: "ip_policy_state", type: "string", description: <>{c("observe")} or {c("enforced")}.</> },
              { name: "expected_updated_at", type: "string", description: "Optional ISO timestamp for optimistic concurrency." },
            ]}
            request={`{
  "server_cidrs": ["203.0.113.10/32", "203.0.113.11/32"],
  "ip_policy_state": "enforced"
}`}
            states={[
              { code: "200", tone: "ok", detail: "Policy saved." },
              { code: "400 INVALID_CIDR", tone: "error", detail: "Malformed or disallowed range." },
              { code: "404", tone: "error", detail: "Key not found or not owned by the caller." },
            ]}
          />
          <EndpointRef
            id="ref-client-token"
            method="POST"
            path="/api/auth/client-token"
            summary="Makes a short token for the loyalty SDK in a browser or phone. Call it from your server with your API key."
            body={[
              { name: "memberId", type: "string", required: true, description: "Your id for the member. 1 to 100 characters." },
              { name: "sessionId", type: "string", required: true, description: "Your id for the session. 1 to 120 characters." },
              { name: "ttlSeconds", type: "integer", description: "300 to 3600." },
              { name: "allowedOrigins", type: "string[]", description: "The web origins that can use the token." },
              { name: "scopes", type: "string[]", description: "The scopes for the token." },
            ]}
            request={`{
  "memberId": "member-1042",
  "sessionId": "web-7c9e6679",
  "ttlSeconds": 900,
  "allowedOrigins": ["https://shop.example.com"]
}`}
            states={[{ code: "200", tone: "ok", detail: "Give the token to the SDK." }]}
          />

          <h3 className="docs-ref-group" id="ref-business">Business sign-in</h3>
          <EndpointRef
            id="ref-login"
            method="POST"
            path="/api/auth/merchant/login"
            summary="Signs in a business user with a password."
            body={[
              { name: "email", type: "string", description: "Send the email or the phone number." },
              { name: "phone_number", type: "string", description: "6 characters or more." },
              COUNTRY,
              { name: "password", type: "string", required: true, description: "The password." },
              { name: "fcm_token", type: "string", description: "The push token of the device." },
            ]}
            request={`{ "email": "owner@example.com", "password": "<password>" }`}
            states={[
              { code: "200", tone: "ok", detail: "The response has the session, or asks for a code." },
              { code: "401", tone: "error", detail: "The email, phone, or password is wrong." },
              { code: "429", tone: "error", detail: "More than 8 tries in one minute." },
            ]}
          />
          <EndpointRef
            id="ref-otp"
            method="POST"
            path="/api/auth/merchant/otp/verify"
            summary="Checks the sign-in code."
            body={[
              { name: "email", type: "string", description: "Send the same email or phone as the sign-in." },
              { name: "phone_number", type: "string", description: "6 characters or more." },
              { name: "otp", type: "string", required: true, description: "The code. 4 characters or more." },
            ]}
            request={`{ "email": "owner@example.com", "otp": "123456" }`}
            states={[{ code: "200", tone: "ok", detail: "The response has the session." }]}
          />
          <EndpointRef
            id="ref-refresh"
            method="POST"
            path="/api/auth/merchant/refresh"
            summary="Gets a new access token."
            states={[{ code: "200", tone: "ok", detail: "Use the new access token." }, { code: "401", tone: "error", detail: "Sign in again." }]}
          />

          <h3 className="docs-ref-group" id="ref-customer">Customer sign-in</h3>
          <EndpointRef
            id="ref-initiate"
            method="POST"
            path="/api/auth/customer/flow/initiate"
            summary="Sends a sign-in code to the customer."
            body={[
              PHONE,
              COUNTRY,
              { name: "channel", type: "string", description: <>{c("phone")} (default) or {c("email")}.</> },
            ]}
            request={`{ "phone_number": "0241234567", "country_code": "233" }`}
            states={[{ code: "200", tone: "ok", detail: "Scan sent the code." }]}
          />
          <EndpointRef
            id="ref-verify"
            method="POST"
            path="/api/auth/customer/flow/verify"
            summary="Checks the code."
            body={[PHONE, COUNTRY, { name: "otp", type: "string", required: true, description: "The code. 4 characters or more." }]}
            request={`{ "phone_number": "0241234567", "country_code": "233", "otp": "123456" }`}
            states={[
              { code: "200 session", tone: "ok", detail: "A known customer. The response has the session." },
              { code: "200 new", tone: "pending", detail: "A new customer. Send registration_token to complete." },
            ]}
          />
          <EndpointRef
            id="ref-complete"
            method="POST"
            path="/api/auth/customer/flow/complete"
            summary="Finishes sign-up for a new customer."
            body={[
              { name: "registration_token", type: "string", required: true, description: "From the verify response." },
              { name: "first_name", type: "string", required: true, description: "The first name." },
              { name: "last_name", type: "string", required: true, description: "The last name." },
              { name: "email", type: "string", description: "The email." },
              { name: "referral_code", type: "string", description: "A referral code." },
            ]}
            request={`{
  "registration_token": "<token>",
  "first_name": "Ama",
  "last_name": "Mensah"
}`}
            states={[{ code: "200", tone: "ok", detail: "The response has the session." }]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default Authentication;
