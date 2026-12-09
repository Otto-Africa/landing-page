import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../../layout/DocsLayout";
import SEO from "../../../components/SEO";
import { PageIntro, Facts, SimpleTable, Note } from "../../../components/docs/Guide";
import { CLIENT_ID, PUBLIC_BASE_URL } from "../../../data/fcl/constants";
import "../docs.css";

const c = (text) => <code>{text}</code>;

const CARDS = [
  {
    to: "/fcl/gateway",
    title: "Payment Gateway",
    description: "Collections, card checkout, disbursements, name enquiry, and payment webhooks.",
  },
  {
    to: "/fcl/unified",
    title: "Unified External Channels",
    description: "Products, customer operations, OTP, and PIN Management.",
  },
  {
    to: "/fcl/core-banking",
    title: "Core Banking",
    description: "Account enquiry, facilities, investments, and Field postings.",
  },
];

const ADDRESS_ROWS = [
  [<Link to="/fcl/gateway">Payment Gateway (public)</Link>, c(PUBLIC_BASE_URL), c("X-Api-Key")],
  ["Payment Gateway (on-prem)", c("http://10.11.12.84:33780"), c("X-Api-Key")],
  [<Link to="/fcl/unified">Unified External Channels</Link>, c("https://fclwebapp.formscapital.net:7235/api/ext/v1"), c("X-API-KEY")],
  [<Link to="/fcl/core-banking">Core Banking</Link>, c("https://fclapi.formscapital.net:7050/api/v1/"), c("x-api-key")],
];

const NEXT_ROWS = [
  [<Link to="/fcl/architecture">Architecture</Link>, "Find which API owns each step of a money movement."],
  [<Link to="/fcl/gateway-quickstart">Payment Gateway quickstart</Link>, "Make a first collection."],
  [<Link to="/fcl/pin-management">PIN Management</Link>, "Read this before you enable customer PIN flows."],
];

/**
 * FCL provider APIs hub.
 */
const FclOverview = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#three-apis", label: "Three APIs" },
    { href: "#addresses", label: "API addresses" },
    { href: "#next", label: "Next steps" },
  ];

  return (
    <>
      <SEO
        noindex
        title="FCL Provider APIs - Scan Africa Documentation"
        description="Documentation for FCL Payment Gateway, Unified External Channels, and Core Banking APIs."
        keywords="FCL API, Payment Gateway, Unified External Channels, Core Banking, Scan documentation"
        url="https://ottoafrica.com/fcl"
      />
      <DocsLayout currentPage="/fcl" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="FCL"
            title="FCL provider APIs"
            lead="FCL is the bank provider that Scan calls. These pages document the three provider contracts. They are not the Scan merchant API."
            notFor={
              <>
                Partners must not call FCL. Partners use {c("https://api.ottoafrica.com")} with a Bearer key. See the{" "}
                <Link to="/docs/payments">Scan Payments API</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Audience", value: "Scan engineers who work on FCL adapters." },
              { label: "Published", value: "Internal. Not published on production." },
              { label: "Sign in", value: <>An API key header on the provider host. Do not send Scan {c("sk_")} keys.</> },
              { label: "Keys", value: "One key for each API. Do not use a key on a different API." },
            ]}
          />

          <h2 id="three-apis">Three APIs</h2>
          <p>
            Each API owns a different step. A success on one API does not prove a success on a different API.
          </p>
          <div className="grid md:grid-cols-3 gap-5 mb-8">
            {CARDS.map((card) => (
              <Link key={card.to} to={card.to} className="docs-card block">
                <p className="docs-card-title">{card.title}</p>
                <p className="docs-card-description">{card.description}</p>
              </Link>
            ))}
          </div>

          <h2 id="addresses">API addresses</h2>
          <SimpleTable head={["API", "Address", "Key header"]} rows={ADDRESS_ROWS} />
          <Note tone="warning" title="Keep the keys separate">
            <p>Do not use a Payment Gateway key on Unified or Core Banking.</p>
            <p>
              The public Payment Gateway merchant code is {c(CLIENT_ID)}. Keep this value secret.
            </p>
          </Note>

          <h2 id="next">Next steps</h2>
          <SimpleTable head={["Page", "Use it to"]} rows={NEXT_ROWS} />
        </div>
      </DocsLayout>
    </>
  );
};

export default FclOverview;
