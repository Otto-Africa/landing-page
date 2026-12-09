import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, Note } from "../../components/docs/Guide";
import "./docs.css";

const BASE = "/api/merchant/investment-certificates";

const c = (text) => <code>{text}</code>;

const ID_PARAM = [{ name: "id", type: "integer", required: true, description: "The certificate id." }];

/**
 * Investment certificates: gift products that an investment provider sells. Guide first, then reference.
 */
const InvestmentCertificates = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#access", label: "Access" },
    { href: "#guide-offer", label: "Offer a certificate" },
    { href: "#guide-value", label: "Keep the value current" },
    { href: "#reference", label: "Reference" },
    { href: "#ref-read", label: "Read certificates", depth: 2 },
    { href: "#ref-change", label: "Change a certificate", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="Investment Certificates API - Scan Africa API Documentation"
        description="API for investment providers: list certificates, reconciliation, sync value. Only available for businesses registered as Investment providers."
        keywords="investment certificates API, investment gift certificates, investment provider, Scan API"
        url="https://ottoafrica.com/docs/investment-certificates"
      />
      <DocsLayout currentPage="/docs/investment-certificates" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Investments"
            title="Investment certificates"
            lead="An investment certificate is a gift product that a recipient holds. A business registered as an investment provider sells it."
            notFor={
              <>
                For a gift card with a fixed value, use <Link to="/docs/gift-cards">Gift cards</Link>. To give a certificate from
                the customer app, use the {c("INVEST_GIFT")} intent in <Link to="/docs/transfers">Transfers</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Base path", value: c(BASE) },
              { label: "Sign in", value: <>Merchant. An API key needs the {c("investment_certificates")} ability.</> },
              { label: "Amounts", value: <>Pesewas. {c("current_value_minor")} {c("100000")} is GHS 1,000.00.</> },
              { label: "Business type", value: <>A business has the type Merchant or Investment provider. Scan sets it at sign-up.</> },
            ]}
          />

          <h2 id="access">Access</h2>
          <p>
            A call with an API key that does not have the {c("investment_certificates")} ability gets 403. A signed-in merchant
            session does not need the ability.
          </p>
          <p>
            Keys created for a Merchant business do not have the {c("investment_certificates")} ability. Keys created for an
            Investment provider business have full access. To see the abilities of each key, call <Link to="/docs/authentication#ref-list-keys">{c("GET /api/merchant/api-keys")}</Link>.
          </p>

          <Part id="guide-offer" label="Guide" title="Offer a certificate">
            A certificate starts as a gift card with the type INVESTMENT.
          </Part>

          <Steps>
            <Step title="Create the product" call={{ method: "POST", path: "/api/merchant/giftcards/create", href: "/docs/gift-cards#ref-create" }}>
              <p>Send {c("certificate_type")} {c("INVESTMENT")} with the other gift card fields.</p>
              <p>A business that is not an investment provider gets 403.</p>
            </Step>
            <Step title="List the certificates that people hold" call={{ method: "GET", path: BASE, href: "#ref-list" }}>
              <p>Each certificate links to its gift card.</p>
            </Step>
          </Steps>

          <Part id="guide-value" label="Guide" title="Keep the value current">
            Send the current value of each certificate. Then compare the totals.
          </Part>

          <Steps>
            <Step title="Send the current value" call={{ method: "POST", path: `${BASE}/:id/sync-value`, href: "#ref-sync" }}>
              <p>Send {c("current_value_minor")} in pesewas. Scan records the time of the sync.</p>
            </Step>
            <Step title="Read the totals" call={{ method: "GET", path: `${BASE}/reconciliation`, href: "#ref-reconciliation" }}>
              <p>Compare the total current value and the total first value with your own records.</p>
            </Step>
          </Steps>

          <Part id="reference" label="Reference" title="Calls">
            What each call takes and what it returns.
          </Part>

          <h3 className="docs-ref-group" id="ref-read">Read certificates</h3>

          <EndpointRef
            id="ref-list"
            method="GET"
            path={BASE}
            summary="Lists the certificates of the business. Scan returns up to 200. This call takes no query."
            returns={[{ name: "data", type: "object[]", description: <>The certificates. Each one has its gift card {c("id")} and {c("title")}.</> }]}
            states={[{ code: "200", tone: "ok", detail: "The list. It is empty when the business has no certificate." }, { code: "403", tone: "error", detail: "The API key does not have the investment_certificates ability." }]}
          />

          <EndpointRef
            id="ref-show"
            method="GET"
            path={`${BASE}/:id`}
            summary="Reads one certificate."
            pathParams={ID_PARAM}
            states={[
              { code: "200", tone: "ok", detail: "The certificate." },
              { code: "404", tone: "error", detail: "No certificate with that id at this business." },
            ]}
          />

          <EndpointRef
            id="ref-reconciliation"
            method="GET"
            path={`${BASE}/reconciliation`}
            summary="Counts the INVESTMENT certificates of the business and adds their values."
            returns={[
              { name: "count", type: "integer", description: "The number of certificates." },
              { name: "totalCurrentPesewas", type: "string", description: "The sum of the current values, in pesewas." },
              { name: "totalInitialPesewas", type: "string", description: "The sum of the first values, in pesewas." },
            ]}
            response={`{
  "message": "success",
  "data": { "count": 3, "totalCurrentPesewas": "315000", "totalInitialPesewas": "300000" }
}`}
            states={[{ code: "200", tone: "ok", detail: "The totals. The sums are strings." }]}
          />

          <h3 className="docs-ref-group" id="ref-change">Change a certificate</h3>

          <Note tone="warning" title="These calls change data">
            <p>Confirm the certificate id before you call them. Revoke cancels the certificate.</p>
          </Note>

          <EndpointRef
            id="ref-sync"
            method="POST"
            path={`${BASE}/:id/sync-value`}
            summary="Sets the current value of a certificate and records the time."
            pathParams={ID_PARAM}
            body={[
              { name: "current_value_minor", type: "integer", description: <>The value in pesewas. 0 or more. Send this or {c("current_value_pesewas")}.</> },
              { name: "current_value_pesewas", type: "integer", description: <>The same value. Scan reads this first when you send both.</> },
            ]}
            request={`{ "current_value_minor": 105000 }`}
            response={`{ "message": "success", "data": { "id": 42, "value": 105000 } }`}
            states={[
              { code: "200", tone: "ok", detail: "Scan saved the value." },
              { code: "422", tone: "error", detail: "The body has no value." },
            ]}
          />

          <EndpointRef
            id="ref-unlock"
            method="POST"
            path={`${BASE}/:id/unlock`}
            summary="Unlocks a locked certificate now. Scan tells the holder. No body."
            pathParams={ID_PARAM}
            response={`{ "message": "success", "data": { "id": 42, "locked": false } }`}
            states={[{ code: "200", tone: "ok", detail: "locked is false." }]}
          />

          <EndpointRef
            id="ref-revoke"
            method="POST"
            path={`${BASE}/:id/revoke`}
            summary="Revokes a certificate. The status becomes CANCELLED."
            pathParams={ID_PARAM}
            body={[{ name: "reason", type: "string", description: "Why you revoke it." }]}
            request={`{ "reason": "Issued in error" }`}
            response={`{ "message": "success", "data": { "id": 42, "status": "CANCELLED" } }`}
            states={[{ code: "200 CANCELLED", tone: "failed", detail: "Scan revoked the certificate." }]}
          />

          <p>
            Need help? See <Link to="/docs/support">Support</Link> or the{" "}
            <a href="https://api.ottoafrica.com/api/docs" target="_blank" rel="noopener noreferrer">API reference</a>.
          </p>
        </div>
      </DocsLayout>
    </>
  );
};

export default InvestmentCertificates;
