import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import DocsOpener from "../../components/DocsOpener";
import "./docs.css";

/**
 * Scan transaction PIN API.
 */
const PinDocs = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#when-why-how", label: "When, why, and how" },
    { href: "#rules", label: "PIN rules" },
    { href: "#customer", label: "Customer paths" },
    { href: "#merchant", label: "Merchant paths" },
  ];

  const createExample = `{
  "pin": "147258",
  "confirm_pin": "147258",
  "security_question_id": "<question-id>",
  "security_answer": "<answer>"
}`;

  const verifyExample = `{
  "pin": "147258"
}`;

  return (
    <>
      <SEO
        title="Transaction PIN API - Scan Africa Documentation"
        description="Create, verify, update, and recover a six-digit Scan transaction PIN."
        keywords="Scan PIN, transaction PIN, security questions"
        url="https://ottoafrica.com/docs/pin"
      />
      <DocsLayout
        currentPage="/docs/pin"
        onThisPageItems={onThisPageItems}
        nutshell="Call Scan PIN paths. Use a six-digit PIN and one security question. Do not retry a failed verify automatically."
      >
        <div className="docs-content">
          <h1 id="overview">Transaction PIN</h1>

          <DocsOpener
            lead="A transaction PIN is a six-digit code that authorizes payouts and money-flow submits. Setup also stores one security question for recovery."
            when="Use PIN paths when a user has no PIN yet, must change a PIN, forgot a PIN, or must verify a PIN before a money-out call. Login can return pin_setup_required. Complete setup before payouts."
            why="Scan must confirm the actor for money-out. The PIN stays at Scan. Your app never stores the PIN table. Failed verify must not auto-retry. Three failures lock verify for 30 minutes."
            how="GET security questions. Customers POST /api/customer/profile/create/transaction/pin. Merchants POST /api/merchant/profile/pin/create. Verify with POST .../check_transaction_pin. Money-flow PIN verify is a different call: POST /api/money-flow/v1/auth/verify."
          />

          <p>
            Call Scan with a user session or a Bearer API key that has the
            correct scope.
          </p>

          <h2 id="rules">PIN rules</h2>
          <ul className="list-disc list-inside space-y-2 mb-6">
            <li>The PIN must have exactly six digits.</li>
            <li>
              Do not use a number sequence that increases by one each digit.
            </li>
            <li>
              Do not use a number sequence that decreases by one each digit.
            </li>
            <li>Do not use six identical digits.</li>
            <li>Do not use more than three identical digits in a row.</li>
            <li>
              Three consecutive verify failures lock verify for 30 minutes.
            </li>
            <li>Do not retry a failed PIN verify automatically.</li>
          </ul>

          <h2 id="customer">Customer paths</h2>
          <EndpointRef
            method="GET"
            path="/api/customer/profile/pin/security-questions"
            summary="Lists the questions a new PIN can be tied to."
            response={`{
  "message": "success",
  "data": {
    "questions": [
      { "questionId": "q1", "question": "What city were you born in?", "displayOrder": 1 }
    ]
  }
}`}
            states={[{ code: "200", tone: "ok", detail: "data is the active questions." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/profile/create/transaction/pin"
            summary="Sets the first PIN. pin and confirm_pin are the same six digits."
            request={createExample}
            response={`{
  "message": "Pin created successfully!",
  "data": { "has_pin": true }
}`}
            states={[
              { code: "200", tone: "ok", detail: "The PIN is set." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "The digits do not match, or the question id is unknown." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/profile/check_transaction_pin"
            summary="Checks a PIN outside a money-flow submit. Money-flow uses POST /api/money-flow/v1/auth/verify instead."
            request={verifyExample}
            response={`{
  "message": "Pin verified successfully.",
  "data": null
}`}
            states={[
              { code: "200", tone: "ok", detail: "The PIN matches." },
              { code: "403", tone: "failed", detail: "The PIN is wrong." },
            ]}
          />
          <EndpointRef
            method="PUT"
            path="/api/customer/profile/pin/update"
            summary="Changes the PIN after the security answer."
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
              { code: "403", tone: "failed", detail: "The security answer does not match." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/profile/pin/forgot"
            summary="Checks the security answer and sends a reset code."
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
              { code: "200", tone: "ok", detail: "A reset code was sent. Use reference_id on reset." },
              { code: "403", tone: "failed", detail: "The security answer does not match." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/customer/profile/pin/reset"
            summary="Sets a new PIN with the code from forgot."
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
              { code: "200", tone: "ok", detail: "The PIN is reset." },
              { code: "422", tone: "error", detail: "The code is wrong, expired, or the new digits do not match." },
            ]}
          />

          <h2 id="merchant">Merchant paths</h2>
          <p>
            Merchant PIN paths use the same bodies and the same responses, except
            create. Merchant create is{" "}
            <code>POST /api/merchant/profile/pin/create</code>. The other
            merchant paths replace <code>/api/customer</code> with{" "}
            <code>/api/merchant</code>: security questions,{" "}
            <code>check_transaction_pin</code>, update, forgot, and reset.
          </p>
          <p>
            A payout on <Link to="/docs/payments">payments</Link> sends this
            PIN in the payout body. A <Link to="/docs/transfers">money-flow</Link>{" "}
            submit uses <code>POST /api/money-flow/v1/auth/verify</code>{" "}
            instead. Funding flows do not take a PIN. They only read a payment
            that money flow already started.
          </p>
        </div>
      </DocsLayout>
    </>
  );
};

export default PinDocs;
