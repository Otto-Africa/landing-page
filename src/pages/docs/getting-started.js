import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, ExampleSwitcher, Note } from "../../components/docs/Guide";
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

/**
 * Quickstart: get a key and make the first call.
 */
const GettingStarted = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide", label: "Make your first call" },
    { href: "#live", label: "Go live" },
    { href: "#next", label: "Next steps" },
    { href: "#reference", label: "Reference" },
  ];

  return (
    <>
      <SEO
        title="Quickstart - Scan Africa API Documentation"
        description="Make an API key and send your first request to the Scan API."
        keywords="Scan API getting started, create API key, first API call"
        url="https://ottoafrica.com/docs/getting-started"
      />
      <DocsLayout currentPage="/docs/getting-started" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Get started"
            title="Quickstart"
            lead="Sign in as your business user, make an API key, and send your first request. This takes about five minutes."
          />

          <Facts
            items={[
              { label: "You need", value: "The email or phone number and password of a Scan business user." },
              { label: "Host", value: c(HOST) },
              { label: "Test key", value: <>Starts with {c("sk_test_")}.</> },
              { label: "Live key", value: <>Starts with {c("sk_live_")}.</> },
            ]}
          />

          <Part id="guide" label="Guide" title="Make your first call">
            Use a test key until your integration works.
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

          <h2 id="live">Go live</h2>
          <ol>
            <li>Make a key with the environment {c("live")}.</li>
            <li>Put the live key in place of the test key. The host does not change.</li>
            <li>Set your production URL in <Link to="/docs/webhooks">Webhooks</Link>.</li>
            <li>Retry calls that fail as <Link to="/docs/error-handling">Error handling</Link> tells you.</li>
          </ol>

          <h2 id="next">Next steps</h2>
          <ul>
            <li><Link to="/docs/transfers">Send money</Link></li>
            <li><Link to="/docs/payments">Collect a payment</Link></li>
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
