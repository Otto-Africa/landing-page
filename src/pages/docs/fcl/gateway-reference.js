import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../../layout/DocsLayout";
import SEO from "../../../components/SEO";
import { PageIntro, Facts, Part, SimpleTable } from "../../../components/docs/Guide";
import { PUBLIC_BASE_URL } from "../../../data/fcl/constants";
import { endpoints } from "../../../data/fcl/endpoints";
import "../docs.css";

const c = (text) => <code>{text}</code>;

const slug = (group) => `ref-${group.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;

/**
 * Payment Gateway endpoint index. Renders from src/data/fcl/endpoints.js.
 */
const GatewayReference = () => {
  const groups = [...new Set(endpoints.map((e) => e.group))];
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#reference", label: "Reference" },
    ...groups.map((group) => ({ href: `#${slug(group)}`, label: group, depth: 2 })),
  ];

  return (
    <>
      <SEO
        noindex
        title="Payment Gateway Endpoint Reference - Scan Africa Documentation"
        description="Endpoint catalog for the FCL Payment Gateway Client API."
        keywords="FCL Payment Gateway endpoints, collections, disbursements"
        url="https://ottoafrica.com/fcl/gateway-reference"
      />
      <DocsLayout currentPage="/fcl/gateway-reference" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Payment Gateway"
            title="Payment Gateway endpoint reference"
            lead="This catalog lists the Payment Gateway Client API paths. It is the list of rails that Scan can call. It is not the Scan merchant API."
            notFor={
              <>
                For a first collection, use the <Link to="/fcl/gateway-quickstart">quickstart</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base URL", value: c(PUBLIC_BASE_URL) },
              { label: "Sign in", value: <>{c("X-Api-Key")} header. See <Link to="/fcl/gateway-authentication">Authentication</Link>.</> },
              { label: "Completion", value: "The webhook. HTTP 200 on create does not confirm completion." },
            ]}
          />

          <Part id="reference" label="Reference" title="Calls">
            Find the group. Open a path for its fields, examples, and states.
          </Part>

          {groups.map((group) => (
            <section key={group}>
              <h3 className="docs-ref-group" id={slug(group)}>
                {group}
              </h3>
              <SimpleTable
                head={["Method", "Path", "What it does"]}
                rows={endpoints
                  .filter((e) => e.group === group)
                  .map((endpoint) => [
                    <span className={`docs-method docs-method--${endpoint.method.toLowerCase()}`}>{endpoint.method}</span>,
                    <Link to={`/fcl/gateway/api/${endpoint.id}`}>
                      <code>{endpoint.path}</code>
                    </Link>,
                    endpoint.title,
                  ])}
              />
            </section>
          ))}
        </div>
      </DocsLayout>
    </>
  );
};

export default GatewayReference;
