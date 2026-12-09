import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable, Note } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;
const FF = "/api/customer/funding-flows";
const MF = "/api/money-flow/v1";

const SNAPSHOT = `{
  "message": "success",
  "data": {
    "id": "FL-6ba7b816",
    "status": "PENDING",
    "customerStatus": "PENDING",
    "settlement": null,
    "status_label": "Processing payment",
    "status_detail": null,
    "cancellable": true,
    "product": "WALLET",
    "mode": "MOMO",
    "amountMinor": 2000,
    "currency": "GHS",
    "reason": null,
    "statusUrl": "/api/customer/funding-flows/FL-6ba7b816",
    "refreshUrl": "/api/customer/funding-flows/FL-6ba7b816/refresh",
    "legs": [
      {
        "kind": "DEBIT",
        "reference": "leg_1",
        "state": "PLANNED",
        "providerRef": null,
        "correlationId": null,
        "checkoutUrl": null
      }
    ]
  }
}`;

const FLOW_ID = [{ name: "id", type: "string", required: true, description: <>The flow id. It is {c("result.reference")} on the money-flow transaction.</> }];

const INTENT_ROWS = [
  [c("TOPUP_WALLET"), "Pays into the own Scan wallet of the caller.", "Customer and business"],
  [c("SAVE_TOPUP"), "Pays into a savings goal.", "Customer"],
  [c("INVEST_TOPUP"), <>Pays into a fixed deposit. Submit with {c('acknowledgements: ["INVESTMENT_RISK"]')} when the quote asks for it.</>, "Customer"],
  [c("INVEST_OPEN"), "Opens a new fixed deposit. The same acknowledgement applies.", "Customer"],
];

const STATUS_ROWS = [
  [c("PENDING"), "The flow is with MoMo, a card, or the credit after a debit."],
  [c("SUCCESS"), "The flow is complete. Show the money-flow transaction."],
  [c("FAILED"), "The payer did not approve, or the processor declined. A late approval can still credit."],
  [c("REFUND_PENDING"), "A refund is in progress."],
  [c("REVERSED"), "Scan put the money back."],
  [c("REVIEW_REQUIRED"), "Scan holds the flow for a person to check."],
];

/**
 * Funding flows: the processor record under a money-flow top-up.
 */
const FundingFlows = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide", label: "Follow a top-up" },
    { href: "#intents", label: "Top-up intents", depth: 2 },
    { href: "#statuses", label: "Flow statuses", depth: 2 },
    { href: "#reference", label: "Reference" },
    { href: "#ref-read", label: "Read a flow", depth: 2 },
    { href: "#ref-refresh", label: "Refresh", depth: 2 },
    { href: "#ref-cancel", label: "Cancel", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Funding Flows API - Scan Africa Documentation"
        description="Read, refresh, or cancel an in-progress wallet or plan top-up. New money starts on the money-flow API."
        keywords="Scan funding flow, wallet top-up, money flow, MoMo, card"
        url="https://ottoafrica.com/docs/funding-flows"
      />
      <DocsLayout currentPage="/docs/funding-flows" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Payments"
            title="Funding flows"
            lead="A funding flow is the processor record under a top-up that is still with MoMo or a card. It holds the legs, the checkout link, and the provider reference."
            notFor={
              <>
                To show a payment status, read the transaction in <Link to="/docs/transfers#ref-read">Transfers</Link>. Use this page only for processor detail.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base path", value: <>{c(FF)}. A business uses {c("/api/merchant/funding-flows")}.</> },
              { label: "Starts on", value: <>{c(MF)}. You do not create a flow here.</> },
              { label: "Owner", value: "The caller can read only their own flows." },
            ]}
          />

          <Part id="guide" label="Guide" title="Follow a top-up">
            Start the top-up on money flow. Use the flow calls only for processor detail.
          </Part>
          <Steps>
            <Step title="Start the top-up" call={{ method: "POST", path: `${MF}/transactions`, href: "/docs/transfers#ref-submit" }}>
              <p>
                Quote and submit a top-up intent as in <Link to="/docs/transfers">Transfers</Link>. See <a href="#intents">Top-up intents</a>.
              </p>
            </Step>
            <Step title="Show the transaction status" call={{ method: "GET", path: `${MF}/transactions/:id`, href: "/docs/transfers#ref-read" }}>
              <p>
                Read the transaction until its status is final. This read loads the flow and maps it to the money-flow status.
              </p>
            </Step>
            <Step title="Read the flow when you need detail" optional call={{ method: "GET", path: `${FF}/:id`, href: "#ref-read" }}>
              <p>
                While the transaction settles, {c("result.reference")} is the flow id. The flow shows each leg and the checkout link.
              </p>
            </Step>
            <Step title="Refresh or cancel" optional call={{ method: "POST", path: `${FF}/:id/cancel`, href: "#ref-cancel" }}>
              <p>Refresh asks the processor again. Cancel stops a prompt that the payer did not approve.</p>
            </Step>
          </Steps>

          <h3 id="intents">Top-up intents</h3>
          <SimpleTable head={["Intent", "What it does", "Session"]} rows={INTENT_ROWS} />

          <h3 id="statuses">Flow statuses</h3>
          <p>Show the money-flow status to the person. These are the processor statuses.</p>
          <SimpleTable head={["Status", "Meaning"]} rows={STATUS_ROWS} />

          <Part id="reference" label="Reference" title="Calls">
            Customer and business use the same three calls. On a business session, replace {c("customer")} with {c("merchant")} in the path.
          </Part>

          <EndpointRef
            id="ref-read"
            method="GET"
            path={`${FF}/:id`}
            summary="Reads the flow. This read does not change the flow."
            pathParams={FLOW_ID}
            returns={[
              { name: "status", type: "string", description: <>See <a href="#statuses">Flow statuses</a>.</> },
              { name: "cancellable", type: "boolean", description: "True while the cancel call can stop the prompt." },
              { name: "product", type: "string", description: <>For example {c("WALLET")}.</> },
              { name: "mode", type: "string", description: <>For example {c("MOMO")}.</> },
              { name: "amountMinor", type: "integer", description: "The amount in pesewas." },
              { name: "feeMinor", type: "integer", description: "The fee, only when Scan charged one." },
              { name: "legs", type: "object[]", description: <>Each leg has {c("kind")}, {c("reference")}, {c("state")}, {c("providerRef")}, {c("correlationId")}, and {c("checkoutUrl")}.</> },
              { name: "statusUrl", type: "string", description: "The path of this read." },
              { name: "refreshUrl", type: "string", description: "The path of the refresh call." },
            ]}
            response={SNAPSHOT}
            states={[
              { code: "PENDING", tone: "pending", detail: "The flow is with MoMo, a card, or the credit." },
              { code: "SUCCESS", tone: "ok", detail: "The flow is complete." },
              { code: "FAILED", tone: "failed", detail: "The payer did not approve, or the processor declined." },
              { code: "REFUND_PENDING", tone: "pending", detail: "A refund is in progress." },
              { code: "REVERSED", tone: "failed", detail: "Scan put the money back." },
              { code: "REVIEW_REQUIRED", tone: "error", detail: "A person must check the flow." },
            ]}
          />
          <EndpointRef
            id="ref-refresh"
            method="POST"
            path={`${FF}/:id/refresh`}
            summary="Asks the processor again and continues steps that the payer approved. Send an empty body. Returns the same object as the read."
            pathParams={FLOW_ID}
            response={SNAPSHOT}
            states={[{ code: "200", tone: "ok", detail: "The object shows the latest processor state." }]}
          />
          <EndpointRef
            id="ref-cancel"
            method="POST"
            path={`${FF}/:id/cancel`}
            summary={<>Stops a MoMo or card prompt that the payer did not approve. Send an empty body. {c(`POST ${MF}/transactions/:id/cancel`)} does the same.</>}
            pathParams={FLOW_ID}
            response={SNAPSHOT}
            states={[
              { code: "200", tone: "ok", detail: "Scan stopped the prompt." },
              { code: "409 NOT_CANCELLABLE", tone: "error", detail: "The payment is with the bank or provider, or it is complete." },
            ]}
          />
          <Note tone="warning">
            <p>A late approval after a cancel still credits the money.</p>
          </Note>
        </div>
      </DocsLayout>
    </>
  );
};

export default FundingFlows;
