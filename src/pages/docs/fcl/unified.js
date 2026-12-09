import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../../layout/DocsLayout";
import SEO from "../../../components/SEO";
import CodeBlock from "../../../components/CodeBlock";
import { PageIntro, Facts, SimpleTable, Note } from "../../../components/docs/Guide";
import inventory from "../../../data/fcl/unifiedApi.json";
import "../docs.css";

const c = (text) => <code>{text}</code>;

const HEADER_EXAMPLE = `X-API-KEY: <partner key>
X-Channel-Id: <channel id>
X-Request-Id: <traceable request id>
Content-Type: application/json`;

const HEADER_ROWS = [
  [c("X-API-KEY"), "The partner key. Keep it on the server."],
  [c("X-Channel-Id"), "The channel. Scan sends this header on each call."],
  [c("X-Request-Id"), "A request id that you can trace."],
  [c("Content-Type"), c("application/json")],
];

/**
 * Unified External Channels overview.
 */
const UnifiedOverview = () => {
  const groups = [...new Set(inventory.endpoints.map((e) => e.group))];
  const groupRows = groups.map((group) => {
    const rows = inventory.endpoints.filter((e) => e.group === group);
    return [group, rows.length, rows.map((row) => <div key={row.id}>{c(`${row.method} ${row.path}`)}</div>).slice(0, 2)];
  });

  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#access", label: "Access" },
    { href: "#groups", label: "Endpoint groups" },
    { href: "#pin", label: "PIN Management" },
  ];

  return (
    <>
      <SEO
        noindex
        title="Unified External Channels - Scan Africa Documentation"
        description="FCL Unified External Channels API for products, customers, OTP, and PIN Management."
        keywords="FCL Unified API, External Channels, PIN Management"
        url="https://ottoafrica.com/fcl/unified"
      />
      <DocsLayout currentPage="/fcl/unified" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Unified Channels"
            title="Unified External Channels"
            lead="Unified External Channels covers products, customer onboarding, investments, loans, OTP, refunds, and PIN Management."
            notFor={
              <>
                To collect or pay out, use the <Link to="/fcl/gateway">Payment Gateway</Link>. A Gateway result does not prove a
                Unified path.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base URL", value: c(inventory.verification.baseUrl) },
              { label: "Sign in", value: <>{c("X-API-KEY")} partner key. Not the Payment Gateway key.</> },
              { label: "Catalog", value: `${inventory.requestCount} request variants. ${inventory.uniqueEndpointCount} unique method and path pairs.` },
              { label: "Source", value: `${inventory.source}. Review date ${inventory.reviewDate}.` },
            ]}
          />

          <h2 id="access">Access</h2>
          <p>
            This contract is separate from Payment Gateway. Earlier Gateway traffic does not prove that Unified is available.
          </p>
          <SimpleTable head={["Header", "Value"]} rows={HEADER_ROWS} />
          <CodeBlock language="bash" code={HEADER_EXAMPLE} />
          <Note tone="warning" title="Before you call">
            <p>Make sure that the caller has authority to act for the customer.</p>
            <p>Do not use or rotate Payment Gateway merchant keys for Unified access.</p>
          </Note>
          <p>
            Authenticated product reads returned HTTP 200 when the request did not send the channel header. Creation, transfers, OTP delivery, and
            PIN changes need approved sandbox fixtures.
          </p>

          <h2 id="groups">Endpoint groups</h2>
          <p>
            Start with products and PIN. The <Link to="/fcl/unified-reference">Unified endpoint reference</Link> has the fields for each
            call.
          </p>
          <SimpleTable head={["Group", "Calls", "Examples"]} rows={groupRows} />

          <h2 id="pin">PIN Management</h2>
          <p>
            PIN Management creates, verifies, updates, and recovers a six-digit customer PIN with a security question.
          </p>
          <p>
            Scan sends customer PIN operations to these Unified endpoints. Scan does not keep a local transaction PIN table. Read the{" "}
            <Link to="/fcl/pin-management">PIN Management guide</Link>.
          </p>
        </div>
      </DocsLayout>
    </>
  );
};

export default UnifiedOverview;
