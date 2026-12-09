import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../../layout/DocsLayout";
import SEO from "../../../components/SEO";
import EndpointRef from "../../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable } from "../../../components/docs/Guide";
import inventory from "../../../data/fcl/unifiedApi.json";
import "../docs.css";

const c = (text) => <code>{text}</code>;

const PIN_CREATE_EXAMPLE = `{
  "customerId": "<cbs-customer-id>",
  "pin": "147258",
  "confirmPin": "147258",
  "securityQuestionId": "<question-id>",
  "securityAnswer": "<answer>"
}`;

const PIN_VERIFY_EXAMPLE = `{
  "customerId": "<cbs-customer-id>",
  "pin": "147258"
}`;

const PIN_UPDATE_EXAMPLE = `{
  "customerId": "<cbs-customer-id>",
  "securityQuestionId": "<question-id>",
  "securityAnswer": "<answer>",
  "newPin": "258369",
  "confirmPin": "258369"
}`;

const PIN_FORGOT_EXAMPLE = `{
  "customerId": "<cbs-customer-id>",
  "securityQuestionId": "<question-id>",
  "securityAnswer": "<answer>"
}`;

const PIN_RESET_EXAMPLE = `{
  "customerId": "<cbs-customer-id>",
  "referenceId": "<referenceId from /pin/forgot>",
  "otpCode": "123456",
  "newPin": "258369",
  "confirmPin": "258369"
}`;

const RULE_ROWS = [
  ["Format", "Exactly six digits."],
  ["Sequence", "Do not use digits that increase by one, or digits that decrease by one."],
  ["Repeats", "Do not use six identical digits. Do not use more than three identical digits in a row."],
  ["History", "On update, the new PIN must not match any of the last five PINs."],
  ["Lock", "Three verify failures in a row lock verification for 30 minutes."],
  ["Retry", "Do not retry a failed PIN verify automatically."],
];

const CUSTOMER_ID = {
  name: "customerId",
  type: "string",
  required: true,
  description: "The Core Banking customer id. 64 characters or fewer.",
};
const QUESTION_ID = {
  name: "securityQuestionId",
  type: "string",
  required: true,
  description: <>The {c("questionId")} from the question list. 32 characters or fewer.</>,
};
const ANSWER = {
  name: "securityAnswer",
  type: "string",
  required: true,
  description: "The answer of the customer. 128 characters or fewer.",
};
const SIX = (name, text) => ({ name, type: "string", required: true, description: `${text} Six digits.` });

const scopeOf = (path, method) =>
  inventory.endpoints.find((row) => row.path === path && row.method === method)?.scope?.replace(/\.$/, "");

const QUESTION_RETURNS = [
  { name: "success", type: "boolean", description: c("true") },
  { name: "data[].questionId", type: "string", description: "Send this as securityQuestionId." },
  { name: "data[].question", type: "string", description: "The question text. Show it to the customer." },
  { name: "data[].displayOrder", type: "number", description: "The display order." },
];

/**
 * FCL PIN Management on Unified External Channels (/pin/*).
 */
const PinManagement = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide", label: "Create and verify a PIN" },
    { href: "#recover", label: "Change or recover a PIN" },
    { href: "#rules", label: "PIN rules", depth: 2 },
    { href: "#reference", label: "Reference" },
    { href: "#ref-questions", label: "Security questions", depth: 2 },
    { href: "#ref-create", label: "Create a PIN", depth: 2 },
    { href: "#ref-verify", label: "Verify a PIN", depth: 2 },
    { href: "#ref-update", label: "Update a PIN", depth: 2 },
    { href: "#ref-forgot", label: "Start recovery", depth: 2 },
    { href: "#ref-reset", label: "Reset a PIN", depth: 2 },
    { href: "#ref-scan", label: "Scan paths", depth: 2 },
  ];

  return (
    <>
      <SEO
        noindex
        title="PIN Management - Scan Africa Documentation"
        description="FCL Unified External Channels PIN Management: create, verify, update, and recover a six-digit customer PIN."
        keywords="FCL PIN Management, security questions, transaction PIN"
        url="https://ottoafrica.com/fcl/pin-management"
      />
      <DocsLayout currentPage="/fcl/pin-management" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Unified Channels"
            title="PIN Management"
            lead="FCL keeps the customer PIN. The PIN has six digits. Setup stores one security question and one answer."
            notFor={
              <>
                Partners call the Scan PIN paths, not this host. See <Link to="/docs/pin">transaction PIN</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base URL", value: c(inventory.verification.baseUrl) },
              { label: "Sign in", value: <>{c("X-API-KEY")} partner key. See <Link to="/fcl/unified">Unified</Link>.</> },
              { label: "Success", value: <>The body has {c("success: true")}.</> },
              { label: "Lock", value: "Three verify failures in a row lock verification for 30 minutes." },
            ]}
          />

          <Part id="guide" label="Guide" title="Create and verify a PIN">
            Do these steps in this order. Each step links to its call in the reference.
          </Part>

          <Steps>
            <Step title="Get the security questions" call={{ method: "GET", path: "/pin/security-questions", href: "#ref-questions" }}>
              <p>Show the question text to the customer. Keep the {c("questionId")}.</p>
            </Step>
            <Step title="Create the PIN" call={{ method: "POST", path: "/pin/create", href: "#ref-create" }}>
              <p>Send the customer id, the PIN, the PIN again, the question id, and the answer.</p>
              <p>Check the PIN against the <a href="#rules">PIN rules</a> first.</p>
            </Step>
            <Step title="Verify the PIN for each payment" call={{ method: "POST", path: "/pin/verify", href: "#ref-verify" }}>
              <p>Send the customer id and the PIN.</p>
              <p>If the verify fails, ask the customer again. Do not retry automatically.</p>
            </Step>
          </Steps>

          <Part id="recover" label="Guide" title="Change or recover a PIN">
            The customer must answer the security question in both tasks.
          </Part>

          <Steps>
            <Step title="Change the PIN" call={{ method: "PUT", path: "/pin/update", href: "#ref-update" }}>
              <p>Send the question id, the answer, the new PIN, and the new PIN again.</p>
              <p>The new PIN must not match any of the last five PINs.</p>
            </Step>
            <Step title="Start recovery" call={{ method: "POST", path: "/pin/forgot", href: "#ref-forgot" }}>
              <p>Use this when the customer forgot the PIN. Get the question of the customer from GET {c("/pin/security-questions/{customerId}")}.</p>
              <p>Send the question id and the answer. Keep the {c("referenceId")} from the response.</p>
              <p>FCL sends a one-time reset code to the registered contact of the customer.</p>
            </Step>
            <Step title="Reset the PIN" call={{ method: "POST", path: "/pin/reset", href: "#ref-reset" }}>
              <p>Send the {c("referenceId")}, the six-digit reset code, the new PIN, and the new PIN again.</p>
            </Step>
          </Steps>

          <h3 id="rules">PIN rules</h3>
          <SimpleTable head={["Rule", "Detail"]} rows={RULE_ROWS} />

          <Part id="reference" label="Reference" title="Calls">
            Paths are relative to the Unified base URL.
          </Part>

          <EndpointRef
            id="ref-questions"
            method="GET"
            path="/pin/security-questions"
            summary={<>Lists the active security questions. To get the question of one customer, send GET {c("/pin/security-questions/{customerId}")}.</>}
            returns={QUESTION_RETURNS}
            states={[{ code: "200", tone: "ok", detail: <>The body has {c("success: true")}.</> }]}
          />

          <EndpointRef
            id="ref-create"
            method="POST"
            path="/pin/create"
            summary={<>Creates the first PIN of the customer and stores the recovery answer. Scope: {c(scopeOf("/pin/create", "POST"))}.</>}
            body={[CUSTOMER_ID, SIX("pin", "The new PIN."), SIX("confirmPin", "The same PIN again."), QUESTION_ID, ANSWER]}
            request={PIN_CREATE_EXAMPLE}
            states={[
              { code: "200 or 201", tone: "ok", detail: <>FCL created the PIN. The body has {c("success: true")}.</> },
            ]}
          />

          <EndpointRef
            id="ref-verify"
            method="POST"
            path="/pin/verify"
            summary="Checks the PIN of one customer. Do not retry a failed verify automatically."
            body={[CUSTOMER_ID, SIX("pin", "The PIN that the customer entered.")]}
            request={PIN_VERIFY_EXAMPLE}
            states={[
              { code: "200 PIN_VERIFIED", tone: "ok", detail: <>The PIN matches. The body has {c("success: true")}.</> },
              { code: "401", tone: "failed", detail: "The PIN is wrong." },
              { code: "Locked", tone: "failed", detail: <>Three failures in a row lock verification for 30 minutes. Scan treats HTTP 429, a code with {c("LOCK")}, or {c("data.lockedUntil")} as locked.</> },
            ]}
          />

          <EndpointRef
            id="ref-update"
            method="PUT"
            path="/pin/update"
            summary="Changes the PIN after the customer answers the security question. The new PIN must not match any of the last five PINs."
            body={[CUSTOMER_ID, QUESTION_ID, ANSWER, SIX("newPin", "The new PIN."), SIX("confirmPin", "The new PIN again.")]}
            request={PIN_UPDATE_EXAMPLE}
            states={[{ code: "200", tone: "ok", detail: <>FCL changed the PIN. The body has {c("success: true")}.</> }]}
          />

          <EndpointRef
            id="ref-forgot"
            method="POST"
            path="/pin/forgot"
            summary="Checks the security answer and sends a one-time reset code to the registered contact of the customer."
            body={[CUSTOMER_ID, QUESTION_ID, ANSWER]}
            returns={[
              { name: "data.referenceId", type: "string", description: <>Send this to {c("/pin/reset")}.</> },
              { name: "data.maskedDestination", type: "string", description: "Where FCL sent the code, with part of the value hidden." },
              { name: "data.expiresInSeconds", type: "number", description: "The time until the code expires." },
              { name: "data.message", type: "string", description: "A message from FCL." },
            ]}
            request={PIN_FORGOT_EXAMPLE}
            states={[{ code: "200", tone: "ok", detail: <>FCL started recovery. The body has {c("success: true")}.</> }]}
          />

          <EndpointRef
            id="ref-reset"
            method="POST"
            path="/pin/reset"
            summary="Uses the recovery referenceId and the six-digit reset code to set a new PIN. It can also replace the security question."
            body={[
              CUSTOMER_ID,
              { name: "referenceId", type: "string", required: true, description: <>From {c("/pin/forgot")}.</> },
              SIX("otpCode", "The reset code that the customer received."),
              SIX("newPin", "The new PIN."),
              SIX("confirmPin", "The new PIN again."),
              { name: "newSecurityQuestionId", type: "string", description: "A new question id. Send it with newSecurityAnswer." },
              { name: "newSecurityAnswer", type: "string", description: "A new answer. Send it with newSecurityQuestionId." },
            ]}
            request={PIN_RESET_EXAMPLE}
            states={[{ code: "200", tone: "ok", detail: <>FCL reset the PIN. The body has {c("success: true")}.</> }]}
          />

          <h3 className="docs-ref-group" id="ref-scan">
            Scan paths
          </h3>
          <p>
            External developers call the public Scan PIN API. Scan maps the {c("/profile/pin")} paths to these Unified endpoints. Scan
            does not keep a local PIN table. See <Link to="/docs/pin">transaction PIN</Link> and the{" "}
            <Link to="/fcl/unified-reference">Unified endpoint reference</Link>.
          </p>
        </div>
      </DocsLayout>
    </>
  );
};

export default PinManagement;
