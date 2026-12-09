import React from "react";
import { Link, useParams } from "react-router-dom";
import DocsLayout from "../../../layout/DocsLayout";
import SEO from "../../../components/SEO";
import EndpointRef from "../../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable, Note } from "../../../components/docs/Guide";
import inventory from "../../../data/fcl/coreBanking.json";
import "../docs.css";

const c = (text) => <code>{text}</code>;

const slug = (group) => `ref-${group.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;

const HEADERS = [
  { name: "x-api-key", type: "string", required: true, description: "The Core Banking API key. Not the Payment Gateway key." },
  { name: "Content-Type", type: "string", required: true, description: c("application/json") },
];

/** Body fields from the FCL sample body. The sample does not show which fields FCL requires. */
const bodyFields = (endpoint) =>
  Object.entries(endpoint.body).map(([name, value]) => ({
    name,
    type: typeof value === "number" ? "number" : "string",
    description:
      name === "transactionId"
        ? "A stable id. 20 characters or fewer. Letters, digits, hyphens, and underscores only."
        : typeof value === "string" && value.startsWith("<")
          ? value.replace(/^<|>$/g, "")
          : null,
  }));

const STATES = [
  { code: "200 success: true, code 0", tone: "ok", detail: "Success. Only code 0 is a success." },
  { code: "200 success: false", tone: "failed", detail: "The request failed. The body has a code, a message, and a correlationId." },
];

const FIELD_STATES = [
  ...STATES,
  { code: "No answer", tone: "pending", detail: "A transport error or a body that Scan cannot read. Reconcile before a refund payout." },
];

const recordedResponse = (endpoint) => {
  const check = inventory.results.find((row) => row.path === endpoint.path);
  return check?.body ? JSON.stringify(check.body, null, 2) : undefined;
};

const CONTRACT_ROWS = [
  ["Investment and facility lookup by customer", c("Customerid")],
  ["Account lookup by customer", c("customerId")],
  ["Facilities by account", <>{c("accountnumber")} (lowercase)</>],
  ["Field Deposit", c("agentAccountNumber")],
  ["Field Withdrawal", c("contraAccountNumber")],
];

const endpointRef = (endpoint) => (
  <EndpointRef
    key={endpoint.id}
    id={endpoint.id}
    method={endpoint.method}
    path={endpoint.path}
    summary={
      <>
        <strong>{endpoint.name}.</strong>{" "}
        {endpoint.mutates
          ? "This request changes banking records. It does not move external money."
          : "This request reads banking information."}
      </>
    }
    headers={HEADERS}
    body={bodyFields(endpoint)}
    request={JSON.stringify(endpoint.body, null, 2)}
    requestNote="FCL sample body. Keep the field name casing. Send ids as strings. Keep leading zeroes."
    response={recordedResponse(endpoint)}
    responseNote={`Recorded on ${inventory.testedAt.slice(0, 10)}. This sample did not succeed.`}
    states={endpoint.mutates ? FIELD_STATES : STATES}
  />
);

/**
 * Core Banking overview and endpoint detail. Renders from src/data/fcl/coreBanking.json.
 */
const CoreBanking = () => {
  const { id } = useParams();
  const endpoint = inventory.endpoints.find((row) => row.id === id);

  if (id && !endpoint) {
    return (
      <DocsLayout currentPage="/fcl/core-banking">
        <div className="docs-content">
          <PageIntro
            eyebrow="Core Banking"
            title="Endpoint not found"
            lead={
              <>
                Go back to the <Link to="/fcl/core-banking">Core Banking overview</Link>.
              </>
            }
          />
        </div>
      </DocsLayout>
    );
  }

  if (endpoint) {
    return (
      <>
        <SEO
          noindex
          title={`${endpoint.name} - Core Banking - Scan Africa Documentation`}
          description={`Core Banking ${endpoint.path}`}
          keywords={`FCL Core Banking ${endpoint.path}`}
          url={`https://ottoafrica.com/fcl/core-banking/${endpoint.id}`}
        />
        <DocsLayout
          currentPage={`/fcl/core-banking/${endpoint.id}`}
          onThisPageItems={[
            { href: "#overview", label: "Overview" },
            { href: "#reference", label: "Reference" },
          ]}
        >
          <div className="docs-content">
            <PageIntro
              eyebrow={`Core Banking · ${endpoint.group}`}
              title={endpoint.name}
              lead={
                endpoint.mutates
                  ? "This request changes banking records. A successful Field posting does not mean that an external payment completed."
                  : "This request reads banking information."
              }
              notFor={
                <>
                  For the other calls, see the <Link to="/fcl/core-banking">Core Banking overview</Link>.
                </>
              }
            />
            <Facts
              items={[
                { label: "Base URL", value: c(`${inventory.baseUrl}/`) },
                { label: "Sign in", value: <>{c("x-api-key")}. The Core Banking key only.</> },
              ]}
            />
            <div id="reference">{endpointRef(endpoint)}</div>
          </div>
        </DocsLayout>
      </>
    );
  }

  const groups = [...new Set(inventory.endpoints.map((row) => row.group))];
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide", label: "Call Core Banking" },
    { href: "#notes", label: "Field names", depth: 2 },
    { href: "#reference", label: "Reference" },
    ...groups.map((group) => ({ href: `#${slug(group)}`, label: group, depth: 2 })),
  ];

  return (
    <>
      <SEO
        noindex
        title="Core Banking API - Scan Africa Documentation"
        description="FCL Core Banking for account enquiry, facilities, investments, and Field postings."
        keywords="FCL Core Banking, Field Deposit, Field Withdrawal"
        url="https://ottoafrica.com/fcl/core-banking"
      />
      <DocsLayout currentPage="/fcl/core-banking" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Core Banking"
            title="Core Banking API"
            lead="Core Banking supplies account, investment, and facility enquiry. It also supplies CBS Field postings for existing customers."
            notFor={
              <>
                Field postings record ledger changes. They do not move external money. To pay out, use the{" "}
                <Link to="/fcl/gateway">Payment Gateway</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base URL", value: c(`${inventory.baseUrl}/`) },
              { label: "Sign in", value: <>{c("x-api-key")}. Use the separate Core Banking key. Not the Payment Gateway key.</> },
              { label: "Method", value: <>Every call is {c("POST")} with a JSON body.</> },
              { label: "Success", value: <>HTTP 200 with {c("success: true")} and code {c("0")}.</> },
            ]}
          />

          <Part id="guide" label="Guide" title="Call Core Banking">
            Do these steps in this order.
          </Part>

          <Steps>
            <Step title="Get access approved">
              <p>Ask FCL to approve access from your backend server.</p>
              <p>Send local requests through that server. Use a secure connection.</p>
            </Step>
            <Step title="Check the customer" call={{ method: "POST", path: "/accounts/enquiry", href: "#enquiry" }}>
              <p>Call an enquiry first. Make sure that the customer has authority for the account.</p>
            </Step>
            <Step title="Post a Field entry" optional call={{ method: "POST", path: "/agents/field-deposit", href: "#field-deposit" }}>
              <p>Post Field entries only for existing customers.</p>
              <p>Keep one operation id from the submit to the reconciliation.</p>
            </Step>
            <Step title="Read the result">
              <p>Treat only code {c("0")} as a success. Treat this result as separate from Gateway and Unified results.</p>
            </Step>
          </Steps>

          <Note title="Recorded check">
            <p>
              {inventory.testedAt.slice(0, 10)}: {inventory.responseObservation}
            </p>
            <p>
              The Scan backend records a later live Field Deposit success: HTTP 200, {c("success: true")}, code {c("0")}, message{" "}
              {c("Success")}.
            </p>
          </Note>

          <h3 id="notes">Field names</h3>
          <p>The field name casing is different between calls. Send each name exactly as shown.</p>
          <SimpleTable head={["Call", "Field"]} rows={CONTRACT_ROWS} />

          <Part id="reference" label="Reference" title="Calls">
            Body fields come from the FCL sample bodies. The samples do not show which fields FCL requires.
          </Part>

          {groups.map((group) => (
            <section key={group}>
              <h3 className="docs-ref-group" id={slug(group)}>
                {group}
              </h3>
              {inventory.endpoints.filter((row) => row.group === group).map(endpointRef)}
            </section>
          ))}
        </div>
      </DocsLayout>
    </>
  );
};

export default CoreBanking;
