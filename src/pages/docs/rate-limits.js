import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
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

const LIMITED_RESPONSE = `HTTP/1.1 429 Too Many Requests
x-ratelimit-limit: 120
x-ratelimit-remaining: 0
x-ratelimit-reset: 12
retry-after: 12

{
  "status": 429,
  "message": "Too many requests. Retry in 12 seconds",
  "data": null,
  "code": "RATE_LIMITED"
}`;

const RETRY_JS = `async function sendWithBackoff(url, options, maxRetries = 3) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const response = await fetch(url, options);
    if (response.status !== 429) return response;

    // Retry-After is in seconds. Double the wait after each 429.
    const retryAfter = Number(response.headers.get("Retry-After") || 1);
    const wait = retryAfter * 1000 * 2 ** attempt;
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
  throw new Error("Rate limit: too many retries");
}`;

const RETRY_PY = `import time
import requests

def send_with_backoff(url, headers, payload, max_retries=3):
    for attempt in range(max_retries + 1):
        response = requests.post(url, headers=headers, json=payload)
        if response.status_code != 429:
            return response
        # Retry-After is in seconds. Double the wait after each 429.
        retry_after = int(response.headers.get("Retry-After", 1))
        time.sleep(retry_after * 2 ** attempt)
    raise Exception("Rate limit: too many retries")`;

const HEADER_ROWS = [
  [c("x-ratelimit-limit"), "The number of requests that the window allows.", c("120")],
  [c("x-ratelimit-remaining"), "The number of requests that remain in this window.", c("45")],
  [c("x-ratelimit-reset"), "The number of seconds until the window starts again.", c("12")],
  [c("retry-after"), "Only on a 429. The number of seconds to wait before you send again.", c("12")],
];

/** Calls with their own limit, from the route configuration. */
const ROUTE_ROWS = [
  [<>{c("POST")} {c("/api/auth/merchant/login")}</>, "8 a minute", "Counted per caller and per account."],
  [<>{c("POST")} {c("/api/merchant/collect/requests")}</>, "20 a minute", <>Also {c("/api/merchant/collect/requests/customer")}.</>],
  [<>{c("POST")} {c("/api/merchant/collect/:id/remind")}</>, "10 a minute", ""],
  [<>{c("POST")} {c("/api/merchant/statements/requests")}</>, "10 an hour", <>Also {c("/api/customer/statements/requests")}.</>],
  [<>{c("GET")} {c("/api/public/statements/verify/:code")}</>, "20 in 15 minutes", ""],
  ["Signed inbound webhooks", "120 a minute", <>{c("/api/webhooks/scan-wallet/inbound")} and {c("/api/merchant/webhooks/payments/collect-settle")}.</>],
  ["Other sign-in, OTP, and password calls", "Lower limits", "Each call has its own limit. Back off on each 429."],
];

/**
 * Rate limits: how to stay under the limits and back off. Guide first, then reference.
 */
const RateLimits = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide", label: "Stay under the limits" },
    { href: "#examples", label: "Code examples", depth: 2 },
    { href: "#reference", label: "Reference" },
    { href: "#ref-limits", label: "Limits", depth: 2 },
    { href: "#ref-headers", label: "Headers", depth: 2 },
    { href: "#ref-429", label: "429 response", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Rate Limits - Scan Africa API Documentation"
        description="Learn about Scan Africa API rate limits, how to handle rate limit errors, and best practices for API usage."
        keywords="API rate limits, rate limiting, API throttling, request limits, Scan rate limits"
        url="https://ottoafrica.com/docs/rate-limits"
      />
      <DocsLayout currentPage="/docs/rate-limits" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Guides"
            title="Rate limits"
            lead="Scan limits the number of requests in a time window. When you send too many, Scan returns HTTP 429."
            notFor={
              <>
                For other error codes, use <Link to="/docs/error-handling">Error handling</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Default limit", value: "120 requests in 60 seconds." },
              { label: "Counted per", value: "User for a valid session token. IP address for all other requests, which includes API key requests." },
              { label: "Over the limit", value: <>HTTP 429 with code {c("RATE_LIMITED")}.</> },
              { label: "Headers", value: <>{c("x-ratelimit-*")} on each limited response. {c("retry-after")} on a 429.</> },
            ]}
          />

          <Part id="guide" label="Guide" title="Stay under the limits">
            Do these steps to use fewer requests and to recover from a 429.
          </Part>

          <Steps>
            <Step title="Read the limit headers">
              <p>
                Read {c("x-ratelimit-remaining")} on each response. See <a href="#ref-headers">Headers</a>.
              </p>
              <p>Slow down when the value is near 0.</p>
            </Step>
            <Step title="Use webhooks, not fast polling">
              <p>
                Get status changes from <Link to="/docs/webhooks">webhooks</Link>. Do not read the status in a tight loop.
              </p>
            </Step>
            <Step title="Cache data that does not change often">
              <p>For example, cache loyalty program details and gift card templates.</p>
            </Step>
            <Step title="Spread list calls and batch jobs">
              <p>Send batch requests when the API accepts them. Spread the other calls across the window.</p>
            </Step>
            <Step title="Wait after a 429">
              <p>
                Wait for {c("retry-after")} seconds. Then send the same request again. See <a href="#ref-429">429 response</a>.
              </p>
            </Step>
            <Step title="Back off after more 429s">
              <p>Double the wait after each 429 in a row. Stop after a small number of tries.</p>
            </Step>
          </Steps>

          <Note title="Higher limits">
            <p>
              If you need higher limits, contact <Link to="/docs/support">Support</Link>.
            </p>
          </Note>

          <h3 id="examples">Code examples</h3>
          <ExampleSwitcher
            language="javascript"
            examples={[
              { label: "JavaScript", code: RETRY_JS },
              { label: "Python", code: RETRY_PY },
            ]}
          />

          <Part id="reference" label="Reference" title="Limits and headers">
            The limits, the headers, and the 429 body.
          </Part>

          <h3 className="docs-ref-group" id="ref-limits">Limits</h3>
          <p>
            All calls share the default limit of 120 requests in 60 seconds. These calls have their own limit.
          </p>
          <SimpleTable head={["Call", "Limit", "Notes"]} rows={ROUTE_ROWS} />

          <h3 className="docs-ref-group" id="ref-headers">Headers</h3>
          <p>Scan sends these headers on a response from a call that has a limit.</p>
          <SimpleTable head={["Header", "What it contains", "Example"]} rows={HEADER_ROWS} />

          <h3 className="docs-ref-group" id="ref-429">429 response</h3>
          <p>
            The body uses the standard error body. See <Link to="/docs/error-handling">Error handling</Link>.
          </p>
          <ExampleSwitcher examples={[{ label: "429 RATE_LIMITED", code: LIMITED_RESPONSE }]} language="http" />
        </div>
      </DocsLayout>
    </>
  );
};

export default RateLimits;
