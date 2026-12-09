import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import { FieldList } from "../../components/EndpointRef";
import {
  PageIntro,
  Facts,
  Part,
  Steps,
  Step,
  ExampleSwitcher,
  SimpleTable,
  Note,
} from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;

const VALIDATION_ERROR = `{
  "status": 422,
  "message": "Enter a valid email address.",
  "data": null,
  "errors": {
    "email": ["Enter a valid email address."]
  },
  "code": "VALIDATION_ERROR"
}`;

const RATE_LIMITED = `{
  "status": 429,
  "message": "Too many requests. Retry in 12 seconds",
  "data": null,
  "code": "RATE_LIMITED"
}`;

const MONEY_FLOW_ERROR = `{
  "error": true,
  "code": "AUTH_FAILED",
  "message": "Wrong PIN.",
  "errors": { "code": ["AUTH_FAILED"] }
}`;

const HANDLER_JS = `async function callScan(url, options) {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => ({}));
  if (response.ok) return body;

  switch (body.code) {
    case "VALIDATION_ERROR":
      // Show body.errors next to each field.
      throw Object.assign(new Error(body.message), { fields: body.errors });
    case "RATE_LIMITED": {
      const wait = Number(response.headers.get("Retry-After") || 60);
      // Wait, then send the same request again.
      throw Object.assign(new Error(body.message), { retryAfter: wait });
    }
    default:
      // Log the HTTP status, code, and message.
      throw Object.assign(new Error(body.message), {
        status: response.status,
        code: body.code,
      });
  }
}`;

const HANDLER_PY = `import requests

response = requests.post(url, headers=headers, json=payload)
body = response.json() if response.content else {}

if response.ok:
    print("Success:", body)
elif body.get("code") == "VALIDATION_ERROR":
    print("Fix these fields:", body.get("errors"))
elif body.get("code") == "RATE_LIMITED":
    wait = int(response.headers.get("Retry-After", 60))
    print(f"Wait {wait} seconds, then send again.")
else:
    print("Error:", response.status_code, body.get("code"), body.get("message"))`;

/** Code, HTTP status, what it means, and what to do. */
const CODE_ROWS = [
  [c("BAD_REQUEST"), "400", "The request is not valid. For example, the body is not valid JSON.", "Fix the request. Do not send it again unchanged."],
  [c("UNAUTHORIZED"), "401", "The API key or the token is missing or not valid.", "Get a new credential. Do not retry with the same one."],
  [c("FORBIDDEN"), "403", "The credential is valid, but the caller cannot do this action.", "Do not retry. Examine the scope of the key."],
  [c("NOT_FOUND"), "404", "The resource does not exist, or the path is wrong.", "Do not retry. Examine the id and the path."],
  [c("CONFLICT"), "409", <>The request clashes with the current state. {c("errors")} can name the item.</>, "Read the resource again. Then decide."],
  [c("VALIDATION_ERROR"), "422", <>A field is missing or not valid. {c("errors")} lists each field.</>, "Show each message next to its field. Fix, then send again."],
  [c("RATE_LIMITED"), "429", "The caller sent too many requests in the window.", <>Wait for {c("Retry-After")} seconds. See <Link to="/docs/rate-limits">Rate limits</Link>.</>],
  [c("INTERNAL_ERROR"), "500", "Scan could not complete the request.", "Retry with backoff only if the call is idempotent."],
  [c("FCL_AUTH_FAILURE"), "502", "Scan cannot sign in to the payment provider now.", "Retry later with backoff."],
  [c("SERVICE_UNAVAILABLE"), "503", "A service that Scan needs is not available now.", "Retry later with backoff."],
];

const BODY_FIELDS = [
  { name: "status", type: "integer", description: "The HTTP status again, for example 422." },
  { name: "message", type: "string", description: "A short sentence. You can show it to the person." },
  { name: "data", type: "null", description: <>Always {c("null")} on an error.</> },
  { name: "code", type: "string", description: <>The error code. Branch on this value. A call can send its own code, for example {c("AUTH_FAILED")}.</> },
  { name: "errors", type: "object", description: "Only when Scan knows which fields failed. Each key is a field name. Each value is a list of messages." },
];

/**
 * Error handling: how to read an error and decide what to do. Guide first, then reference.
 */
const ErrorHandling = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide", label: "Handle an error" },
    { href: "#retry", label: "Decide to retry", depth: 2 },
    { href: "#examples", label: "Code examples", depth: 2 },
    { href: "#reference", label: "Reference" },
    { href: "#ref-body", label: "Error body", depth: 2 },
    { href: "#ref-codes", label: "Error codes", depth: 2 },
    { href: "#ref-money-flow", label: "Money flow errors", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Error Handling - Scan Africa API Documentation"
        description="Learn how to handle errors and exceptions when using Scan Africa API. Complete error handling guide with examples."
        keywords="API error handling, error codes, exception handling, API errors, Scan error handling"
        url="https://ottoafrica.com/docs/error-handling"
      />
      <DocsLayout currentPage="/docs/error-handling" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Guides"
            title="Error handling"
            lead="Scan sends an HTTP status and a JSON body with a code. Use the code to choose what to do."
            notFor={
              <>
                For limits and the 429 headers, use <Link to="/docs/rate-limits">Rate limits</Link>. To get help with an error, use{" "}
                <Link to="/docs/support">Support</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Status", value: "4xx is a problem with the request. 5xx is a problem at Scan." },
              { label: "Body", value: <>JSON with {c("status")}, {c("message")}, {c("code")}, and sometimes {c("errors")}.</> },
              { label: "Branch on", value: <>{c("code")}, not on {c("message")}.</> },
              { label: "Money flow", value: <>Uses a different body. See <a href="#ref-money-flow">Money flow errors</a>.</> },
            ]}
          />

          <Part id="guide" label="Guide" title="Handle an error">
            Do these steps for each response that is not 2xx.
          </Part>

          <Steps>
            <Step title="Read the HTTP status">
              <p>A 4xx status means that you must change the request.</p>
              <p>A 5xx status means that Scan or a provider had a problem.</p>
            </Step>
            <Step title="Parse the JSON body">
              <p>
                Read {c("code")} and {c("message")}. See <a href="#ref-body">Error body</a>.
              </p>
            </Step>
            <Step title="Branch on the code">
              <p>
                Find the code in <a href="#ref-codes">Error codes</a>. Do the action in the last column.
              </p>
              <p>For {c("VALIDATION_ERROR")}, show each message in {c("errors")} next to its field.</p>
            </Step>
            <Step title="Decide to retry">
              <p>
                Use the table in <a href="#retry">Decide to retry</a>. Retry only a 429 or an idempotent 5xx.
              </p>
            </Step>
            <Step title="Log the error">
              <p>Log the time, the path, the HTTP status, the code, and the message.</p>
              <p>Keep the request id if Scan returns one. Support uses these values to find the request.</p>
            </Step>
          </Steps>

          <h3 id="retry">Decide to retry</h3>
          <SimpleTable
            head={["Response", "Retry?", "What to do"]}
            rows={[
              ["400, 403, 404, 422", "No", "Fix the request first."],
              ["401", "No", "Get a new credential. Do not retry a PIN lock without a new credential."],
              ["409", "Not before you look", "Read the resource again. Then decide."],
              ["429", "Yes", <>Wait for {c("Retry-After")} seconds. Then send the same request.</>],
              ["500, 502, 503", "Only if idempotent", "Use exponential backoff. For money calls, read the status before you retry."],
            ]}
          />
          <Note tone="warning" title="Money calls">
            <p>A 5xx on a money call does not tell you that the money did not move.</p>
            <p>Read the transaction status before you send the call again.</p>
          </Note>

          <h3 id="examples">Code examples</h3>
          <ExampleSwitcher
            language="javascript"
            examples={[
              { label: "JavaScript", code: HANDLER_JS },
              { label: "Python", code: HANDLER_PY },
            ]}
          />

          <Part id="reference" label="Reference" title="Errors">
            The error body and each code.
          </Part>

          <h3 className="docs-ref-group" id="ref-body">Error body</h3>
          <p>Every Scan API error uses this body, except money flow.</p>
          <FieldList fields={BODY_FIELDS} />
          <ExampleSwitcher
            examples={[
              { label: "422 VALIDATION_ERROR", code: VALIDATION_ERROR },
              { label: "429 RATE_LIMITED", code: RATE_LIMITED },
            ]}
          />

          <h3 className="docs-ref-group" id="ref-codes">Error codes</h3>
          <p>
            These are the default codes. A call can send its own code with the same HTTP status. The reference of each call lists those codes.
          </p>
          <SimpleTable head={["Code", "HTTP", "What it means", "What to do"]} rows={CODE_ROWS} />

          <h3 className="docs-ref-group" id="ref-money-flow">Money flow errors</h3>
          <p>
            Calls under {c("/api/money-flow/v1")} send this body. {c("error")} is always true. {c("code")} is the state.
          </p>
          <p>
            A failure that Scan does not know returns 500 with code {c("UNKNOWN")}. Read the payment status before you retry. See{" "}
            <Link to="/docs/transfers">Transfers</Link>.
          </p>
          <ExampleSwitcher examples={[{ label: "Money flow error", code: MONEY_FLOW_ERROR }]} />
        </div>
      </DocsLayout>
    </>
  );
};

export default ErrorHandling;
