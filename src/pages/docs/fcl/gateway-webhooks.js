import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../../layout/DocsLayout";
import SEO from "../../../components/SEO";
import EndpointRef from "../../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable, ExampleSwitcher } from "../../../components/docs/Guide";
import {
  getEndpoint,
  WEBHOOK_FAILED_EXAMPLE,
  WEBHOOK_PAYLOAD_EXAMPLE,
} from "../../../data/fcl/endpoints";
import "../docs.css";

const c = (text) => <code>{text}</code>;

const SET = getEndpoint("set-callback-url");
const GET = getEndpoint("get-callback-url");

const API_KEY_HEADER = {
  name: "X-Api-Key",
  type: "string",
  required: true,
  description: "The merchant API key.",
};

const STATUS_ROWS = [
  [c("PENDING"), "The transaction is not final."],
  [c("SUCCESS"), "The transaction completed. Mark the order as paid."],
  [c("FAILED"), "The transaction failed. Do not mark the order as paid."],
];

/**
 * Payment Gateway webhooks.
 */
const GatewayWebhooks = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide", label: "Receive the final status" },
    { href: "#status", label: "Status values", depth: 2 },
    { href: "#reference", label: "Reference" },
    { href: "#ref-set", label: "Set the callback URL", depth: 2 },
    { href: "#ref-get", label: "Read the callback URL", depth: 2 },
    { href: "#ref-payload", label: "Webhook payload", depth: 2 },
  ];

  return (
    <>
      <SEO
        noindex
        title="Payment Gateway Webhooks - Scan Africa Documentation"
        description="Register and handle FCL Payment Gateway callback notifications."
        keywords="FCL webhook, callbackUrl, payment status"
        url="https://ottoafrica.com/fcl/gateway-webhooks"
      />
      <DocsLayout currentPage="/fcl/gateway-webhooks" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Payment Gateway"
            title="Payment Gateway webhooks"
            lead="The gateway posts JSON to a callback URL when a transaction reaches SUCCESS or FAILED. That callback is the primary success signal."
            notFor={
              <>
                For the create calls, see the <Link to="/fcl/gateway-reference">endpoint reference</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Which URL", value: <>The {c("callbackUrl")} on the create wins. Else the registered default.</> },
              { label: "URL format", value: <>Must match {c("^https?://.+")}.</> },
              { label: "Delivery", value: "One attempt. No retry." },
              { label: "Create HTTP 200", value: "Accepted only. Not paid." },
            ]}
          />

          <Part id="guide" label="Guide" title="Receive the final status">
            Without the webhook, Scan cannot mark a collection as paid on the rail.
          </Part>

          <Steps>
            <Step title="Register a default URL" call={{ method: "PUT", path: SET.path, href: "#ref-set" }}>
              <p>Do this one time. Creates that do not send {c("callbackUrl")} use this URL.</p>
              <p>To clear the URL, send JSON {c("null")}. The gateway rejects an empty string.</p>
            </Step>
            <Step title="Override the URL for one transaction" optional>
              <p>Send {c("callbackUrl")} on the create. This URL wins for that transaction.</p>
            </Step>
            <Step title="Handle the post" call={{ method: "POST", path: "{callbackUrl}", href: "#ref-payload" }}>
              <p>Find the transaction by {c("providerRef")} or {c("merchantReference")}.</p>
              <p>Mark the order as paid only on {c("SUCCESS")}.</p>
            </Step>
            <Step title="Read the status as a backup">
              <p>
                The gateway does not retry the callback. Read the status with {c("providerRef")} as a backup. See the{" "}
                <Link to="/fcl/gateway-reference">endpoint reference</Link>.
              </p>
              <p>When you set a callback URL, do not treat the status read alone as final.</p>
            </Step>
          </Steps>

          <h3 id="status">Status values</h3>
          <SimpleTable head={["status", "Meaning"]} rows={STATUS_ROWS} />

          <Part id="reference" label="Reference" title="Calls and payload">
            What each call takes and what the gateway sends.
          </Part>

          <EndpointRef
            id="ref-set"
            method="PUT"
            path={SET.path}
            summary={<>Registers the default webhook URL. Collection, disbursement, and checkout creates that do not send {c("callbackUrl")} use this URL.</>}
            headers={[API_KEY_HEADER, { name: "Content-Type", type: "string", required: true, description: c("application/json") }]}
            body={[
              { name: "callbackUrl", type: "string", description: <>Must match {c("^https?://.+")}. Send JSON {c("null")} to clear it. An empty string fails.</> },
            ]}
            returns={[
              { name: "merchantId", type: "string", description: "The merchant UUID." },
              { name: "callbackUrl", type: "string", description: <>The registered URL, or {c("null")}.</> },
            ]}
            request={SET.requestBody}
            response={SET.responseExample}
            states={[
              { code: "200", tone: "ok", detail: "The gateway saved the URL." },
              { code: "401 UNAUTHORIZED", tone: "error", detail: <>The {c("X-Api-Key")} is missing or not valid.</> },
              { code: "500 INTERNAL_ERROR", tone: "error", detail: <>Observed when {c("callbackUrl")} is an empty string. Send {c("null")} instead.</> },
            ]}
          />

          <EndpointRef
            id="ref-get"
            method="GET"
            path={GET.path}
            summary={<>Returns the merchant UUID and the registered default {c("callbackUrl")}. The value is {c("null")} when the merchant has no URL.</>}
            headers={[API_KEY_HEADER]}
            returns={[
              { name: "merchantId", type: "string", description: "The merchant UUID." },
              { name: "callbackUrl", type: "string", description: <>The registered URL, or {c("null")}.</> },
            ]}
            response={GET.responseExample}
            states={[
              { code: "200", tone: "ok", detail: "The gateway returned the URL." },
              { code: "401 UNAUTHORIZED", tone: "error", detail: <>The {c("X-Api-Key")} is missing or not valid. Bearer tokens do not work.</> },
            ]}
          />

          <EndpointRef
            id="ref-payload"
            method="POST"
            path="{callbackUrl}"
            summary="The gateway sends this JSON to your URL when a transaction reaches SUCCESS or FAILED."
            body={[
              { name: "providerRef", type: "string", description: "The gateway reference from the create response." },
              { name: "merchantReference", type: "string", description: <>The {c("reference")} that you sent on the create.</> },
              { name: "type", type: "string", description: <>The transaction type, for example {c("COLLECTION")} or {c("DISBURSEMENT")}.</> },
              { name: "network", type: "string", description: <>The wallet network. {c("null")} for a card checkout session.</> },
              { name: "msisdn", type: "string", description: <>The customer wallet for a collection or disbursement. The bank account number for a bank transfer. {c("null")} for card checkout.</> },
              { name: "status", type: "string", description: <>{c("SUCCESS")} or {c("FAILED")}.</> },
              { name: "amount", type: "string", description: "The amount in GHS as a decimal string." },
              { name: "currency", type: "string", description: c("GHS") },
              { name: "reason", type: "string", description: <>{c("null")} on {c("SUCCESS")}. On {c("FAILED")}, an explanation that a person can read.</> },
              { name: "updatedAt", type: "string", description: "The time of the status change. ISO 8601." },
            ]}
            states={[
              { code: "SUCCESS", tone: "ok", detail: "Mark the order as paid." },
              { code: "FAILED", tone: "failed", detail: <>Do not mark the order as paid. Read {c("reason")}.</> },
            ]}
          />

          <p>Pick a status to see its payload.</p>
          <ExampleSwitcher
            examples={[
              { label: "SUCCESS", code: WEBHOOK_PAYLOAD_EXAMPLE },
              { label: "FAILED", code: WEBHOOK_FAILED_EXAMPLE },
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default GatewayWebhooks;
