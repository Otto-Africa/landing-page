import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable, Note } from "../../components/docs/Guide";
import "./docs.css";

const BASE = "/api/merchant/cosmollm";
const CUSTOMER = "/api/customer/cosmollm";

const c = (text) => <code>{text}</code>;

const CHAT_REQUEST = `{
  "message": "Summarize unpaid invoices for this week",
  "session_id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  "stream": false
}`;

const CHAT_RESPONSE = `{
  "message": "success",
  "data": {
    "reply": "Three invoices are still unpaid this week.",
    "intent": "operational",
    "session_id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
    "narrative": "Three invoices are still unpaid this week."
  }
}`;

const EXECUTE_REQUEST = `{
  "action_id": "product.update",
  "parameters": {},
  "idempotency_key": "8f14e45f-ceea-467f-a0d6-4e9a0c1b2d3e",
  "session_id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8"
}`;

const DOCUMENT_REQUEST = `{
  "title": "Supplier contract",
  "text_content": "This agreement is between ...",
  "session_id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8"
}`;

const USAGE_STATES = [
  { code: "429 AI_USAGE_LIMIT", tone: "error", detail: "The plan has no AI uses left this week." },
  { code: "403 AI_FEATURE_NOT_IN_PLAN", tone: "error", detail: "The plan does not include this feature." },
];

const CHAT_ROWS = [
  [c("GET"), c(`${BASE}/chats`), "List up to 50 chats."],
  [c("POST"), c(`${BASE}/chats`), <>Create an empty chat. Body: {c("title")}, optional. Returns {c("session_id")}.</>],
  [c("GET"), c(`${BASE}/chats/:id`), <>Read the messages of a chat. Query: {c("before_id")}, {c("limit")} (1 to 100). 404 {c("CHAT_NOT_FOUND")}.</>],
  [c("DELETE"), c(`${BASE}/chats/:id`), <>Delete a chat. 404 {c("CHAT_NOT_FOUND")}.</>],
  [c("GET"), c(`${BASE}/briefing`), "Read the current briefing. The briefing is a short status summary."],
  [c("POST"), c(`${BASE}/briefing/seen`), <>Mark the briefing as seen. Body: {c("fingerprint")}, optional.</>],
  [c("GET"), "/api/merchant/ai-usage", "Read the plan and the AI uses left this week."],
];

const CUSTOMER_ROWS = [
  [c("POST"), c(`${CUSTOMER}/chat`), <>Send a message. The body is the same as the merchant chat. {c("branch_at_message_id")} drops that message and all later messages, then answers.</>],
  [c("GET"), c(`${CUSTOMER}/chats`), "List the chats."],
  [c("POST"), c(`${CUSTOMER}/chats`), "Create a chat."],
  [c("GET"), c(`${CUSTOMER}/chats/:id`), <>Read a chat. Query: {c("before_id")}, {c("limit")} (up to 100).</>],
  [c("DELETE"), c(`${CUSTOMER}/chats/:id`), "Delete a chat."],
  [c("POST"), c(`${CUSTOMER}/actions/execute`), <>Run an action that the customer confirmed. The body is the same as the merchant execute, without {c("case_id")}. {c("action_id")} is 80 characters or fewer.</>],
  [c("GET"), "/api/customer/ai-usage", "Read the plan and the AI uses left this week."],
];

/**
 * CosmoLLM: chat for a merchant and for a customer. Guide first, then reference.
 */
const LlmConversations = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide-chat", label: "Ask a question" },
    { href: "#guide-action", label: "Run a confirmed action" },
    { href: "#guide-document", label: "Add a document" },
    { href: "#reference", label: "Reference" },
    { href: "#ref-merchant", label: "Merchant calls", depth: 2 },
    { href: "#ref-customer", label: "Customer calls", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="LLM Conversations API - Scan Africa Documentation"
        description="CosmoLLM chat, documents, briefing, and actions on the Scan merchant and customer APIs."
        keywords="Scan CosmoLLM, LLM conversations, merchant chat API"
        url="https://ottoafrica.com/docs/llm"
      />
      <DocsLayout currentPage="/docs/llm" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="CosmoLLM"
            title="CosmoLLM"
            lead="CosmoLLM is a chat over business data for a merchant. A customer has a separate chat. There is no public chatbot."
            notFor={
              <>
                For sign-in, see <Link to="/docs/identity">Identity</Link>. To move money without chat, use{" "}
                <Link to="/docs/transfers">Transfers</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base path", value: <>{c(BASE)} and {c(CUSTOMER)}</> },
              { label: "Sign in", value: <>Merchant session for {c(BASE)}. Customer session for {c(CUSTOMER)}.</> },
              { label: "Ids", value: <>{c("session_id")} and {c("idempotency_key")} are UUIDs.</> },
              { label: "Limits", value: "Chat and documents count against the weekly AI uses of the plan." },
            ]}
          />

          <Part id="guide-chat" label="Guide" title="Ask a question">
            Send a message. Keep the session id to continue the same chat.
          </Part>

          <Steps>
            <Step title="Send the message" call={{ method: "POST", path: `${BASE}/chat`, href: "#ref-chat" }}>
              <p>Send {c("message")}. For the next turn, send the {c("session_id")} from the reply.</p>
              <p>Send {c("stream")} {c("true")} to get a server-sent event stream.</p>
            </Step>
            <Step title="Show the reply" call={{ method: "POST", path: `${BASE}/chat`, href: "#ref-chat" }}>
              <p>Show {c("reply")}. When the reply has {c("action_preview")}, show it and ask the person to confirm.</p>
              <p>Nothing changes on the first ask.</p>
            </Step>
          </Steps>

          <Part id="guide-action" label="Guide" title="Run a confirmed action">
            Execute is the only call that changes data.
          </Part>

          <Steps>
            <Step title="Execute the action" call={{ method: "POST", path: `${BASE}/actions/execute`, href: "#ref-execute" }}>
              <p>Send the {c("action_id")} and the {c("parameters")} that the person confirmed. Put a new UUID in {c("idempotency_key")}.</p>
              <p>For a money action, send the six-digit {c("transaction_pin")}.</p>
            </Step>
            <Step title="Read the result" call={{ method: "POST", path: `${BASE}/actions/execute`, href: "#ref-execute" }}>
              <p>Read {c("ok")}. Show {c("narrative")} in both cases.</p>
            </Step>
          </Steps>

          <Note tone="warning" title="Confirm first">
            <p>An execute call can change merchant data. Confirm the payload with the person before you call it.</p>
          </Note>

          <Part id="guide-document" label="Guide" title="Add a document">
            Give CosmoLLM a document to read in the chat.
          </Part>

          <Steps>
            <Step title="Send the document" call={{ method: "POST", path: `${BASE}/documents`, href: "#ref-documents" }}>
              <p>Send a file as multipart, or send the text as JSON.</p>
              <p>Send the {c("session_id")} to attach the document to a chat.</p>
            </Step>
          </Steps>

          <Part id="reference" label="Reference" title="Calls">
            What each call takes and what it returns.
          </Part>

          <h3 className="docs-ref-group" id="ref-merchant">Merchant calls</h3>

          <EndpointRef
            id="ref-chat"
            method="POST"
            path={`${BASE}/chat`}
            summary="Sends one turn. stream false returns JSON. stream true writes a server-sent event stream and does not use this JSON body."
            body={[
              { name: "message", type: "string", description: "The question. 4000 characters or fewer. An empty message is the welcome turn. It does not count as an AI use." },
              { name: "session_id", type: "UUID", description: "The chat to continue." },
              { name: "stream", type: "boolean", description: "True returns a server-sent event stream." },
              { name: "context", type: "object", description: "More data for the turn." },
              { name: "branch_at_index", type: "integer", description: "Drop the history from this message index, then answer. Use it to edit and send again." },
              { name: "questionnaire_response", type: "object", description: <>{c("action_id")} and {c("answers")}. Scan keeps the answers from earlier turns in the same chat.</> },
            ]}
            returns={[
              { name: "reply", type: "string", description: "The answer text." },
              { name: "intent", type: "string", description: "The kind of turn." },
              { name: "session_id", type: "UUID", description: "Send this on the next turn." },
              { name: "narrative", type: "string", description: "The main answer text." },
              { name: "action_preview", type: "object", description: "A change that waits for the person to confirm." },
              { name: "action_questionnaire", type: "object", description: "Questions that Scan needs answered before the action." },
            ]}
            request={CHAT_REQUEST}
            response={CHAT_RESPONSE}
            states={[
              { code: "200", tone: "ok", detail: "reply is the text. session_id continues the chat." },
              { code: "200 action", tone: "pending", detail: "A change stays in action_preview until the merchant confirms. Nothing runs on the first ask." },
              { code: "422", tone: "error", detail: "A field has the wrong type, or session_id is not a UUID." },
              ...USAGE_STATES,
            ]}
          />

          <EndpointRef
            id="ref-execute"
            method="POST"
            path={`${BASE}/actions/execute`}
            summary="Runs an action that the merchant confirmed. This call can change merchant data."
            body={[
              { name: "action_id", type: "string", required: true, description: <>From {c("action_preview")}.</> },
              { name: "parameters", type: "object", required: true, description: "The confirmed values." },
              { name: "idempotency_key", type: "UUID", required: true, description: "A new UUID for each new action." },
              { name: "session_id", type: "UUID", description: "The chat of the action." },
              { name: "case_id", type: "UUID", description: "The case of the action." },
              { name: "transaction_pin", type: "string", description: "Money actions only. The six-digit transaction PIN." },
            ]}
            returns={[
              { name: "ok", type: "boolean", description: "True when the action ran." },
              { name: "narrative", type: "string", description: "What happened, or why the action did not run. In the language of the chat." },
              { name: "data", type: "object", description: "Only when ok is true." },
              { name: "receipt", type: "object", description: "Only when ok is true." },
            ]}
            request={EXECUTE_REQUEST}
            requestNote="Copy action_id and parameters from the action_preview of the chat. This example leaves parameters empty."
            states={[
              { code: "200 ok", tone: "ok", detail: "ok is true. The action ran." },
              { code: "200 not ok", tone: "failed", detail: "ok is false. narrative tells why." },
              { code: "422", tone: "error", detail: "action_id, parameters, or idempotency_key is missing, or the PIN is not six digits." },
            ]}
          />

          <EndpointRef
            id="ref-documents"
            method="POST"
            path={`${BASE}/documents`}
            summary="Adds a document for CosmoLLM to read. Send a multipart file or JSON text."
            body={[
              { name: "title", type: "string", required: true, description: "JSON: 1 to 255 characters. Multipart: optional. Scan uses the file name." },
              { name: "text_content", type: "string", required: true, description: "JSON only. 1 to 500,000 characters." },
              { name: "file", type: "file", description: "Multipart only. One file." },
              { name: "session_id", type: "UUID", description: "The chat to attach the document to." },
              { name: "case_id", type: "UUID", description: "The case to attach the document to." },
              { name: "message", type: "string", description: "A question about the document. 4000 characters or fewer." },
              { name: "document_type", type: "string", description: "JSON only. 64 characters or fewer." },
            ]}
            request={DOCUMENT_REQUEST}
            requestNote="This is the JSON form. For a file, send multipart with the file and the same field names."
            states={[
              { code: "201", tone: "ok", detail: "Scan accepted the document." },
              { code: "400", tone: "error", detail: "The multipart body has no file, or the file is too large." },
              { code: "403 CASE_ACCESS_DENIED", tone: "error", detail: "The caller cannot use that case." },
              ...USAGE_STATES,
            ]}
          />

          <p>Chats, briefing, and usage:</p>
          <SimpleTable head={["Method", "Path", "What it does"]} rows={CHAT_ROWS} />

          <h3 className="docs-ref-group" id="ref-customer">Customer calls</h3>
          <p>
            A customer chats in a customer session. A recipient written as {c("$tag")} is that Scan tag. A payment card follows
            the payment to a final status. This includes an internal send that Scan is still crediting. A money action needs the
            transaction PIN.
          </p>
          <SimpleTable head={["Method", "Path", "What it does"]} rows={CUSTOMER_ROWS} />
        </div>
      </DocsLayout>
    </>
  );
};

export default LlmConversations;
