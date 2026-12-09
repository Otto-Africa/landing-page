import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;

const KIND_ROWS = [
  [c("customer"), c("send_scan"), <>Send with {c("SEND_SCAN")}. Use {c("destination")} as the recipient.</>],
  [<>{c("merchant_qr")} or {c("merchant_tag")}</>, c("pay_merchant"), <>Pay with {c("PAY_MERCHANT")}.</>],
  [c("collect_intent"), c("pay_collect"), "Pay the collect that the business opened."],
];

const RESOLVE_ERRORS = [
  { code: "QR_MALFORMED", tone: "error", detail: "Scan cannot read the code." },
  { code: "QR_WRONG_ENVIRONMENT", tone: "error", detail: "The code is from a different Scan app." },
  { code: "QR_UNAVAILABLE", tone: "error", detail: "The code is not active." },
  { code: "QR_SELF", tone: "error", detail: "The code belongs to the caller." },
  { code: "QR_CONFLICT", tone: "error", detail: "The code has two different payment references." },
];

/**
 * QR codes: the business till code, the personal code, and pay without the app.
 */
const QRCodes = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide-scan", label: "Pay from a scanned code" },
    { href: "#guide-web", label: "Pay a person without the app" },
    { href: "#kinds", label: "Code kinds", depth: 2 },
    { href: "#reference", label: "Reference" },
    { href: "#ref-customer", label: "Customer code", depth: 2 },
    { href: "#ref-merchant", label: "Business code", depth: 2 },
    { href: "#ref-public", label: "Public pay", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="QR Codes API - Scan Africa Documentation"
        description="Read a Scan QR code, resolve a scanned code, and accept a payment on a personal code without the app."
        keywords="QR code API, payment QR codes, static QR, Scan QR codes"
        url="https://ottoafrica.com/docs/qr-codes"
      />
      <DocsLayout currentPage="/docs/qr-codes" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Payments"
            title="QR codes"
            lead="A QR code identifies who gets the money. The payment is always a money-flow transaction or a collect."
            notFor={<>To ask for a payment by link without a scan, use a collect in <Link to="/docs/payments">Collect and payout</Link>.</>}
          />

          <Facts
            items={[
              { label: "Personal code", value: <>Each customer has one. It is a link {c("/u/:ref")}.</> },
              { label: "Business code", value: <>Each business has a static till code. It is a link {c("/pay/:key")}.</> },
              { label: "Resolve", value: "A resolve never moves money." },
            ]}
          />

          <Part id="guide-scan" label="Guide" title="Pay from a scanned code">
            The payer scans a code in your app. Scan tells you what the code is.
          </Part>
          <Steps>
            <Step title="Resolve the code" call={{ method: "POST", path: "/api/customer/qr/resolve", href: "#ref-resolve" }}>
              <p>Send the text of the code. Read {c("kind")} and {c("action")}.</p>
            </Step>
            <Step title="Show who gets the money">
              <p>Show {c("display.name")} and the avatar. Ask the payer for the amount when the code has no amount.</p>
            </Step>
            <Step title="Pay with money flow" call={{ method: "POST", path: "/api/money-flow/v1/quotes", href: "/docs/transfers#ref-quote" }}>
              <p>
                Use the intent for the action. See <a href="#kinds">Code kinds</a> and <Link to="/docs/transfers">Transfers</Link>.
              </p>
            </Step>
          </Steps>

          <Part id="guide-web" label="Guide" title="Pay a person without the app">
            A person without Scan opens a personal code in a browser and pays with MoMo or a card.
          </Part>
          <Steps>
            <Step title="Read the code" call={{ method: "GET", path: "/api/public/customer-qr/:ref", href: "#ref-public" }}>
              <p>Show who gets the money.</p>
            </Step>
            <Step title="Open a collect" call={{ method: "POST", path: "/api/public/customer-qr/:ref/collect", href: "#ref-public-collect" }}>
              <p>Send the amount and an optional note. Scan opens a collect.</p>
            </Step>
            <Step title="Pay the collect">
              <p>
                Use the card or MoMo calls in <Link to="/docs/payments#ref-public">Collect and payout</Link>.
              </p>
            </Step>
          </Steps>

          <h3 id="kinds">Code kinds</h3>
          <SimpleTable head={["kind", "action", "What to do"]} rows={KIND_ROWS} />

          <Part id="reference" label="Reference" title="Calls">
            Customer calls need a customer session. Business calls need a business session. Public calls need no sign-in.
          </Part>

          <h3 className="docs-ref-group" id="ref-customer">Customer code</h3>
          <EndpointRef
            method="GET"
            path="/api/customer/qr/me"
            summary="Reads the personal code of the caller. Scan makes the code on the first read."
            returns={[
              { name: "qr_ref", type: "string", description: "The reference of the code." },
              { name: "payload", type: "string", description: "The text to show as a QR code." },
              { name: "tag", type: "string", description: "The Scan tag of the caller." },
            ]}
            response={`{
  "message": "success",
  "data": {
    "qr_ref": "AB12CD34EF56GH78",
    "payload": "https://ottoafrica.com/u/AB12CD34EF56GH78",
    "tag": "kofi"
  }
}`}
            states={[{ code: "200", tone: "ok", detail: "Show payload as a QR code." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/qr/me/reset"
            summary="Makes a new personal code. The old code stops at once. 5 calls each minute or fewer."
            response={`{
  "message": "success",
  "data": {
    "qr_ref": "ZX98YW76VU54TS32",
    "payload": "https://ottoafrica.com/u/ZX98YW76VU54TS32",
    "tag": "kofi"
  }
}`}
            states={[{ code: "200", tone: "ok", detail: "The response has the new code." }]}
          />
          <EndpointRef
            id="ref-resolve"
            method="POST"
            path="/api/customer/qr/resolve"
            summary="Tells you what a scanned code is. 60 calls each minute or fewer."
            body={[{ name: "payload", type: "string", required: true, description: "The text of the scanned code. 1 to 512 characters." }]}
            returns={[
              { name: "kind", type: "string", description: <>See <a href="#kinds">Code kinds</a>.</> },
              { name: "action", type: "string", description: "What the payer can do." },
              { name: "display", type: "object", description: <>{c("name")}, {c("avatar_url")}, and {c("tag")} to show.</> },
              { name: "destination", type: "object", description: <>The recipient. {c("type")} is {c("SCAN_USER")} or {c("SCAN_BUSINESS")}.</> },
            ]}
            request={`{ "payload": "https://ottoafrica.com/u/AB12CD34EF56GH78" }`}
            response={`{
  "message": "success",
  "data": {
    "kind": "customer",
    "action": "send_scan",
    "display": { "name": "Ama M.", "avatar_url": null, "tag": "ama" },
    "destination": {
      "id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
      "type": "SCAN_USER",
      "display_name": "Ama M.",
      "handle": "ama",
      "verified": true,
      "meta": { "tag": "ama", "user_id": 90 }
    }
  }
}`}
            states={[{ code: "200", tone: "ok", detail: "Show the display and continue to the quote." }, ...RESOLVE_ERRORS]}
          />
          <EndpointRef
            method="GET"
            path="/api/customer/payments/qr/scan/:qrId"
            summary="Reads a business payment code from its id."
            pathParams={[{ name: "qrId", type: "string", required: true, description: "The id of the code." }]}
            states={[{ code: "200", tone: "ok", detail: "The response has the business and the payment details." }]}
          />

          <h3 className="docs-ref-group" id="ref-merchant">Business code</h3>
          <EndpointRef
            method="GET"
            path="/api/merchant/merchantqrcode/static"
            summary="Reads the static till code of the business."
            states={[{ code: "200", tone: "ok", detail: "Print the code at the till." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/merchantqrcode/static/regenerate"
            summary="Replaces the static till code. No body."
            response={`{ "message": "success", "data": { "qrId": "qr_1042" } }`}
            states={[
              { code: "200", tone: "ok", detail: "qrId is the new code. Print it again." },
              { code: "404", tone: "error", detail: "The business has no static code." },
            ]}
          />
          <EndpointRef
            method="GET"
            path="/api/merchant/merchantqrcode/verify/:id"
            summary="Checks a business code id."
            pathParams={[{ name: "id", type: "string", required: true, description: "The id of the code." }]}
            states={[{ code: "200", tone: "ok", detail: "The id is a code of this business." }]}
          />

          <h3 className="docs-ref-group" id="ref-public">Public pay</h3>
          <EndpointRef
            method="GET"
            path="/api/public/customer-qr/:ref"
            summary="Reads a personal code for a payer without the app."
            pathParams={[{ name: "ref", type: "string", required: true, description: "The ref from the /u/:ref link. 16 to 64 characters." }]}
            states={[{ code: "200", tone: "ok", detail: "Show who gets the money." }]}
          />
          <EndpointRef
            id="ref-public-collect"
            method="POST"
            path="/api/public/customer-qr/:ref/collect"
            summary="Opens a collect to the owner of the code."
            pathParams={[{ name: "ref", type: "string", required: true, description: "The ref from the /u/:ref link." }]}
            body={[
              { name: "amount_minor", type: "integer", required: true, description: "The amount in pesewas. More than 0." },
              { name: "note", type: "string", description: "140 characters or fewer." },
            ]}
            request={`{ "amount_minor": 2000, "note": "Lunch" }`}
            states={[{ code: "200", tone: "pending", detail: "Pay the collect with the card or MoMo calls." }]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default QRCodes;
