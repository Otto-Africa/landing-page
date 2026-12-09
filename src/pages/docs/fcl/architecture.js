import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../../layout/DocsLayout";
import SEO from "../../../components/SEO";
import { PageIntro, Facts, SimpleTable, Note } from "../../../components/docs/Guide";
import "../docs.css";

const ROLE_ROWS = [
  [
    <Link to="/fcl/gateway">Payment Gateway</Link>,
    "Collects money from wallets or cards. Pays out to wallets or bank accounts.",
    "The webhook status. This is the primary success signal.",
  ],
  [
    <Link to="/fcl/core-banking">Core Banking</Link>,
    "Returns account data. Posts Field Deposit and Field Withdrawal on the ledger.",
    "A Field posting success. This is a ledger result only.",
  ],
  [
    <Link to="/fcl/unified">Unified External Channels</Link>,
    "Supplies products, customer operations, OTP, and PIN Management.",
    "A create or verify response. This proves that request only.",
  ],
];

const FLOW_ROWS = [
  ["Deposit", "A Payment Gateway collection. A successful collection can then lead to a Core Banking Field Deposit."],
  ["Refund", "A Payment Gateway disbursement. A Field posting alone does not move external money."],
  ["PIN check", "Unified PIN Management. The channel policy decides if a PIN verify is necessary."],
  ["FX transfer", "Unified FX transfer. This path is separate from a Gateway payout."],
];

/**
 * FCL architecture: which API owns which step.
 */
const FclArchitecture = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#roles", label: "API roles" },
    { href: "#money-flow", label: "Money movement" },
  ];

  return (
    <>
      <SEO
        noindex
        title="FCL Architecture - Scan Africa Documentation"
        description="How FCL Payment Gateway, Unified External Channels, and Core Banking work together."
        keywords="FCL architecture, Payment Gateway, Core Banking, Unified API"
        url="https://ottoafrica.com/fcl/architecture"
      />
      <DocsLayout currentPage="/fcl/architecture" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="FCL"
            title="Architecture and API ownership"
            lead="FCL supplies three APIs. Each API owns a different part of the banking flow. Read this page before you map a Scan money movement to FCL calls."
            notFor={
              <>
                For the API addresses and keys, see the <Link to="/fcl">FCL overview</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Rule", value: "Find the API that owns the step. Call that host with its own key." },
              { label: "Completion", value: "Wait for the completion signal of that API. A success on one API does not prove a success on a different API." },
              { label: "Do not skip", value: "Unified PIN and customer steps." },
            ]}
          />

          <h2 id="roles">API roles</h2>
          <p>Use this table when a flow succeeds on one API and fails on a different API.</p>
          <SimpleTable head={["API", "Role", "Completion signal"]} rows={ROLE_ROWS} />

          <h2 id="money-flow">Money movement</h2>
          <SimpleTable head={["Movement", "Owner"]} rows={FLOW_ROWS} />
          <Note title="Keep the references">
            <p>Keep the reference for the collection, the posting, and the refund.</p>
            <p>An unknown Core Banking outcome needs reconciliation before a refund payout.</p>
          </Note>
        </div>
      </DocsLayout>
    </>
  );
};

export default FclArchitecture;
