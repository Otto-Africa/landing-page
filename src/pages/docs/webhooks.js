import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import CodeBlock from "../../components/CodeBlock";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable, Note } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;
const WH = "/api/merchant/webhooks";

const PAYLOAD = `{
  "id": "evt_6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  "type": "collect.paid",
  "created_at": "2026-06-20T04:36:56.000Z",
  "data": {
    "collect_intent_public_id": "col_785d7ce0354b4f02ac3519a1",
    "status": "paid",
    "amount_minor": 1200,
    "currency": "GHS",
    "invoice_number": "INV-02ac3519a1"
  }
}`;

const VERIFY = `const crypto = require("crypto");

// rawBody is the request body as Scan sent it, before JSON.parse.
function verifyScanSignature(rawBody, signatureHeader, secret) {
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const provided = String(signatureHeader || "").replace(/^sha256=/, "");
  if (provided.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
}`;

const HEADERS = `Content-Type: application/json
User-Agent: Scan-Webhooks/1.0
X-Scan-Event: collect.paid
X-Scan-Signature: sha256=<hex HMAC of the body>`;

const EVENT_ROWS = [
  [c("collect.paid"), "A collect is paid by bank transfer, MoMo, or Scan wallet.", "Yes"],
  [c("collect.created"), "A collect is created.", "Not at this time"],
  [c("payment.completed"), "A payment is complete.", "Not at this time"],
];

const DELIVERY_ROWS = [
  [c("pending"), "Scan queued the delivery."],
  [c("processing"), "Scan is sending the delivery."],
  [c("retrying"), "An attempt failed. Scan tries again after 5 minutes."],
  [c("success"), <>Your endpoint returned {c("2xx")}.</>],
  [c("failed"), <>Three attempts failed or did not return {c("2xx")}.</>],
  [c("unconfigured"), "The business has no endpoint. Scan recorded the event only."],
];

/**
 * Webhooks: signed POSTs from Scan to the endpoint of a business.
 */
const Webhooks = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide", label: "Receive payment events" },
    { href: "#events", label: "Events", depth: 2 },
    { href: "#delivery", label: "Delivery and retries", depth: 2 },
    { href: "#reference", label: "Reference" },
    { href: "#ref-event", label: "The event", depth: 2 },
    { href: "#ref-config", label: "Endpoint calls", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Webhooks - Scan Africa Documentation"
        description="Receive signed collect.paid events from Scan. Set the endpoint, check the signature, and handle retries."
        keywords="Scan webhooks, collect.paid, webhook signature, payment webhooks"
        url="https://ottoafrica.com/docs/webhooks"
      />
      <DocsLayout currentPage="/docs/webhooks" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Payments"
            title="Webhooks"
            lead="Scan sends a signed POST to your HTTPS endpoint when a collect is paid. Use it to update your records without polling."
            notFor={<>For history, use <Link to="/docs/transactions">Transactions</Link>. If you must not miss a payment, also read the collect.</>}
          />

          <Facts
            items={[
              { label: "Event", value: c("collect.paid") },
              { label: "Signature", value: <>HMAC-SHA256 of the raw body in {c("X-Scan-Signature")}.</> },
              { label: "Timeout", value: <>Return {c("2xx")} in 15 seconds or less.</> },
              { label: "Attempts", value: "3 for each event, 5 minutes apart." },
            ]}
          />

          <Part id="guide" label="Guide" title="Receive payment events">
            Set an endpoint, keep the secret, and check each POST.
          </Part>
          <Steps>
            <Step title="Set your endpoint" call={{ method: "PUT", path: `${WH}/primary`, href: "#ref-primary" }}>
              <p>
                Send an HTTPS URL. You can also set it in the Scan Business app. Open Settings, then Tax and integrations, then Webhook URL.
              </p>
              <p>With no {c("events")}, Scan sends every event.</p>
            </Step>
            <Step title="Keep the secret">
              <p>Keep the signing secret on your server. Do not put it in an app or a web page.</p>
            </Step>
            <Step title="Check the signature">
              <p>
                Make an HMAC-SHA256 of the raw body with the secret. Compare it with {c("X-Scan-Signature")}. Refuse the POST when they are different.
              </p>
              <CodeBlock code={VERIFY} language="javascript" label="Node.js" />
            </Step>
            <Step title="Return 2xx and do the work">
              <p>
                Return {c("2xx")} quickly. Use {c("id")} to ignore an event that you received before.
              </p>
            </Step>
          </Steps>

          <h3 id="events">Events</h3>
          <SimpleTable head={["Event", "When", "Sent now"]} rows={EVENT_ROWS} />
          <Note>
            <p>You can subscribe to all three events. Scan sends only {c("collect.paid")} at this time.</p>
          </Note>

          <h3 id="delivery">Delivery and retries</h3>
          <p>
            Scan puts each event in a queue. A worker sends it. When an attempt fails, Scan tries again after 5 minutes. After three failed attempts, the delivery is {c("failed")}.
          </p>
          <SimpleTable head={["Delivery status", "Meaning"]} rows={DELIVERY_ROWS} />

          <Part id="reference" label="Reference" title="Event and calls">
            The event is a POST from Scan to you. The calls set your endpoint and need a business session.
          </Part>

          <h3 className="docs-ref-group" id="ref-event">The event</h3>
          <CodeBlock code={HEADERS} language="http" label="Headers" />
          <CodeBlock code={PAYLOAD} language="json" label="collect.paid body" />
          <SimpleTable
            head={["Field", "Meaning"]}
            rows={[
              [c("id"), <>The event id. It starts with {c("evt_")}. Use it to find duplicates.</>],
              [c("type"), <>The event name. It is the same as {c("X-Scan-Event")}.</>],
              [c("data.collect_intent_public_id"), "The id of the collect that is paid."],
              [c("data.amount_minor"), "The amount in pesewas."],
              [c("data.invoice_number"), "The invoice number, only when the collect has an invoice."],
            ]}
          />

          <h3 className="docs-ref-group" id="ref-config">Endpoint calls</h3>
          <EndpointRef
            id="ref-primary"
            method="PUT"
            path={`${WH}/primary`}
            summary="Sets or changes the main endpoint of the business."
            body={[
              { name: "url", type: "string", description: "An HTTPS URL. 500 characters or fewer." },
              { name: "events", type: "string[]", description: "The events to send. With none, Scan sends every event." },
              { name: "is_active", type: "boolean", description: "False stops the deliveries." },
            ]}
            request={`{
  "url": "https://your-app.com/webhooks/scan",
  "events": ["collect.paid"],
  "is_active": true
}`}
            states={[
              { code: "200", tone: "ok", detail: "Scan saved the endpoint." },
              { code: "INVALID_URL", tone: "error", detail: "The URL is not HTTPS, or it points to a private address." },
            ]}
          />
          <EndpointRef
            method="GET"
            path={`${WH}/primary`}
            summary="Reads the main endpoint of the business."
            states={[{ code: "200", tone: "ok", detail: "The response has the URL, the events, and is_active." }]}
          />
          <EndpointRef
            method="GET"
            path={WH}
            summary="Lists every endpoint of the business."
            states={[{ code: "200", tone: "ok", detail: "The response has the list." }]}
          />
          <EndpointRef
            method="POST"
            path={WH}
            summary="Adds one more endpoint."
            body={[
              { name: "url", type: "string", required: true, description: "An HTTPS URL. 500 characters or fewer." },
              { name: "events", type: "string[]", required: true, description: "One or more events." },
              { name: "secret", type: "string", description: "Your signing secret. 8 characters or more." },
            ]}
            request={`{
  "url": "https://your-app.com/webhooks/scan-2",
  "events": ["collect.paid"]
}`}
            states={[{ code: "200", tone: "ok", detail: "Scan added the endpoint." }]}
          />
          <EndpointRef
            method="DELETE"
            path={`${WH}/:id`}
            summary="Removes an endpoint."
            pathParams={[{ name: "id", type: "string", required: true, description: "The id of the endpoint." }]}
            states={[{ code: "200", tone: "ok", detail: "Scan removed the endpoint." }]}
          />
          <Note tone="warning">
            <p>
              In production, the URL must use HTTPS and a public address. Test environments also accept {c("http://localhost")}.
            </p>
          </Note>
        </div>
      </DocsLayout>
    </>
  );
};

export default Webhooks;
