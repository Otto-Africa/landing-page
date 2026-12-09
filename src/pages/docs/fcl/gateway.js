import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../../layout/DocsLayout";
import SEO from "../../../components/SEO";
import { PageIntro, Facts, SimpleTable, Note } from "../../../components/docs/Guide";
import {
  CLIENT_ID,
  COLLECTION_MIN_GHS,
  DISBURSEMENT_MIN_GHS,
  INTEGRATION_CODE,
  MERCHANT_ID,
  NETWORKS,
  PUBLIC_BASE_URL,
} from "../../../data/fcl/constants";
import "../docs.css";

const c = (text) => <code>{text}</code>;
const api = (id, text) => <Link to={`/fcl/gateway/api/${id}`}>{text}</Link>;

const CAPABILITY_ROWS = [
  [
    "Collections",
    "Debit a customer wallet with a mobile money request, or open a hosted MojoPay card checkout session.",
    <>{api("create-momo-collection", "MoMo collection")}, {api("create-checkout-session", "card checkout")}</>,
  ],
  [
    "Disbursements",
    <>Pay out over mobile money or bank transfer. Both rails use one status call with {c("providerRef")}.</>,
    <>{api("create-momo-disbursement", "MoMo payout")}, {api("create-bank-disbursement", "bank transfer")}</>,
  ],
  [
    "Name enquiry",
    <>Confirm wallet names on {NETWORKS.join(", ")}. Confirm bank account names with GhIPSS. Do this before you move money.</>,
    <>{api("momo-name-enquiry", "MoMo")}, {api("name-enquiry-credit", "bank")}</>,
  ],
  [
    "Webhooks",
    <>Register a callback URL. The gateway posts {c("SUCCESS")} or {c("FAILED")} to that URL.</>,
    <Link to="/fcl/gateway-webhooks">Webhooks</Link>,
  ],
];

const HOST_ROWS = [
  ["Public", c(PUBLIC_BASE_URL)],
  ["On-prem", c("http://10.11.12.84:33780")],
];

const IDENTITY_ROWS = [
  [
    "Client ID",
    c(CLIENT_ID),
    <>The path value for the create API key call. The integration label {c(INTEGRATION_CODE)} is not the path value.</>,
  ],
  ["Merchant", c(MERCHANT_ID), "Identifies this merchant with FCL."],
];

const PAGE_ROWS = [
  [<Link to="/fcl/gateway-quickstart">Quickstart</Link>, "Make a first collection."],
  [<Link to="/fcl/gateway-authentication">Authentication</Link>, <>Get or rotate the {c("X-Api-Key")}.</>],
  [<Link to="/fcl/gateway-webhooks">Webhooks</Link>, "Receive the final status."],
  [<Link to="/fcl/gateway-errors">Errors</Link>, "Map HTTP statuses and error bodies."],
  [<Link to="/fcl/gateway-reference">Endpoint reference</Link>, "Find a method and path."],
];

/**
 * FCL Payment Gateway overview.
 */
const FclGateway = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#capabilities", label: "Capabilities" },
    { href: "#base-urls", label: "Base URLs" },
    { href: "#merchant", label: "Merchant identity" },
    { href: "#pages", label: "Pages in this section" },
  ];

  return (
    <>
      <SEO
        noindex
        title="FCL Payment Gateway - Scan Africa Documentation"
        description="FCL Payment Gateway for collections, disbursements, name enquiry, and webhooks."
        keywords="FCL Payment Gateway, mobile money, disbursement, GhIPSS, MojoPay"
        url="https://ottoafrica.com/fcl/gateway"
      />
      <DocsLayout currentPage="/fcl/gateway" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Payment Gateway"
            title="FCL Payment Gateway API"
            lead="Payment Gateway collects GHS and pays out GHS for the merchant. Use it when Scan must debit or credit an external rail."
            notFor={
              <>
                For PIN and customer products, use <Link to="/fcl/unified">Unified</Link>. For ledger posts, use{" "}
                <Link to="/fcl/core-banking">Core Banking</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base URL", value: c(PUBLIC_BASE_URL) },
              { label: "Sign in", value: <>{c("X-Api-Key")} header. See <Link to="/fcl/gateway-authentication">Authentication</Link>.</> },
              { label: "Amounts", value: <>GHS as a decimal string, for example {c('"10.00"')}.</> },
              { label: "Floors", value: <>Collections and checkout: {c(COLLECTION_MIN_GHS)} GHS. Disbursements: {c(DISBURSEMENT_MIN_GHS)} GHS.</> },
              { label: "Final status", value: <>The webhook. HTTP 200 on create means accepted, not paid.</> },
            ]}
          />

          <h2 id="capabilities">Capabilities</h2>
          <p>
            Gateway owns {c("providerRef")} and the webhook {c("SUCCESS")}. That is the rail result. It is not a Core Banking booking.
          </p>
          <SimpleTable head={["Capability", "What it does", "Calls"]} rows={CAPABILITY_ROWS} />

          <h2 id="base-urls">Base URLs</h2>
          <p>
            Set {c("baseUrl")} to the host that your service can reach. All paths in this section are relative to that host.
          </p>
          <SimpleTable head={["Host", "Address"]} rows={HOST_ROWS} />

          <h2 id="merchant">Merchant identity</h2>
          <SimpleTable head={["Field", "Value", "Use"]} rows={IDENTITY_ROWS} />
          <Note tone="warning" title="Amount floors">
            <p>
              Collections and checkout must be at least {c(COLLECTION_MIN_GHS)} GHS. Disbursements must be at least{" "}
              {c(DISBURSEMENT_MIN_GHS)} GHS. Smaller amounts can fail.
            </p>
          </Note>

          <h2 id="pages">Pages in this section</h2>
          <SimpleTable head={["Page", "Use it to"]} rows={PAGE_ROWS} />
        </div>
      </DocsLayout>
    </>
  );
};

export default FclGateway;
