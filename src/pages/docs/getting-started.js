import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, ExampleSwitcher, SimpleTable, Note } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;
const HOST = "https://api.ottoafrica.com";

const FIRST_CALL = [
  {
    label: "cURL",
    code: `curl "${HOST}/api/merchant/transactions?per_page=5" \\
  -H "Authorization: Bearer $SCAN_API_KEY"`,
  },
  {
    label: "JavaScript",
    code: `const res = await fetch("${HOST}/api/merchant/transactions?per_page=5", {
  headers: { Authorization: \`Bearer \${process.env.SCAN_API_KEY}\` },
});
const body = await res.json();
console.log(body.data, body.meta);`,
  },
  {
    label: "Python",
    code: `import os, requests

res = requests.get(
    "${HOST}/api/merchant/transactions",
    params={"per_page": 5},
    headers={"Authorization": f"Bearer {os.environ['SCAN_API_KEY']}"},
)
print(res.json())`,
  },
];

const CHANNEL_FIRST_CALL = [
  {
    label: "cURL",
    code: `curl "${HOST}/api/channel/merchants?limit=5" \\
  -H "Authorization: Bearer $SCAN_CHANNEL_KEY"`,
  },
  {
    label: "JavaScript",
    code: `const res = await fetch("${HOST}/api/channel/merchants?limit=5", {
  headers: { Authorization: \`Bearer \${process.env.SCAN_CHANNEL_KEY}\` },
});
const body = await res.json();
console.log(body.data, res.headers.get("X-Next-Cursor"));`,
  },
  {
    label: "Python",
    code: `import os, requests

res = requests.get(
    "${HOST}/api/channel/merchants",
    params={"limit": 5},
    headers={"Authorization": f"Bearer {os.environ['SCAN_CHANNEL_KEY']}"},
)
print(res.json(), res.headers.get("X-Next-Cursor"))`,
  },
];

/**
 * Quickstart: pick a path (business or channel partner), get a key, and make the first call.
 */
const GettingStarted = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#path", label: "Choose your path" },
    { href: "#guide", label: "First call as a business" },
    { href: "#guide-channel", label: "First call as a channel" },
    { href: "#live", label: "Go live" },
    { href: "#next", label: "Next steps" },
    { href: "#reference", label: "Reference" },
  ];

  return (
    <>
      <SEO
        title="Quickstart - Scan Africa API Documentation"
        description="Get a business or channel API key and send your first request to the Scan API."
        keywords="Scan API getting started, create API key, channel API key, first API call"
        url="https://ottoafrica.com/docs/getting-started"
      />
      <DocsLayout currentPage="/docs/getting-started" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Get started"
            title="Quickstart"
            lead="Choose how you connect to Scan, get a key, and send your first request. A business does this in about five minutes. A channel partner first gets a key from Scan."
          />

          <Facts
            items={[
              { label: "Host", value: c(HOST) },
              { label: "Business key", value: <>{c("sk_test_")} or {c("sk_live_")}. You make it.</> },
              { label: "Channel key", value: <>{c("ch_test_")} or {c("ch_live_")}. Scan issues it.</> },
            ]}
          />

          <h2 id="path">Choose your path</h2>
          <SimpleTable
            head={["You are", "Use", "Start"]}
            rows={[
              [
                "One business. Your server calls Scan for that business.",
                "Business key",
                <a href="#guide">First call as a business</a>,
              ],
              [
                "A platform that signs up and serves many businesses, for example a POS or marketplace.",
                "Channel key",
                <a href="#guide-channel">First call as a channel</a>,
              ],
            ]}
          />

          <Part id="guide" label="Guide" title="First call as a business">
            Use a test key until your integration works. You need the email or phone number and the password of a Scan business user.
          </Part>
          <Note tone="warning" title="A test key moves real money">
            <p>
              At this time, Scan does the same work for test and live keys. Use small amounts while you build. See <Link to="/docs/testing">Testing</Link>.
            </p>
          </Note>
          <Steps>
            <Step title="Sign in as your business user" call={{ method: "POST", path: "/api/auth/merchant/login", href: "/docs/authentication#ref-login" }}>
              <p>
                Send the email or phone number and the password. When Scan asks for a code, send it to{" "}
                <Link to="/docs/authentication#ref-otp">{c("POST /api/auth/merchant/otp/verify")}</Link>. Keep {c("accessToken")} from the response.
              </p>
            </Step>
            <Step title="Make a test key" call={{ method: "POST", path: "/api/merchant/api-keys", href: "#ref-create-key" }}>
              <p>Send {c("accessToken")} as the Bearer token. Set {c("environment")} to {c("test")}.</p>
              <p>
                The response has the full key in {c("plain_text_token")}. Copy it now.
              </p>
            </Step>
            <Step title="Keep the key on your server">
              <p>
                Put the key in an environment variable, for example {c("SCAN_API_KEY")}. Do not put it in an app, a web page, or a repository.
              </p>
            </Step>
            <Step title="Send a request" call={{ method: "GET", path: "/api/merchant/transactions", href: "/docs/transactions#ref-list" }}>
              <p>
                Send the key in the {c("Authorization")} header. This call reads the latest activity of your business.
              </p>
              <ExampleSwitcher examples={FIRST_CALL} language="bash" />
            </Step>
            <Step title="Read the response">
              <p>
                A {c("200")} response has {c("data")} and {c("meta")}. A {c("401")} response means that Scan did not accept the key.
              </p>
              <p>
                See <Link to="/docs/error-handling">Error handling</Link> for the other codes.
              </p>
            </Step>
          </Steps>

          <Part id="guide-channel" label="Guide" title="First call as a channel">
            A channel key acts for your platform, not for one business. It works only on the routes its scopes allow, and only from your server IP ranges.
          </Part>
          <Steps>
            <Step title="Ask Scan for a channel key">
              <p>Contact <Link to="/docs/support">Scan support</Link>. Send these items:</p>
              <ul>
                <li>The name of your platform.</li>
                <li>
                  The IP ranges of your servers, for example {c("203.0.113.10/32")}. You can send 1 to 32 ranges.
                </li>
                <li>
                  The scopes that you need, for example {c("merchants.create")} and {c("merchants.read")}. See the{" "}
                  <Link to="/docs/channel-api#matrix">route list</Link>.
                </li>
              </ul>
              <p>Scan gives you a {c("ch_test_")} key one time. Copy it.</p>
            </Step>
            <Step title="Keep the key on your server">
              <p>
                Put the key in an environment variable, for example {c("SCAN_CHANNEL_KEY")}. Scan refuses calls from IP addresses that are not
                in your ranges.
              </p>
            </Step>
            <Step title="Send a request" call={{ method: "GET", path: "/api/channel/merchants", href: "/docs/channel-api#ref-list" }}>
              <p>
                This call lists the businesses that your channel made. For a new channel, the list is empty.
              </p>
              <ExampleSwitcher examples={CHANNEL_FIRST_CALL} language="bash" />
            </Step>
            <Step title="Read the response">
              <p>
                A {c("200")} response has {c("data")}. A {c("403")} response with {c("IP_POLICY_DENIED")} means that the call came from an IP
                address outside your ranges. {c("SCOPE_MISSING")} means that the key does not have the scope.
              </p>
            </Step>
            <Step title="Add your first business" call={{ method: "POST", path: "/api/channel/merchants", href: "/docs/channel-api#guide-provision" }}>
              <p>
                Follow <Link to="/docs/channel-api#guide-provision">Provision a merchant</Link>. Then send {c("X-Business-Id")} on the
                merchant routes that channels can use.
              </p>
            </Step>
          </Steps>

          <h2 id="live">Go live</h2>
          <p>As a business:</p>
          <ol>
            <li>Make a key with the environment {c("live")}.</li>
            <li>Put the live key in place of the test key. The host does not change.</li>
            <li>Set your production URL in <Link to="/docs/webhooks">Webhooks</Link>.</li>
            <li>Retry calls that fail as <Link to="/docs/error-handling">Error handling</Link> tells you.</li>
          </ol>
          <p>As a channel:</p>
          <ol>
            <li>Ask Scan support for a {c("ch_live_")} key with the IP ranges of your production servers.</li>
            <li>Put the live key in place of the test key. The host does not change.</li>
            <li>To change IP ranges or scopes later, ask Scan support. Scan can issue a new key and remove the old one.</li>
          </ol>

          <h2 id="next">Next steps</h2>
          <ul>
            <li><Link to="/docs/transfers">Send money</Link></li>
            <li><Link to="/docs/payments">Collect a payment</Link></li>
            <li><Link to="/docs/channel-api">Build a channel integration</Link></li>
            <li><Link to="/docs/testing">Test with small amounts</Link></li>
          </ul>

          <Part id="reference" label="Reference" title="Calls">
            Send the {c("accessToken")} of a business sign-in to make a key.
          </Part>
          <EndpointRef
            id="ref-create-key"
            method="POST"
            path="/api/merchant/api-keys"
            summary="Makes an API key for the signed-in business user. The key gets the access of that user."
            body={[
              { name: "name", type: "string", required: true, description: "A name to find the key later. 1 to 255 characters." },
              { name: "environment", type: "string", description: <>{c("test")} (default) or {c("live")}.</> },
            ]}
            returns={[
              { name: "id", type: "integer", description: "The id of the key." },
              { name: "token_prefix", type: "string", description: <>{c("sk_test_")} or {c("sk_live_")}.</> },
              { name: "plain_text_token", type: "string", description: "The full key. Send it as the Bearer token." },
            ]}
            request={`{ "name": "Web shop", "environment": "test" }`}
            response={`{
  "status": 201,
  "message": "API key generated",
  "data": {
    "id": 42,
    "name": "Web shop",
    "environment": "test",
    "created_at": "2026-04-02T10:00:00.000Z",
    "token_prefix": "sk_test_",
    "plain_text_token": "sk_test_42|<secret>"
  }
}`}
            states={[
              { code: "201", tone: "ok", detail: "Scan made the key and sent a security notice to the account." },
              { code: "VALIDATION_ERROR", tone: "error", detail: "name is empty or too long, or environment is not test or live." },
            ]}
          />
          <EndpointRef
            method="GET"
            path="/api/merchant/api-keys"
            summary="Lists the API keys of the signed-in business user."
            states={[{ code: "200", tone: "ok", detail: "data is the list." }]}
          />
          <Note tone="warning">
            <p>Scan sends {c("plain_text_token")} in the create response only. Keep it safe.</p>
          </Note>
        </div>
      </DocsLayout>
    </>
  );
};

export default GettingStarted;
