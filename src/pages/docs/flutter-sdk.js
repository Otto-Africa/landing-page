import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import CodeBlock from "../../components/CodeBlock";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;

const INSTALL = `dependencies:
  scan_flutter_sdk: ^0.1.0`;

const QUOTE = `curl -X POST "https://api.ottoafrica.com/api/money-flow/v1/quotes" \\
  -H "Authorization: Bearer sk_live_or_test_key" \\
  -H "Content-Type: application/json" \\
  -d '{"intent":"TOPUP_WALLET","subject_ref":{"type":"SCAN_WALLET","id":"self"},"amount_minor":2000}'`;

const PRESENT = `final result = await ScanPaymentSheet.present(
  context: context,
  accessCode: accessCode,
);`;

const RESULT = `switch (result.status) {
  case ScanPaymentStatus.completed:
    // Verify result.reference on your server
    break;
  case ScanPaymentStatus.cancelled:
    break;
  case ScanPaymentStatus.failed:
    // Log and handle error
    break;
}`;

const METHOD_ROWS = [
  [c("ScanPaymentSheet.present(context:, accessCode:)"), "Shows the sheet. Send the access code from your server. Returns the result."],
  [c("result.status"), <>A {c("ScanPaymentStatus")} value.</>],
  [c("result.reference"), "The payment reference. Verify it on your server."],
];

const RESULT_ROWS = [
  [c("ScanPaymentStatus.completed"), <>The payment completed. Verify {c("result.reference")} on your server before you give value.</>],
  [c("ScanPaymentStatus.cancelled"), "The customer closed the sheet."],
  [c("ScanPaymentStatus.failed"), "The payment failed. Log the error and handle it."],
];

/**
 * Flutter SDK: install, configure, first payment, then the methods.
 */
const FlutterSdkDocs = () => {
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
        title="Flutter SDK - Scan Africa API Documentation"
        description="Integrate Scan payments in Flutter apps using the Scan Flutter SDK."
        keywords="Scan Flutter SDK, Flutter payment sdk, mobile payment integration"
        url="https://ottoafrica.com/docs/sdks/flutter"
      />
      <DocsLayout currentPage="/docs/sdks" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="SDKs"
            title="Flutter SDK"
            lead="The Flutter SDK shows the Scan payment sheet on Android and iOS from one Dart codebase. Your server quotes the payment."
            notFor={
              <>
                For the quote call, see <Link to="/docs/transfers">Transfers</Link>. For all SDKs, see <Link to="/docs/sdks">SDKs and libraries</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Requirements", value: "Flutter 3.16 or later. Dart 3.0 or later. Android minSdk 23. iOS 13 or later." },
              { label: "Package", value: c("scan_flutter_sdk") },
              { label: "API key", value: "On your server only. Do not put a live API key in the app." },
              { label: "Confirm", value: "On your server, with a GET or a webhook." },
            ]}
          />

          <Part id="guide" label="Guide" title="Take a payment">
            Install the SDK, quote on your server, then show the sheet.
          </Part>

          <Steps>
            <Step title="Install the SDK">
              <p>
                Add the package to {c("pubspec.yaml")}. Then run {c("flutter pub get")}.
              </p>
              <CodeBlock language="yaml" code={INSTALL} />
            </Step>
            <Step title="Quote the payment on your server" call={{ method: "POST", path: "/api/money-flow/v1/quotes", href: "/docs/transfers#ref-quote" }}>
              <p>Use your Bearer API key on the server. Send the access code to the app.</p>
              <CodeBlock language="bash" code={QUOTE} />
            </Step>
            <Step title="Show the payment sheet">
              <p>
                Call {c("ScanPaymentSheet.present")}. See <a href="#ref-methods">Methods</a>.
              </p>
              <CodeBlock language="dart" code={PRESENT} />
            </Step>
            <Step title="Handle the result">
              <p>
                Read {c("result.status")}. See <a href="#ref-results">Results</a>.
              </p>
              <CodeBlock language="dart" code={RESULT} />
            </Step>
          </Steps>

          <Part id="reference" label="Reference" title="Payment sheet">
            The methods and the results.
          </Part>

          <h3 className="docs-ref-group" id="ref-methods">Methods</h3>
          <SimpleTable head={["Method or field", "What it does"]} rows={METHOD_ROWS} />

          <h3 className="docs-ref-group" id="ref-results">Results</h3>
          <SimpleTable head={["Status", "What it means"]} rows={RESULT_ROWS} />
        </div>
      </DocsLayout>
    </>
  );
};

export default FlutterSdkDocs;
