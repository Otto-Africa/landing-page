import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import CodeBlock from "../../components/CodeBlock";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;

const INSTALL = `dependencies: [
  .package(url: "https://github.com/scanafrica/scan-ios-sdk.git", from: "0.1.0")
]`;

const QUOTE = `curl -X POST "https://api.ottoafrica.com/api/money-flow/v1/quotes" \\
  -H "Authorization: Bearer sk_live_or_test_key" \\
  -H "Content-Type: application/json" \\
  -d '{"intent":"TOPUP_WALLET","subject_ref":{"type":"SCAN_WALLET","id":"self"},"amount_minor":2000}'`;

const PRESENT = `import ScanIOSSDK

let paymentSheet = ScanPaymentSheet()
paymentSheet.present(accessCode: accessCode, from: self)`;

const RESULT = `paymentSheet.onComplete = { result in
  switch result {
  case .completed(let reference):
    // Verify reference on server before providing value
    print(reference)
  case .cancelled:
    break
  case .failed(let error):
    print(error.localizedDescription)
  }
}`;

const METHOD_ROWS = [
  [c("ScanPaymentSheet()"), "Creates the payment sheet."],
  [c("present(accessCode:from:)"), "Shows the sheet from a view controller. Send the access code from your server."],
  [c("onComplete"), "A closure. The sheet calls it with the result."],
];

const RESULT_ROWS = [
  [c(".completed(reference)"), "The payment completed. Verify the reference on your server before you give value."],
  [c(".cancelled"), "The customer closed the sheet."],
  [c(".failed(error)"), "The payment failed. Read the error."],
];

/**
 * iOS SDK: install, configure, first payment, then the methods.
 */
const IosSdkDocs = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide", label: "Take a payment" },
    { href: "#reference", label: "Reference" },
    { href: "#ref-methods", label: "Methods", depth: 2 },
    { href: "#ref-results", label: "Results", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="iOS SDK - Scan Africa API Documentation"
        description="Integrate Scan payments in iOS apps using the Scan iOS SDK."
        keywords="Scan iOS SDK, Swift payment sdk, iOS payment integration"
        url="https://ottoafrica.com/docs/sdks/ios"
      />
      <DocsLayout currentPage="/docs/sdks" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="SDKs"
            title="iOS SDK"
            lead="The iOS SDK shows a native payment sheet. Your server starts the transaction. The app only shows the UI."
            notFor={
              <>
                For the quote call, see <Link to="/docs/transfers">Transfers</Link>. For all SDKs, see <Link to="/docs/sdks">SDKs and libraries</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Requirements", value: "iOS 13.0 or later. Xcode 14 or later. Swift 5.7 or later." },
              { label: "Install", value: "Swift Package Manager." },
              { label: "API key", value: "On your server only. Do not put a live API key in the app." },
              { label: "Confirm", value: "On your server, with a GET or a webhook." },
            ]}
          />

          <Part id="guide" label="Guide" title="Take a payment">
            Install the SDK, quote on your server, then show the sheet.
          </Part>

          <Steps>
            <Step title="Install the SDK">
              <p>Add the package with Swift Package Manager.</p>
              <CodeBlock language="swift" code={INSTALL} />
            </Step>
            <Step title="Quote the payment on your server" call={{ method: "POST", path: "/api/money-flow/v1/quotes", href: "/docs/transfers#ref-quote" }}>
              <p>Use your Bearer API key on the server. Send the access code to the app.</p>
              <CodeBlock language="bash" code={QUOTE} />
            </Step>
            <Step title="Show the payment sheet">
              <p>
                Call {c("present(accessCode:from:)")}. See <a href="#ref-methods">Methods</a>.
              </p>
              <CodeBlock language="swift" code={PRESENT} />
            </Step>
            <Step title="Handle the result">
              <p>
                Set {c("onComplete")}. See <a href="#ref-results">Results</a>.
              </p>
              <p>Verify the reference on your server before you give value.</p>
              <CodeBlock language="swift" code={RESULT} />
            </Step>
          </Steps>

          <Part id="reference" label="Reference" title="Payment sheet">
            The methods and the results.
          </Part>

          <h3 className="docs-ref-group" id="ref-methods">Methods</h3>
          <p>Import {c("ScanIOSSDK")}.</p>
          <SimpleTable head={["Method", "What it does"]} rows={METHOD_ROWS} />

          <h3 className="docs-ref-group" id="ref-results">Results</h3>
          <SimpleTable head={["Result", "What it means"]} rows={RESULT_ROWS} />
        </div>
      </DocsLayout>
    </>
  );
};

export default IosSdkDocs;
