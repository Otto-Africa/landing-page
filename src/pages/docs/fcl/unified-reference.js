import React, { useState } from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../../layout/DocsLayout";
import SEO from "../../../components/SEO";
import EndpointRef from "../../../components/EndpointRef";
import { PageIntro, Facts, Part, Note } from "../../../components/docs/Guide";
import inventory from "../../../data/fcl/unifiedApi.json";
import "../docs.css";

const c = (text) => <code>{text}</code>;

const slug = (group) => `ref-${group.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;

/** The data uses `backticks` for code. Render them as <code>. */
const md = (text) => {
  if (typeof text !== "string") return text;
  return text.split("`").map((part, index) => (index % 2 === 1 ? <code key={index}>{part}</code> : part));
};

const fieldsAt = (row, location) =>
  row.parameters
    .filter((param) => param.location === location)
    .map((param) => ({
      name: param.field,
      type: param.type,
      required: param.required === "Yes",
      description: param.constraints && param.constraints !== ":" ? param.constraints : null,
    }));

const statesFor = (row) => [
  ...(row.expectedStatus ? [{ code: String(row.expectedStatus), tone: "ok", detail: "The expected HTTP status." }] : []),
  ...row.savedExampleStatuses
    .filter((status) => status !== row.expectedStatus)
    .map((status) => ({ code: String(status), tone: "pending", detail: "A saved example status. Not a live result." })),
];

/**
 * Unified endpoint reference with a filter. Renders from src/data/fcl/unifiedApi.json.
 */
const UnifiedReference = () => {
  const [query, setQuery] = useState("");
  const rows = inventory.endpoints.filter((row) =>
    `${row.name} ${row.group} ${row.method} ${row.path} ${row.scope}`.toLowerCase().includes(query.toLowerCase()),
  );
  const allGroups = [...new Set(inventory.endpoints.map((e) => e.group))];
  const groups = [...new Set(rows.map((e) => e.group))];

  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#reference", label: "Reference" },
    ...allGroups.map((group) => ({ href: `#${slug(group)}`, label: group, depth: 2 })),
  ];

  return (
    <>
      <SEO
        noindex
        title="Unified Endpoint Reference - Scan Africa Documentation"
        description="Endpoint register for FCL Unified External Channels."
        keywords="FCL Unified endpoints, PIN, OTP, investments, auto-debits"
        url="https://ottoafrica.com/fcl/unified-reference"
      />
      <DocsLayout currentPage="/fcl/unified-reference" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Unified Channels"
            title="Unified endpoint reference"
            lead="This register lists the Unified External Channels endpoints. Filter by path so that you do not mix the Gateway and Unified hosts."
            notFor={
              <>
                For the PIN flow, use <Link to="/fcl/pin-management">PIN Management</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base URL", value: c(inventory.verification.baseUrl) },
              { label: "Sign in", value: <>{c("X-API-KEY")} partner key. See <Link to="/fcl/unified">Unified</Link>.</> },
              { label: "Paths", value: <>Relative to the base URL. {c("{{name}}")} is a path value.</> },
              { label: "Source", value: `${inventory.source}. Review date ${inventory.reviewDate}.` },
            ]}
          />

          <Note tone="warning" title="Saved examples are not live results">
            <p>The saved example statuses come from the collection. Nobody observed them on the live host.</p>
          </Note>

          <Part id="reference" label="Reference" title="Calls">
            Filter the list. Copy the method and the path. Call the Unified base URL with the Unified key.
          </Part>

          <label className="block mb-4">
            <span className="block text-sm font-medium text-gray-700 mb-1">Filter endpoints</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Path, group, or capability"
              className="w-full max-w-xl border border-gray-300 rounded-lg px-3 py-2"
            />
          </label>
          <p className="mb-6">{rows.length} matching requests</p>

          {groups.map((group) => (
            <section key={group}>
              <h3 className="docs-ref-group" id={slug(group)}>
                {group}
              </h3>
              {rows
                .filter((row) => row.group === group)
                .map((row) => (
                  <EndpointRef
                    key={row.id}
                    id={row.id}
                    method={row.method}
                    path={row.path}
                    summary={
                      <>
                        <p>
                          <strong>{row.name}.</strong> {md(row.purpose)}
                        </p>
                        <p>
                          Scope: {c(row.scope.replace(/\.$/, ""))}. Status: {row.liveStatus}.
                        </p>
                      </>
                    }
                    headers={fieldsAt(row, "header")}
                    pathParams={fieldsAt(row, "path")}
                    query={fieldsAt(row, "query")}
                    body={fieldsAt(row, "body")}
                    states={statesFor(row)}
                  />
                ))}
            </section>
          ))}
        </div>
      </DocsLayout>
    </>
  );
};

export default UnifiedReference;
