import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../../layout/DocsLayout";
import SEO from "../../../components/SEO";
import EndpointRef from "../../../components/EndpointRef";
import CodeBlock from "../../../components/CodeBlock";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable, Note } from "../../../components/docs/Guide";
import {
  CLIENT_ID,
  INTEGRATION_CODE,
  MERCHANT_ID,
  PUBLIC_BASE_URL,
} from "../../../data/fcl/constants";
import { getEndpoint } from "../../../data/fcl/endpoints";
import "../docs.css";

const c = (text) => <code>{text}</code>;

const KEY = getEndpoint("create-api-key");
const KEY_PATH = `/api/v1/merchants/${CLIENT_ID}/api-keys`;

const HEADER_EXAMPLE = `curl -X GET "${PUBLIC_BASE_URL}/api/v1/merchants/callback-url" \\
  -H "X-Api-Key: YOUR_API_KEY"`;

const HEADER_ROWS = [
  [c("X-Api-Key"), "The merchant API key from FCL, or a rotated key."],
  [c("Content-Type"), <>{c("application/json")} on requests with a body.</>],
];

const CREDENTIAL_ROWS = [
  [
    "Client ID",
    c(CLIENT_ID),
    <>Only for {c(KEY_PATH)}. The same value as the merchant code. Not {c(INTEGRATION_CODE)}.</>,
  ],
  [
    "Merchant",
    c(MERCHANT_ID),
    "Identifies this merchant with FCL. Do not send it as a request header on collections.",
  ],
];

/**
 * Payment Gateway authentication.
 */
const GatewayAuthentication = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide", label: "Authenticate a call" },
    { href: "#header", label: "API key header", depth: 2 },
    { href: "#credentials", label: "Client ID and merchant", depth: 2 },
    { href: "#reference", label: "Reference" },
    { href: "#ref-key", label: "Create or rotate a key", depth: 2 },
  ];

  return (
    <>
      <SEO
        noindex
        title="Payment Gateway Authentication - Scan Africa Documentation"
        description="Authenticate to the FCL Payment Gateway with the X-Api-Key header."
        keywords="FCL Payment Gateway authentication, X-Api-Key, fpk_"
        url="https://ottoafrica.com/fcl/gateway-authentication"
      />
      <DocsLayout currentPage="/fcl/gateway-authentication" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Payment Gateway"
            title="Payment Gateway authentication"
            lead="Almost every Payment Gateway request needs the X-Api-Key header. This is not Scan Bearer authentication."
            notFor={
              <>
                For partner Bearer keys, see <Link to="/docs/authentication">Scan authentication</Link>. Partners never send{" "}
                {c("fpk_")} keys from an app.
              </>
            }
          />

          <Facts
            items={[
              { label: "Header", value: <>{c("X-Api-Key")}. Do not send {c("Authorization: Bearer")}.</> },
              { label: "Key format", value: <>Starts with {c("fpk_")}.</> },
              { label: "Lifetime", value: "30 minutes by default on the live host." },
              { label: "Exception", value: <>The create key call uses only {c("clientId")} in the path.</> },
            ]}
          />

          <Part id="guide" label="Guide" title="Authenticate a call">
            Scan {c("sk_")} keys and FCL {c("fpk_")} keys are different contracts. A mixed key fails on both hosts.
          </Part>

          <Steps>
            <Step title="Create a key" call={{ method: "POST", path: KEY_PATH, href: "#ref-key" }}>
              <p>Send an empty JSON body. Do not send {c("X-Api-Key")}.</p>
              <p>Store {c("apiKey")} immediately. The response shows it one time.</p>
            </Step>
            <Step title="Send the key on each call">
              <p>Put the key in the {c("X-Api-Key")} header of each Gateway request.</p>
              <CodeBlock language="bash" code={HEADER_EXAMPLE} />
            </Step>
            <Step title="Rotate the key before it expires">
              <p>Send the create key call again. The new key replaces the previous key.</p>
              <p>If a call returns 401, check the key first.</p>
            </Step>
          </Steps>

          <h3 id="header">API key header</h3>
          <SimpleTable head={["Header", "Value"]} rows={HEADER_ROWS} />

          <h3 id="credentials">Client ID and merchant</h3>
          <SimpleTable head={["Credential", "Value", "Used for"]} rows={CREDENTIAL_ROWS} />
          <Note tone="warning" title="Protect the client ID">
            <p>
              A person who has {c("clientId")} can create a new live key and revoke the previous key. Protect {c("clientId")} like a
              password.
            </p>
          </Note>

          <Part id="reference" label="Reference" title="Calls">
            What each call takes and what it returns.
          </Part>

          <EndpointRef
            id="ref-key"
            method="POST"
            path={KEY_PATH}
            summary="Issues a new merchant API key and replaces the previous key. The clientId in the path is the only authentication."
            headers={[{ name: "Content-Type", type: "string", required: true, description: c("application/json") }]}
            pathParams={[
              { name: "clientId", type: "string", required: true, description: <>Use {c(CLIENT_ID)} on the public host. Not {c(INTEGRATION_CODE)}.</> },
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
            requestNote={<>Send {c("{}")}. Do not send {c("X-Api-Key")}.</>}
            response={KEY.responseExample}
            states={[
              { code: "200", tone: "ok", detail: "The gateway issued the key. The previous key stops working." },
              { code: "4xx", tone: "error", detail: <>The {c("clientId")} is not valid or not known, or {c("ttl")} has a bad format.</> },
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default GatewayAuthentication;
