import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../../layout/DocsLayout";
import SEO from "../../../components/SEO";
import EndpointRef from "../../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, Note } from "../../../components/docs/Guide";
import {
  CLIENT_ID,
  COLLECTION_MIN_GHS,
  DEFAULT_CALLBACK_URL,
  MERCHANT_ID,
  PUBLIC_BASE_URL,
} from "../../../data/fcl/constants";
import { getEndpoint } from "../../../data/fcl/endpoints";
import "../docs.css";

const c = (text) => <code>{text}</code>;

const KEY = getEndpoint("create-api-key");
const CALLBACK = getEndpoint("set-callback-url");
const COLLECT = getEndpoint("create-momo-collection");
const STATUS = getEndpoint("get-collection-status");

const KEY_PATH = `/api/v1/merchants/${CLIENT_ID}/api-keys`;

const COLLECT_REQUEST = `{
  "customerMsisdn": "233241234567",
  "network": "MTN",
  "amount": "0.10",
  "reference": "ORDER-1001",
  "description": "Order payment",
  "callbackUrl": "${DEFAULT_CALLBACK_URL}"
}`;

const API_KEY_HEADER = {
  name: "X-Api-Key",
  type: "string",
  required: true,
  description: "The merchant API key from step 1.",
};

/**
 * Payment Gateway quickstart: from no key to a first collection.
 */
const GatewayQuickstart = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide", label: "Make a first collection" },
    { href: "#reference", label: "Reference" },
    { href: "#ref-key", label: "Create an API key", depth: 2 },
    { href: "#ref-callback", label: "Set the callback URL", depth: 2 },
    { href: "#ref-collect", label: "Create a collection", depth: 2 },
    { href: "#ref-status", label: "Read the status", depth: 2 },
  ];

  return (
    <>
      <SEO
        noindex
        title="Payment Gateway Quickstart - Scan Africa Documentation"
        description="Collect GHS with the FCL Payment Gateway: create an API key, register a webhook, then create a collection."
        keywords="FCL Payment Gateway quickstart, mobile money collection"
        url="https://ottoafrica.com/fcl/gateway-quickstart"
      />
      <DocsLayout currentPage="/fcl/gateway-quickstart" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Payment Gateway"
            title="Payment Gateway quickstart"
            lead="Collect GHS from a mobile money wallet in a lab. Card checkout and disbursements use the same pattern."
            notFor={
              <>
                This is not the Scan partner quickstart. Partners use{" "}
                <Link to="/docs/payments">Scan Payments</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base URL", value: c(PUBLIC_BASE_URL) },
              { label: "Client ID", value: c(CLIENT_ID) },
              { label: "Merchant", value: c(MERCHANT_ID) },
              { label: "Access", value: "FCL must approve backend access to the Payment Gateway." },
              { label: "Amounts", value: <>GHS as a decimal string. Collections start at {c(COLLECTION_MIN_GHS)} GHS.</> },
            ]}
          />

          <Part id="guide" label="Guide" title="Make a first collection">
            Do these steps in this order. Each step links to its call in the reference.
          </Part>

          <Steps>
            <Step title="Get an API key" call={{ method: "POST", path: KEY_PATH, href: "#ref-key" }}>
              <p>Send an empty JSON body. Do not send {c("X-Api-Key")} on this call.</p>
              <p>Store {c("apiKey")} immediately. The response shows it one time. The key starts with {c("fpk_")}.</p>
            </Step>
            <Step title="Register a webhook" call={{ method: "PUT", path: CALLBACK.path, href: "#ref-callback" }}>
              <p>Send a public HTTPS URL. The gateway posts the final status to this URL.</p>
              <p>
                You can also send {c("callbackUrl")} on each create. See <Link to="/fcl/gateway-webhooks">Webhooks</Link>.
              </p>
            </Step>
            <Step title="Create a collection" call={{ method: "POST", path: COLLECT.path, href: "#ref-collect" }}>
              <p>Send the network, the wallet number, the amount, and a unique reference.</p>
              <p>The amount must be at least {c(COLLECTION_MIN_GHS)} GHS. The customer gets a prompt on the wallet.</p>
            </Step>
            <Step title="Save the providerRef">
              <p>Save {c("providerRef")} from the create response.</p>
              <p>HTTP 200 means the gateway accepted the request. Do not mark the order as paid yet.</p>
            </Step>
            <Step title="Wait for the final status" call={{ method: "GET", path: STATUS.path, href: "#ref-status" }}>
              <p>Settle the order on the callback status {c("SUCCESS")} or {c("FAILED")}.</p>
              <p>Read the status with {c("providerRef")} as a backup.</p>
            </Step>
          </Steps>

          <Note tone="warning" title="The callback is the primary success signal">
            <p>A status read can stay {c("PENDING")} or {c("FAILED")} while the webhook holds the real result.</p>
            <p>The gateway sends one callback attempt with no retry.</p>
          </Note>

          <Part id="reference" label="Reference" title="Calls in this guide">
            What each call takes and what it returns. The <Link to="/fcl/gateway-reference">endpoint reference</Link> lists every call.
          </Part>

          <EndpointRef
            id="ref-key"
            method="POST"
            path={KEY_PATH}
            summary="Issues a new merchant API key and replaces the previous key. The clientId in the path is the only authentication."
            headers={[{ name: "Content-Type", type: "string", required: true, description: c("application/json") }]}
            pathParams={[
              { name: "clientId", type: "string", required: true, description: <>Use {c(CLIENT_ID)} on the public host.</> },
            ]}
            body={[
              { name: "ttl", type: "string", description: <>Key lifetime as an ISO 8601 duration, for example {c('"PT30M"')}. Omit it to use the server default.</> },
            ]}
            returns={[
              { name: "apiKey", type: "string", description: <>Starts with {c("fpk_")}. Shown one time.</> },
              { name: "expiresAt", type: "string", description: "The time the key expires." },
              { name: "expiresInMinutes", type: "integer", description: "30 with an empty body. This is the server default." },
            ]}
            request={KEY.requestBody}
            response={KEY.responseExample}
            states={[
              { code: "200", tone: "ok", detail: "The gateway issued the key." },
              { code: "4xx", tone: "error", detail: <>The {c("clientId")} is not valid or not known, or {c("ttl")} has a bad format.</> },
            ]}
          />

          <EndpointRef
            id="ref-callback"
            method="PUT"
            path={CALLBACK.path}
            summary={<>Registers the default webhook URL. Creates that do not send {c("callbackUrl")} use this URL.</>}
            headers={[API_KEY_HEADER, { name: "Content-Type", type: "string", required: true, description: c("application/json") }]}
            body={[
              { name: "callbackUrl", type: "string", description: <>Must match {c("^https?://.+")}. Send JSON {c("null")} to clear it. An empty string fails.</> },
            ]}
            returns={[
              { name: "merchantId", type: "string", description: "The merchant UUID." },
              { name: "callbackUrl", type: "string", description: <>The registered URL, or {c("null")}.</> },
            ]}
            request={CALLBACK.requestBody}
            response={CALLBACK.responseExample}
            states={[
              { code: "200", tone: "ok", detail: "The gateway saved the URL." },
              { code: "401 UNAUTHORIZED", tone: "error", detail: <>The {c("X-Api-Key")} is missing or not valid.</> },
              { code: "500 INTERNAL_ERROR", tone: "error", detail: <>Observed when {c("callbackUrl")} is an empty string.</> },
            ]}
          />

          <EndpointRef
            id="ref-collect"
            method="POST"
            path={COLLECT.path}
            summary="Starts a mobile money request to pay. The customer gets a prompt on the wallet. HTTP 200 means accepted, usually PENDING. It does not mean paid."
            headers={[API_KEY_HEADER, { name: "Content-Type", type: "string", required: true, description: c("application/json") }]}
            body={[
              { name: "customerMsisdn", type: "string", required: true, description: <>The wallet number in international format, for example {c("233241234567")}.</> },
              { name: "network", type: "string", required: true, description: <>{c("MTN")}, {c("TELECEL")}, or {c("AIRTELTIGO")}.</> },
              { name: "amount", type: "string", required: true, description: <>GHS as a decimal string. At least {c(COLLECTION_MIN_GHS)} GHS. Do not use 0.01.</> },
              { name: "reference", type: "string", required: true, description: "Your unique merchant reference. The gateway derives idempotency from the type and the reference." },
              { name: "description", type: "string", description: <>The payment description, for example {c("Order payment")}.</> },
              { name: "callbackUrl", type: "string", description: "The webhook URL for this request. It overrides the registered default." },
            ]}
            returns={[
              { name: "accepted", type: "boolean", description: "True when the gateway accepted the request." },
              { name: "status", type: "string", description: <>Usually {c("PENDING")} on create.</> },
              { name: "provider", type: "string", description: "The rail provider that the gateway used." },
              { name: "providerRef", type: "string", description: <>The gateway reference. A UUID or a {c("CL_")} value. Save it.</> },
              { name: "responseCode", type: "string", description: "The provider response code." },
              { name: "message", type: "string", description: "The provider message." },
            ]}
            request={COLLECT_REQUEST}
            response={COLLECT.responseExample}
            requestNote="The gateway does not take a currency field. The currency is always GHS."
            states={[
              { code: "200 PENDING", tone: "pending", detail: "The gateway accepted the request. Wait for the webhook." },
              { code: "401 UNAUTHORIZED", tone: "error", detail: <>The {c("X-Api-Key")} is missing or not valid.</> },
              { code: "502 ALL_PROVIDERS_FAILED", tone: "failed", detail: "No provider accepted the collection. Observed for a wallet number that is not valid." },
            ]}
          />

          <EndpointRef
            id="ref-status"
            method="GET"
            path={STATUS.path}
            summary="Reads the status of a MoMo collection. When the status is PENDING, the gateway refreshes it from the provider first."
            headers={[API_KEY_HEADER]}
            pathParams={[
              { name: "providerRef", type: "string", required: true, description: "The gateway reference from the create response." },
            ]}
            returns={[
              { name: "status", type: "string", description: <>{c("PENDING")}, {c("SUCCESS")}, or {c("FAILED")}.</> },
              { name: "providerRef", type: "string", description: "The gateway reference." },
              { name: "externalReference", type: "string", description: <>Can be {c("null")}.</> },
              { name: "financialTransactionId", type: "string", description: <>Can be {c("null")}.</> },
            ]}
            response={STATUS.responseExample}
            states={[
              { code: "PENDING", tone: "pending", detail: "Not final. Wait for the webhook." },
              { code: "SUCCESS", tone: "ok", detail: "The collection completed." },
              { code: "FAILED", tone: "failed", detail: "The collection failed. Check the webhook before you treat this as final." },
              { code: "401 UNAUTHORIZED", tone: "error", detail: <>The {c("X-Api-Key")} is missing or not valid.</> },
              { code: "404", tone: "error", detail: <>The {c("providerRef")} is not known. The body is empty.</> },
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default GatewayQuickstart;
