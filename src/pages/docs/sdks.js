import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import CodeBlock from "../../components/CodeBlock";
import { PageIntro, Facts, SimpleTable } from "../../components/docs/Guide";
import "./docs.css";

const NPM_BASE = "https://www.npmjs.com/package";

const c = (text) => <code>{text}</code>;

const npmLink = (name) => (
  <a href={`${NPM_BASE}/${name}`} target="_blank" rel="noopener noreferrer">
    {c(name)}
  </a>
);

const PACKAGE_ROWS = [
  [npmLink("@scanafrica/events-sdk-node"), "Node server", "Sends loyalty events and reads loyalty data with your API key."],
  [npmLink("@scanafrica/customer-sdk-js"), "Browser or any JS runtime", "Calls loyalty with a short-lived client token."],
  [npmLink("@scanafrica/loyalty-popup-widget"), "Browser", "Opens a loyalty popup that uses the customer SDK."],
];

const GUIDES = [
  { to: "/docs/sdks/javascript", title: "JavaScript and Node", text: "The @scanafrica loyalty packages: install, configure, and the methods." },
  { to: "/docs/sdks/android", title: "Android SDK", text: "Install, configure, and show the payment sheet." },
  { to: "/docs/sdks/ios", title: "iOS SDK", text: "Install with Swift Package Manager and show the payment sheet." },
  { to: "/docs/sdks/flutter", title: "Flutter SDK", text: "One Dart codebase for Android and iOS. Show the payment sheet." },
];

/**
 * SDKs hub: the packages and where to read about each one.
 */
const SDKs = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#packages", label: "npm packages" },
    { href: "#guides", label: "SDK guides" },
  ];

  return (
    <>
      <SEO
        title="SDKs & Libraries - Scan Africa API Documentation"
        description="Official Scan npm SDKs for loyalty events, browser customer flows, and popup widgets."
        keywords="Scan SDK, npm, loyalty SDK, JavaScript SDK, Node SDK"
        url="https://ottoafrica.com/docs/sdks"
      />
      <DocsLayout currentPage="/docs/sdks" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="SDKs"
            title="SDKs and libraries"
            lead="Scan has npm packages for loyalty: server events, a browser customer SDK, and a popup."
            notFor={
              <>
                For collects and payouts, use the REST API in <Link to="/docs/payments">Payments</Link> and{" "}
                <Link to="/docs/transfers">Transfers</Link>. Checkout must start on your server.
              </>
            }
          />

          <Facts
            items={[
              { label: "Registry", value: <>npm, scope {c("@scanafrica")}.</> },
              { label: "Server key", value: "Keep the Bearer API key on your server only." },
              { label: "Browser", value: "Use a short-lived client token. Never put the API key in the browser." },
              { label: "Loyalty API", value: <>See <Link to="/docs/loyalty">Loyalty programs</Link>.</> },
              {
                label: "Source",
                value: (
                  <>
                    {c("sdks")} in{" "}
                    <a href="https://github.com/Scan-Africa/backend" target="_blank" rel="noopener noreferrer">
                      Scan-Africa/backend
                    </a>
                    .
                  </>
                ),
              },
            ]}
          />

          <h2 id="packages">npm packages</h2>
          <p>Install only the packages that you need.</p>
          <SimpleTable head={["Package", "Runs on", "What it does"]} rows={PACKAGE_ROWS} />
          <CodeBlock
            language="bash"
            code={`npm install @scanafrica/events-sdk-node
npm install @scanafrica/customer-sdk-js
npm install @scanafrica/loyalty-popup-widget`}
          />

          <h2 id="guides">SDK guides</h2>
          <p>
            The Android, iOS, and Flutter pages show the payment sheet for hosted checkout. The npm packages are for the browser and Node.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {GUIDES.map((guide) => (
              <Link key={guide.to} to={guide.to} className="docs-card block">
                <h3 className="docs-card-title">{guide.title}</h3>
                <p className="docs-card-description">{guide.text}</p>
                <span className="docs-card-link">Read the guide</span>
              </Link>
            ))}
          </div>
        </div>
      </DocsLayout>
    </>
  );
};

export default SDKs;
