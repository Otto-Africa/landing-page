import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import DocsOpener from "../../components/DocsOpener";
import "./docs.css";

/**
 * CosmoLLM conversations module.
 */
const LlmConversations = () => {
  const onThisPageItems = [
    { href: "#purpose", label: "Overview" },
    { href: "#when-why-how", label: "When, why, and how" },
    { href: "#chat", label: "Chat" },
    { href: "#documents", label: "Documents" },
    { href: "#actions", label: "Actions" },
    { href: "#customer", label: "Customer Cosmo" },
  ];

  const chatExample = `{
  "message": "Summarize unpaid invoices for this week",
  "stream": false
}`;

  return (
    <>
      <SEO
        title="LLM Conversations API - Scan Africa Documentation"
        description="CosmoLLM chat, documents, briefing, and actions on the Scan merchant and customer APIs."
        keywords="Scan CosmoLLM, LLM conversations, merchant chat API"
        url="https://ottoafrica.com/docs/llm"
      />
      <DocsLayout
        currentPage="/docs/llm"
        onThisPageItems={onThisPageItems}
        nutshell="CosmoLLM is chat for a merchant or a customer. Attach a document, read the briefing, then execute an action."
      >
        <div className="docs-content">
          <h1 id="purpose">LLM Conversations</h1>

          <DocsOpener
            lead="CosmoLLM is chat over business data for a merchant, and a separate chat for a customer."
            when="Use the merchant paths when a business asks a question or attaches a document. Use the customer paths for a signed-in customer. There is no public chatbot."
            why="Merchants need a guided path over invoices, collect status, and documents. Execute is the call that changes data."
            how="Authenticate. POST /api/merchant/cosmollm/chat with a message. POST documents when you have a file. POST actions/execute when the person has confirmed."
          />

          <p>
            See <Link to="/docs/identity">Identity</Link> for authentication.
          </p>

          <h2 id="chat">Chat</h2>
          <p>
            Send a message to CosmoLLM. Scan returns a reply and can keep a
            session ID for later turns.
          </p>
          <table className="docs-table mb-6">
            <thead>
              <tr>
                <th>Method</th>
                <th>Path</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>POST</code>
                </td>
                <td>
                  <code>/api/merchant/cosmollm/chat</code>
                </td>
                <td>Send a message</td>
              </tr>
              <tr>
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/merchant/cosmollm/chats</code>
                </td>
                <td>List chat sessions</td>
              </tr>
              <tr>
                <td>
                  <code>POST</code>
                </td>
                <td>
                  <code>/api/merchant/cosmollm/chats</code>
                </td>
                <td>Create an empty chat session</td>
              </tr>
              <tr>
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/merchant/cosmollm/chats/:id</code>
                </td>
                <td>Read messages in a session</td>
              </tr>
              <tr>
                <td>
                  <code>DELETE</code>
                </td>
                <td>
                  <code>/api/merchant/cosmollm/chats/:id</code>
                </td>
                <td>Delete a session</td>
              </tr>
            </tbody>
          </table>
          <EndpointRef
            method="POST"
            path="/api/merchant/cosmollm/chat"
            summary="Sends one turn. stream false returns JSON. stream true writes a server-sent event stream and does not use this JSON body."
            request={chatExample}
            response={`{
  "message": "success",
  "data": {
    "reply": "Three invoices are still unpaid this week.",
    "intent": "operational",
    "session_id": "sess_1042",
    "narrative": "Three invoices are still unpaid this week."
  }
}`}
            states={[
              { code: "200", tone: "ok", detail: "reply is the text. intent is the turn kind. session_id continues the chat." },
              { code: "200 action", tone: "pending", detail: "A write stays on action_preview until the merchant confirms. Nothing runs on the first ask." },
              { code: "422", tone: "error", detail: "message is missing." },
            ]}
          />

          <h2 id="documents">Documents and briefing</h2>
          <p>
            Upload text or a file for CosmoLLM to read. The daily briefing
            returns a short status summary.
          </p>
          <table className="docs-table mb-6">
            <thead>
              <tr>
                <th>Method</th>
                <th>Path</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>POST</code>
                </td>
                <td>
                  <code>/api/merchant/cosmollm/documents</code>
                </td>
                <td>Submit document text or a multipart file</td>
              </tr>
              <tr>
                <td>
                  <code>GET</code>
                </td>
                <td>
                  <code>/api/merchant/cosmollm/briefing</code>
                </td>
                <td>Read the current briefing</td>
              </tr>
              <tr>
                <td>
                  <code>POST</code>
                </td>
                <td>
                  <code>/api/merchant/cosmollm/briefing/seen</code>
                </td>
                <td>Mark the briefing as seen</td>
              </tr>
            </tbody>
          </table>

          <h2 id="actions">Actions</h2>
          <p>Execute is the call that changes merchant data.</p>
          <table className="docs-table mb-6">
            <thead>
              <tr>
                <th>Method</th>
                <th>Path</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>POST</code>
                </td>
                <td>
                  <code>/api/merchant/cosmollm/actions/execute</code>
                </td>
                <td>Execute an action the merchant confirmed</td>
              </tr>
            </tbody>
          </table>
          <div className="docs-alert warning">
            <strong>CAUTION:</strong> An execute call can change merchant data.
            Confirm the payload before you execute.
          </div>

          <h2 id="customer">Customer Cosmo</h2>
          <p>
            Customers chat on their own session. A recipient written as{" "}
            <code>$tag</code> is that Scan tag. A questionnaire reply keeps
            answers from earlier turns in the same chat. A payment card follows
            that payment until it reaches a final status, including an internal
            send that is still crediting. Executing a money action still needs
            the transaction PIN. Weekly AI use is on{" "}
            <code>GET /api/customer/ai-usage</code>.
          </p>
          <table className="docs-table mb-6">
            <thead>
              <tr>
                <th>Method</th>
                <th>Path</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/customer/cosmollm/chat</code></td>
                <td>Send a message</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/customer/cosmollm/chats</code></td>
                <td>List chats</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/customer/cosmollm/chats</code></td>
                <td>Create a chat</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/customer/cosmollm/chats/:id</code></td>
                <td>Read a chat</td>
              </tr>
              <tr>
                <td><code>DELETE</code></td>
                <td><code>/api/customer/cosmollm/chats/:id</code></td>
                <td>Delete a chat</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/customer/cosmollm/actions/execute</code></td>
                <td>Run an action the customer confirmed</td>
              </tr>
            </tbody>
          </table>
        </div>
      </DocsLayout>
    </>
  );
};

export default LlmConversations;
