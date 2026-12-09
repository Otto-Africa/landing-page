import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import CodeBlock from "../../components/CodeBlock";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;

const INSTALL = `dependencies {
  implementation "com.scan.android:scan-ui:0.1.0"
}`;

const BUILDER = `import com.scan.android.core.Scan

Scan.builder()
  .setPublicKey("pk_test_xxxxx")
  .setLoggingEnabled(true)
  .build()`;

const QUOTE = `curl -X POST "https://api.ottoafrica.com/api/money-flow/v1/quotes" \\
  -H "Authorization: Bearer sk_live_or_test_key" \\
  -H "Content-Type: application/json" \\
  -d '{"intent":"TOPUP_WALLET","subject_ref":{"type":"SCAN_WALLET","id":"self"},"amount_minor":2000}'`;

const SHEET = `import com.scan.android.ui.paymentsheet.PaymentSheet

private lateinit var paymentSheet: PaymentSheet

override fun onCreate(savedInstanceState: Bundle?) {
  super.onCreate(savedInstanceState)
  paymentSheet = PaymentSheet(this, ::onPaymentComplete)
}

fun pay(accessCode: String) {
  paymentSheet.launch(accessCode)
}`;

const RESULT = `private fun onPaymentComplete(result: PaymentSheetResult) {
  when (result) {
    PaymentSheetResult.Cancelled -> {
      // Customer cancelled
    }
    is PaymentSheetResult.Failed -> {
      // Handle error and log result.error
    }
    is PaymentSheetResult.Completed -> {
      // Verify transaction reference on your server before giving value
      val reference = result.paymentCompletionDetails.reference
    }
  }
}`;

const METHOD_ROWS = [
  [c("Scan.builder()"), "Starts the Scan configuration."],
  [c(".setPublicKey(key)"), <>Sets the public key, for example {c("pk_test_xxxxx")}.</>],
  [c(".setLoggingEnabled(enabled)"), "Turns SDK logs on or off."],
  [c(".build()"), "Applies the configuration."],
  [c("PaymentSheet(activity, callback)"), "Creates the sheet in an Activity or a Fragment. The sheet calls the callback with the result."],
  [c("paymentSheet.launch(accessCode)"), "Shows the sheet. Send the access code from your server."],
];

const RESULT_ROWS = [
  [c("PaymentSheetResult.Completed"), <>The payment completed. Read {c("paymentCompletionDetails.reference")}. Verify it on your server before you give value.</>],
  [c("PaymentSheetResult.Cancelled"), "The customer cancelled."],
  [c("PaymentSheetResult.Failed"), <>The payment failed. Log {c("result.error")}.</>],
];

/**
 * Android SDK: install, configure, first payment, then the methods.
 */
const AndroidSdkDocs = () => {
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
        title="Android SDK - Scan Africa API Documentation"
        description="Integrate Scan payments in Android apps using our SDK."
        keywords="Scan Android SDK, mobile payment sdk, Android payment integration"
        url="https://ottoafrica.com/docs/sdks/android"
      />
      <DocsLayout currentPage="/docs/sdks" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="SDKs"
            title="Android SDK"
            lead="The Android SDK shows a payment sheet after your server quotes a payment."
            notFor={
              <>
                For the quote call, see <Link to="/docs/transfers">Transfers</Link>. For all SDKs, see <Link to="/docs/sdks">SDKs and libraries</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Requirements", value: "Android 6.0 (API level 23) or later. Android Gradle Plugin 7.2 or later. Gradle 7.1.3 or later. AndroidX on." },
              { label: "Package", value: c("com.scan.android:scan-ui") },
              { label: "API key", value: "On your server only. Do not put a live API key in the APK." },
              { label: "Confirm", value: "On your server, with a GET or a webhook." },
            ]}
          />

          <Part id="guide" label="Guide" title="Take a payment">
            Install and configure the SDK, quote on your server, then show the sheet.
          </Part>

          <Steps>
            <Step title="Install the SDK">
              <p>Add the package to the app-level dependencies. Sync the project.</p>
              <CodeBlock language="gradle" code={INSTALL} />
            </Step>
            <Step title="Configure Scan at app start">
              <p>
                Use the builder. See <a href="#ref-methods">Methods</a>.
              </p>
              <CodeBlock language="kotlin" code={BUILDER} />
            </Step>
            <Step title="Quote the payment on your server" call={{ method: "POST", path: "/api/money-flow/v1/quotes", href: "/docs/transfers#ref-quote" }}>
              <p>Use your Bearer API key on the server. Send the result that the app needs to the app.</p>
              <CodeBlock language="bash" code={QUOTE} />
            </Step>
            <Step title="Show the payment sheet">
              <p>
                Create {c("PaymentSheet")} in your Activity or Fragment. Call {c("launch")} with the access code.
              </p>
              <CodeBlock language="kotlin" code={SHEET} />
            </Step>
            <Step title="Handle the result">
              <p>
                The callback gets one of three results. See <a href="#ref-results">Results</a>.
              </p>
              <CodeBlock language="kotlin" code={RESULT} />
            </Step>
          </Steps>

          <Part id="reference" label="Reference" title="Builder and payment sheet">
            The methods and the results.
          </Part>

          <h3 className="docs-ref-group" id="ref-methods">Methods</h3>
          <SimpleTable head={["Method", "What it does"]} rows={METHOD_ROWS} />

          <h3 className="docs-ref-group" id="ref-results">Results</h3>
          <SimpleTable head={["Result", "What it means"]} rows={RESULT_ROWS} />
        </div>
      </DocsLayout>
    </>
  );
};

export default AndroidSdkDocs;
