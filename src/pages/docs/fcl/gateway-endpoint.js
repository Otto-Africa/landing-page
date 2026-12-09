import React from "react";
import { Link, useParams } from "react-router-dom";
import DocsLayout from "../../../layout/DocsLayout";
import SEO from "../../../components/SEO";
import EndpointRef from "../../../components/EndpointRef";
import { PageIntro, Facts, ExampleSwitcher, Note } from "../../../components/docs/Guide";
import { PUBLIC_BASE_URL } from "../../../data/fcl/constants";
import { endpoints } from "../../../data/fcl/endpoints";
import "../docs.css";

const c = (text) => <code>{text}</code>;

/** The data uses `backticks` for code. Render them as <code>. */
const md = (text) => {
  if (typeof text !== "string") return text;
  return text.split("`").map((part, index) => (index % 2 === 1 ? <code key={index}>{part}</code> : part));
};

const toFields = (list) =>
  (list || []).map((field) => ({
    name: field.name,
    type: field.type || "string",
    required: field.required,
    description: md(field.description),
  }));

const toneFor = (status) => {
  const code = String(status);
  if (code.startsWith("2")) return "ok";
  if (code.startsWith("5")) return "failed";
  return "error";
};

/**
 * One Payment Gateway endpoint. Renders from src/data/fcl/endpoints.js.
 */
const GatewayEndpoint = () => {
  const { id } = useParams();
  const endpoint = endpoints.find((item) => item.id === id);

  if (!endpoint) {
    return (
      <DocsLayout currentPage="/fcl/gateway-reference">
        <div className="docs-content">
          <PageIntro
            eyebrow="Payment Gateway"
            title="Endpoint not found"
            lead={
              <>
                Go back to the <Link to="/fcl/gateway-reference">endpoint reference</Link>.
              </>
            }
          />
        </div>
      </DocsLayout>
    );
  }

  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#reference", label: "Reference" },
    ...(endpoint.requestBodyAlt || endpoint.responseExampleEmpty
      ? [{ href: "#more-examples", label: "More examples", depth: 2 }]
      : []),
    ...(endpoint.notes?.length ? [{ href: "#notes", label: "Notes", depth: 2 }] : []),
  ];

  const moreExamples = [
    endpoint.requestBodyAlt ? { label: "Other request body", code: endpoint.requestBodyAlt } : null,
    endpoint.responseExampleEmpty ? { label: "Response with no URL", code: endpoint.responseExampleEmpty } : null,
  ].filter(Boolean);

  return (
    <>
      <SEO
        noindex
        title={`${endpoint.title} - Payment Gateway - Scan Africa Documentation`}
        description={endpoint.summary}
        keywords={`FCL ${endpoint.method} ${endpoint.path}`}
        url={`https://ottoafrica.com/fcl/gateway/api/${endpoint.id}`}
      />
      <DocsLayout currentPage={`/fcl/gateway/api/${endpoint.id}`} onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow={`Payment Gateway · ${endpoint.group}`}
            title={endpoint.title}
            lead={md(endpoint.when || endpoint.summary)}
            notFor={
              <>
                For the other calls, see the <Link to="/fcl/gateway-reference">endpoint reference</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base URL", value: c(PUBLIC_BASE_URL) },
              {
                label: "Sign in",
                value:
                  endpoint.auth === "apiKey" ? (
                    <>{c("X-Api-Key")} header. See <Link to="/fcl/gateway-authentication">Authentication</Link>.</>
                  ) : (
                    <>The {c("clientId")} in the path. No {c("X-Api-Key")}.</>
                  ),
              },
            ]}
          />

          <div id="reference">
            <EndpointRef
              id={`ref-${endpoint.id}`}
              method={endpoint.method}
              path={endpoint.path}
              summary={md(endpoint.summary)}
              headers={toFields(endpoint.headers)}
              pathParams={toFields(endpoint.pathParams)}
              body={toFields(endpoint.bodyParams)}
              request={endpoint.requestBody}
              response={endpoint.responseExample}
              states={(endpoint.errors || []).map((error) => ({
                code: error.status,
                tone: toneFor(error.status),
                detail: md(error.meaning),
              }))}
            />
          </div>

          {moreExamples.length ? (
            <>
              <h3 className="docs-ref-group" id="more-examples">
                More examples
              </h3>
              <ExampleSwitcher examples={moreExamples} />
            </>
          ) : null}

          {endpoint.notes?.length ? (
            <>
              <h3 className="docs-ref-group" id="notes">
                Notes
              </h3>
              <Note>
                <ul className="list-disc pl-5 space-y-1">
                  {endpoint.notes.map((note) => (
                    <li key={note}>{md(note)}</li>
                  ))}
                </ul>
              </Note>
            </>
          ) : null}
        </div>
      </DocsLayout>
    </>
  );
};

export default GatewayEndpoint;
