import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable, Note } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;
const CP = "/api/customer/profile";

const NEW_PIN = [
  { name: "new_pin", type: "string", required: true, description: "Six digits." },
  { name: "confirm_pin", type: "string", required: true, description: <>The same digits as {c("new_pin")}.</> },
];
const ANSWER = [
  { name: "security_question_id", type: "string", required: true, description: "The question that the user chose at setup." },
  { name: "security_answer", type: "string", required: true, description: "The answer of the user." },
];

const RULE_ROWS = [
  ["Length", "Exactly six digits."],
  ["Sequences", <>No digits that go up or down by one, for example {c("123456")} or {c("654321")}.</>],
  ["Repeats", <>Not six of the same digit. Not more than three of the same digit in a row.</>],
  ["Lock", "Three wrong PINs in a row lock the check for 30 minutes."],
];

/**
 * Transaction PIN: set, check, change, and recover.
 */
const PinDocs = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide-set", label: "Set the first PIN" },
    { href: "#guide-recover", label: "Change or recover a PIN" },
    { href: "#rules", label: "PIN rules", depth: 2 },
    { href: "#reference", label: "Reference" },
  ];

  return (
    <>
      <SEO
        title="Transaction PIN API - Scan Africa Documentation"
        description="Set, check, change, and recover the six-digit Scan transaction PIN."
        keywords="Scan PIN, transaction PIN, security questions"
        url="https://ottoafrica.com/docs/pin"
      />
      <DocsLayout currentPage="/docs/pin" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Identity"
            title="Transaction PIN"
            lead="A six-digit PIN approves money that leaves an account. Scan keeps the PIN. Your app only sends it."
            notFor={
              <>
                To check the PIN before a send, use {c("POST /api/money-flow/v1/auth/verify")} in <Link to="/docs/transfers#ref-verify">Transfers</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Customer path", value: c(CP) },
              { label: "Business path", value: <>Put {c("/api/merchant")} in place of {c("/api/customer")}. Create is {c("/api/merchant/profile/pin/create")}.</> },
              { label: "Recovery", value: "One security question, set with the PIN." },
            ]}
          />

          <Part id="guide-set" label="Guide" title="Set the first PIN">
            Do this when sign-in returns {c("pin_setup_required")}, or before the first send.
          </Part>
          <Steps>
            <Step title="Show the questions" call={{ method: "GET", path: `${CP}/pin/security-questions`, href: "#ref-questions" }}>
              <p>The user picks one question and types the answer.</p>
            </Step>
            <Step title="Set the PIN" call={{ method: "POST", path: `${CP}/create/transaction/pin`, href: "#ref-create" }}>
              <p>
                Send the PIN two times, the question id, and the answer. Check the <a href="#rules">PIN rules</a> in your app first.
              </p>
            </Step>
          </Steps>

          <Part id="guide-recover" label="Guide" title="Change or recover a PIN">
            The user who knows the answer can change the PIN. A user who forgot the PIN also gets a code.
          </Part>
          <Steps>
            <Step title="Change the PIN" optional call={{ method: "PUT", path: `${CP}/pin/update`, href: "#ref-update" }}>
              <p>Send the answer and the new PIN.</p>
            </Step>
            <Step title="Or ask for a reset code" optional call={{ method: "POST", path: `${CP}/pin/forgot`, href: "#ref-forgot" }}>
              <p>Send the answer. Scan sends a code and returns {c("reference_id")}.</p>
            </Step>
            <Step title="Reset with the code" optional call={{ method: "POST", path: `${CP}/pin/reset`, href: "#ref-reset" }}>
              <p>Send {c("reference_id")}, the code, and the new PIN.</p>
            </Step>
          </Steps>

          <h3 id="rules">PIN rules</h3>
          <SimpleTable head={["Rule", "Detail"]} rows={RULE_ROWS} />
          <Note tone="warning">
            <p>Do not retry a wrong PIN for the user. Ask the user to type it again.</p>
          </Note>

          <Part id="reference" label="Reference" title="Calls">
            These calls need the session of the user. The business calls use the same bodies.
          </Part>
          <EndpointRef
            id="ref-questions"
            method="GET"
            path={`${CP}/pin/security-questions`}
            summary="Lists the questions for a new PIN."
            response={`{
  "message": "success",
  "data": {
    "questions": [
      { "questionId": "q1", "question": "What city were you born in?", "displayOrder": 1 }
    ]
  }
}`}
            states={[{ code: "200", tone: "ok", detail: "data.questions is the list." }]}
          />
          <EndpointRef
            id="ref-create"
            method="POST"
            path={`${CP}/create/transaction/pin`}
            summary="Sets the first PIN."
            body={[
              { name: "pin", type: "string", required: true, description: "Six digits." },
              { name: "confirm_pin", type: "string", required: true, description: <>The same digits as {c("pin")}.</> },
              ...ANSWER,
            ]}
            request={`{
  "pin": "147258",
  "confirm_pin": "147258",
  "security_question_id": "q1",
  "security_answer": "<answer>"
}`}
            response={`{
  "message": "Pin created successfully!",
  "data": { "has_pin": true }
}`}
            states={[
              { code: "200", tone: "ok", detail: "The PIN is set." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "The digits do not match, or the question id is not known." },
            ]}
          />
          <EndpointRef
            method="POST"
            path={`${CP}/check_transaction_pin`}
            summary="Checks a PIN outside a send."
            body={[{ name: "pin", type: "string", required: true, description: "Six digits." }]}
            request={`{ "pin": "147258" }`}
            response={`{
  "message": "Pin verified successfully.",
  "data": null
}`}
            states={[
              { code: "200", tone: "ok", detail: "The PIN is correct." },
              { code: "403", tone: "failed", detail: "The PIN is wrong." },
            ]}
          />
          <EndpointRef
            id="ref-update"
            method="PUT"
            path={`${CP}/pin/update`}
            summary="Changes the PIN."
            body={[...ANSWER, ...NEW_PIN]}
            request={`{
  "security_question_id": "q1",
  "security_answer": "Accra",
  "new_pin": "482913",
  "confirm_pin": "482913"
}`}
            response={`{
  "message": "Pin updated successfully!",
  "data": { "has_pin": true }
}`}
            states={[
              { code: "200", tone: "ok", detail: "The new PIN is active." },
              { code: "403", tone: "failed", detail: "The answer is wrong." },
            ]}
          />
          <EndpointRef
            id="ref-forgot"
            method="POST"
            path={`${CP}/pin/forgot`}
            summary="Checks the answer and sends a reset code."
            body={ANSWER}
            request={`{
  "security_question_id": "q1",
  "security_answer": "Accra"
}`}
            response={`{
  "message": "We sent you a reset code.",
  "data": {
    "reference_id": "ref_123",
    "masked_destination": "024***123",
    "expires_in_seconds": 300
  }
}`}
            states={[
              { code: "200", tone: "ok", detail: "Scan sent the code. Keep reference_id for the reset." },
              { code: "403", tone: "failed", detail: "The answer is wrong." },
            ]}
          />
          <EndpointRef
            id="ref-reset"
            method="POST"
            path={`${CP}/pin/reset`}
            summary="Sets a new PIN with the reset code."
            body={[
              { name: "reference_id", type: "string", required: true, description: "From the forgot response." },
              { name: "otp_code", type: "string", required: true, description: "The code that Scan sent." },
              ...NEW_PIN,
            ]}
            request={`{
  "reference_id": "ref_123",
  "otp_code": "123456",
  "new_pin": "482913",
  "confirm_pin": "482913"
}`}
            response={`{
  "message": "Transaction PIN reset successfully.",
  "data": { "has_pin": true }
}`}
            states={[
              { code: "200", tone: "ok", detail: "The new PIN is active." },
              { code: "422", tone: "error", detail: "The code is wrong or expired, or the new digits do not match." },
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default PinDocs;
