import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import { PageIntro, Facts, SimpleTable, Note } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;

const ISSUES_URL = "https://github.com/scanafrica/api-issues";

const ISSUE_ROWS = [
  [
    "Authentication errors",
    <>
      Use a key that starts with {c("sk_live_")} for production or {c("sk_test_")} for test. Both use {c("https://api.ottoafrica.com")}. Send it in the{" "}
      {c("Authorization")} header as a Bearer token.
    </>,
    <Link to="/docs/authentication">Authentication</Link>,
  ],
  [
    "Webhook signature fails",
    <>
      Scan sends {c("X-Scan-Signature")}. Verify it against the raw body. Scan records {c("collect.paid")} for each settlement. Configure a URL in the merchant app to get the POSTs.
    </>,
    <Link to="/docs/webhooks">Webhooks</Link>,
  ],
  [
    "HTTP 429",
    <>
      The default limit is 120 requests in 60 seconds. Wait for {c("Retry-After")} seconds, then retry.
    </>,
    <Link to="/docs/rate-limits">Rate limits</Link>,
  ],
];

/**
 * Support hub: how to reach Scan and what to send.
 */
const Support = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#channels", label: "Channels" },
    { href: "#common-issues", label: "Common issues" },
    { href: "#report-issue", label: "Report an issue" },
  ];

  return (
    <>
      <SEO
        title="Support - Scan Africa API Documentation"
        description="Get help integrating Scan's API. Contact our support team via email or GitHub issues for technical questions and assistance."
        keywords="Scan API support, developer support, API help, technical support, API documentation support"
        url="https://ottoafrica.com/docs/support"
      />
      <DocsLayout currentPage="/docs/support" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Support"
            title="Support"
            lead="Contact Scan when an integration fails or a live collect needs investigation."
            notFor={
              <>
                First read <Link to="/docs/error-handling">Error handling</Link>. The error code often tells you what to do.
              </>
            }
          />

          <Facts
            items={[
              { label: "Email", value: <a href="mailto:contact@scanafrica.com">contact@scanafrica.com</a> },
              { label: "Hours", value: "Monday to Friday, 9:00 AM to 6:00 PM GMT." },
              { label: "Email response", value: "12 hours, in business hours." },
              { label: "Critical issues", value: "2 hours." },
            ]}
          />

          <h2 id="channels">Channels</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="docs-card">
              <h3 className="docs-card-title">Email</h3>
              <p className="docs-card-description">Send technical questions to the support team.</p>
              <a className="docs-card-link" href="mailto:contact@scanafrica.com">
                contact@scanafrica.com
              </a>
            </div>
            <div className="docs-card">
              <h3 className="docs-card-title">GitHub issues</h3>
              <p className="docs-card-description">Report bugs and ask for features.</p>
              <a className="docs-card-link" href={ISSUES_URL} target="_blank" rel="noopener noreferrer">
                View issues
              </a>
            </div>
          </div>

          <h2 id="common-issues">Common issues</h2>
          <SimpleTable head={["Issue", "What to do", "Read"]} rows={ISSUE_ROWS} />

          <h2 id="report-issue">Report an issue</h2>
          <p>Send these items with each report. Support uses them to find your request in the Scan logs.</p>
          <ul>
            <li>The path, the HTTP status, and the Scan error code.</li>
            <li>The request and the response. Remove the API key.</li>
            <li>The time of the request and the error message.</li>
            <li>The request id, if Scan returned one.</li>
            <li>Your programming language and framework.</li>
            <li>Whether the issue also occurs with a test API key.</li>
          </ul>
          <Note tone="warning" title="Do not send live API keys">
            <p>Never put a live API key in an email or an issue.</p>
          </Note>
          <p>
            <a className="docs-card-link" href={`${ISSUES_URL}/issues/new`} target="_blank" rel="noopener noreferrer">
              Report an issue on GitHub
            </a>
          </p>
        </div>
      </DocsLayout>
    </>
  );
};

export default Support;
