import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import CodeBlock from "../../components/CodeBlock";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable, Note } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;

const PAYLOAD = `{
  "id": "evt_6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  "type": "collect.paid",
  "created_at": "2026-06-20T04:36:56.000Z",
  "data": {
    "collect_intent_public_id": "col_785d7ce0354b4f02ac3519a1",
    "status": "paid",
    "amount_minor": 100,
    "currency": "GHS"
  }
}`;

const CHECK_ROWS = [
  ["Auth", <>A call with your key returns {c("200")}. A call with a wrong key returns {c("401")}.</>],
  ["Collect", <>You can open a collect, pay it, and see {c("paid")}.</>],
  ["Send", <>A send goes from {c("PROCESSING")} to {c("SUCCEEDED")} or {c("FAILED")}, and your app shows both.</>],
  ["Webhooks", <>Your endpoint checks the signature and ignores an event {c("id")} that it received before.</>],
  ["Errors", <>Your app shows a message for {c("4xx")} errors and retries {c("429")} and {c("5xx")} errors.</>],
  ["Duplicates", <>A second submit with the same {c("Idempotency-Key")} does not send money two times.</>],
];

/**
 * Testing: check an integration before go-live.
 */
const Testing = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#keys", label: "Test and live keys" },
    { href: "#guide-collect", label: "Test a payment" },
    { href: "#guide-webhook", label: "Test webhooks" },
    { href: "#checklist", label: "Go-live checklist" },
  ];

  return (
    <>
      <SEO
        title="Testing - Scan Africa API Documentation"
        description="Test a Scan API integration before you go live: keys, payments, webhooks, and errors."
        keywords="API testing, test API keys, integration testing, Scan API testing"
        url="https://ottoafrica.com/docs/testing"
      />
      <DocsLayout currentPage="/docs/testing" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Get started"
            title="Testing"
            lead="Check each part of your integration with small amounts before your customers use it."
          />

          <Facts
            items={[
              { label: "Host", value: <>{c("https://api.ottoafrica.com")} for test and live keys.</> },
              { label: "Amounts", value: "Use GHS 1.00 (100 pesewas) while you test." },
              { label: "Accounts", value: "Send money only between accounts that you control." },
            ]}
          />

          <h2 id="keys">Test and live keys</h2>
          <Note tone="warning" title="A test key moves real money">
            <p>
              At this time, Scan does the same work for a {c("sk_test_")} key and a {c("sk_live_")} key. A test key does not use a separate ledger.
            </p>
            <p>
              Use small amounts. Ask <Link to="/docs/support">Scan support</Link> for a test account before you test large amounts.
            </p>
          </Note>
          <p>
            Use the key prefix to keep your own test and live settings apart. See <Link to="/docs/getting-started">Quickstart</Link> to make a key.
          </p>

          <Part id="guide-collect" label="Guide" title="Test a payment">
            Collect GHS 1.00 from yourself, and then read the result.
          </Part>
          <Steps>
            <Step title="Open a collect" call={{ method: "POST", path: "/api/merchant/collect", href: "/docs/payments#guide-collect" }}>
              <p>
                Follow <Link to="/docs/payments">Collect and payout</Link> with an amount of {c("100")}.
              </p>
            </Step>
            <Step title="Pay it from your own account">
              <p>Pay with your own MoMo number or Scan wallet.</p>
            </Step>
            <Step title="Check the status">
              <p>
                Read the collect until it is {c("paid")}. If you set a webhook, check that your endpoint received {c("collect.paid")}.
              </p>
            </Step>
          </Steps>

          <Part id="guide-webhook" label="Guide" title="Test webhooks">
            Let Scan reach your computer while you build.
          </Part>
          <Steps>
            <Step title="Expose your endpoint">
              <p>Use a tunnel, for example ngrok or Cloudflare Tunnel, to get a public HTTPS URL.</p>
            </Step>
            <Step title="Set the URL" call={{ method: "PUT", path: "/api/merchant/webhooks/primary", href: "/docs/webhooks#ref-primary" }}>
              <p>Send the tunnel URL as your main endpoint.</p>
            </Step>
            <Step title="Make an event">
              <p>Pay a collect as in the guide above. Scan sends {c("collect.paid")}.</p>
              <CodeBlock code={PAYLOAD} language="json" label="collect.paid body" />
            </Step>
            <Step title="Check your handler">
              <p>
                Check the signature and return {c("2xx")}. See <Link to="/docs/webhooks">Webhooks</Link>.
              </p>
            </Step>
          </Steps>

          <h2 id="checklist">Go-live checklist</h2>
          <SimpleTable head={["Area", "Check"]} rows={CHECK_ROWS} />
          <p>When all checks pass, make a live key and put it in place of the test key.</p>
        </div>
      </DocsLayout>
    </>
  );
};

export default Testing;
