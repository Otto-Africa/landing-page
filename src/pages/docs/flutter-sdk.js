import React from "react";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import CodeBlock from "../../components/CodeBlock";
import DocsOpener from "../../components/DocsOpener";
import "./docs.css";

/**
 * Flutter Sdk Docs.
 * Route-level components compose shared UI primitives so merchant workflows stay consistent across the portal.
 */
const FlutterSdkDocs = () => {
  const onThisPageItems = [
    { href: "#introduction", label: "Introduction" },
    { href: "#when-why-how", label: "When, why, and how" },
    { href: "#requirements", label: "Project requirements" },
    { href: "#installation", label: "Installation" },
    { href: "#initialize", label: "Quote a payment" },
    { href: "#present", label: "Present payment sheet" },
    { href: "#result", label: "Handle result" },
  ];

  return (
    <>
      <SEO
        title="Flutter SDK - Scan Africa API Documentation"
        description="Integrate Scan payments in Flutter apps using the Scan Flutter SDK."
        keywords="Scan Flutter SDK, Flutter payment sdk, mobile payment integration"
        url="https://ottoafrica.com/docs/sdks/flutter"
      />
      <DocsLayout
        currentPage="/docs/sdks"
        onThisPageItems={onThisPageItems}
        nutshell="Use Scan Flutter SDK with server-side transaction initialization and a native payment sheet UI."
      >
        <div className="docs-content">
          <h1 id="introduction">Flutter SDK</h1>

          <DocsOpener
            lead="The Flutter SDK presents Scan payment UI on Android and iOS from one codebase. Your server quotes the payment."
            when="Use Flutter when one Dart app must checkout on both platforms. Do not put a live API key in the client."
            why="Initialize on the server so secrets stay off the device. The sheet is only the customer step."
            how="Initialize with REST and a Bearer key. Pass the access code into the Flutter SDK. Present the sheet. Confirm with GET or a webhook."
          />

          <h2 id="requirements">Project requirements</h2>
          <ul>
            <li>Flutter 3.16 and above</li>
            <li>Dart 3.0 and above</li>
            <li>Android minSdk 23 / iOS 13+</li>
          </ul>

          <h2 id="installation">Installation</h2>
          <CodeBlock
            language="yaml"
            code={`dependencies:\n  scan_flutter_sdk: ^0.1.0`}
          />
          <CodeBlock language="bash" code={`flutter pub get`} />

          <h2 id="initialize">Quote a payment</h2>
          <p>
            Quote from your backend. See transfers.
          </p>
          <CodeBlock
            language="bash"
            requestMethod="POST"
            requestUrl="/api/money-flow/v1/quotes"
            code={`curl -X POST "https://api.ottoafrica.com/api/money-flow/v1/quotes" \\
  -H "Authorization: Bearer sk_live_or_test_key" \\
  -H "Content-Type: application/json" \\
  -d '{"intent":"TOPUP_WALLET","subject_ref":{"type":"SCAN_WALLET","id":"self"},"amount_minor":2000}'`}
          />

          <h2 id="present">Present payment sheet</h2>
          <CodeBlock
            language="dart"
            code={`final result = await ScanPaymentSheet.present(\n  context: context,\n  accessCode: accessCode,\n);`}
          />

          <h2 id="result">Handle result</h2>
          <CodeBlock
            language="dart"
            code={`switch (result.status) {\n  case ScanPaymentStatus.completed:\n    // Verify result.reference on your server\n    break;\n  case ScanPaymentStatus.cancelled:\n    break;\n  case ScanPaymentStatus.failed:\n    // Log and handle error\n    break;\n}`}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default FlutterSdkDocs;
