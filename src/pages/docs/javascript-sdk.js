import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import CodeBlock from "../../components/CodeBlock";
import { FieldList } from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable, Note } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;

const INSTALL = `npm install @scanafrica/customer-sdk-js
# Merchant server
npm install @scanafrica/events-sdk-node
# Popup in the browser
npm install @scanafrica/loyalty-popup-widget`;

const CONFIGURE_SERVER = `import { ScanEventsSdk } from "@scanafrica/events-sdk-node";

const events = new ScanEventsSdk({
  baseUrl: "https://api.ottoafrica.com",
  apiKey: process.env.SCAN_SECRET_KEY,
});`;

const MINT_TOKEN = `// On your server. Send the token to the browser.
const token = await events.mintClientToken({
  memberId: "member_123",
  sessionId: "session_456",
  ttlSeconds: 900,
});`;

const CONFIGURE_BROWSER = `import { ScanCustomerSdk } from "@scanafrica/customer-sdk-js";

const sdk = new ScanCustomerSdk({
  baseUrl: "https://api.ottoafrica.com",
  clientToken: "<from POST /api/auth/client-token>",
  onTokenExpiring: async () => fetchNewTokenFromYourServer(),
});`;

const FIRST_CALL = `const programs = await sdk.listPrograms();
console.log(programs);`;

const POPUP = `import { openScanLoyaltyPopup } from "@scanafrica/loyalty-popup-widget";

openScanLoyaltyPopup({
  memberCode: "ABCD-EFGH-IJKL",
  customerSdk: sdk,
  onError: (e) => console.error(e),
});`;

const ERRORS = `try {
  await sdk.listPrograms();
} catch (err) {
  console.error(err.httpStatus, err.message, err.details);
}`;

const path = (method, p) => (
  <>
    {c(method)} {c(p)}
  </>
);

const NOT_SERVED = <span className="docs-tag">Path not served</span>;

const CUSTOMER_ROWS = [
  [c("listPrograms()"), path("GET", "/api/merchant/loyalty/programs"), "Lists the loyalty programs."],
  [c("getProgram(programId)"), path("GET", "/api/merchant/loyalty/programs/:id"), "Reads one program."],
  [c("listRewards(programId)"), path("GET", "/api/merchant/loyalty/rewards/program/:programId"), "Lists the rewards of a program."],
  [c("redeemReward(rewardId, payload)"), path("PUT", "/api/merchant/loyalty/rewards/:id"), "Sends payload to the reward. The API uses this path to update a reward."],
  [<>{c("lookupMember(memberCode)")} {NOT_SERVED}</>, path("GET", "/api/merchant/loyalty/lookup?member_code="), "Finds a member by member code."],
  [<>{c("recordActivity(payload)")} {NOT_SERVED}</>, path("POST", "/api/merchant/loyalty/record-activity"), "Records an activity."],
  [<>{c("trackTrigger(eventName, payload)")} {NOT_SERVED}</>, path("POST", "/api/merchant/loyalty/record-activity"), <>Calls {c("recordActivity")} with {c("event_name")} added.</>],
];

const EVENTS_ROWS = [
  [c("mintClientToken(payload)"), path("POST", "/api/auth/client-token"), "Creates a client token for the browser."],
  [c("getPrograms()"), path("GET", "/api/merchant/loyalty/programs"), "Lists the loyalty programs."],
  [c("getProgram(programId)"), path("GET", "/api/merchant/loyalty/programs/:id"), "Reads one program."],
  [c("listRewards(programId)"), path("GET", "/api/merchant/loyalty/rewards/program/:programId"), "Lists the rewards of a program."],
  [c("claimGiftCard(token)"), path("GET", "/api/customer/giftcards/claim?token="), "Claims a gift card with a claim token."],
  [<>{c("lookupMember(memberCode)")} {NOT_SERVED}</>, path("GET", "/api/merchant/loyalty/lookup?member_code="), "Finds a member by member code."],
  [<>{c("enrollMember(programId, identifier)")} {NOT_SERVED}</>, path("POST", "/api/merchant/loyalty/programs/:id/members/enroll"), "Adds a member to a program."],
  [<>{c("recordActivity(payload)")} {NOT_SERVED}</>, path("POST", "/api/merchant/loyalty/record-activity"), "Records an activity."],
  [
    <>{c("trackTrigger(eventName, payload)")} {NOT_SERVED}</>,
    path("POST", "/api/merchant/loyalty/record-activity"),
    <>For {c("purchase_completed")} and {c("giftcard_redeemed")}, sends payload unchanged. For other events, adds {c("event_name")}.</>,
  ],
  [<>{c("issueGiftCard(payload)")} {NOT_SERVED}</>, path("POST", "/api/customer/giftcards/purchase"), "Buys a gift card."],
];

const CUSTOMER_OPTIONS = [
  { name: "baseUrl", type: "string", required: true, description: <>The API host, for example {c("https://api.ottoafrica.com")}.</> },
  { name: "clientToken", type: "string", required: true, description: "The client token from your server." },
  { name: "fetchImpl", type: "function", description: <>A function that sends HTTP requests. The default is the global {c("fetch")}.</> },
  { name: "onTokenExpiring", type: "async function", description: "On a 401, the SDK calls this function. It must return a new client token. The SDK then sends the request again." },
];

const EVENTS_OPTIONS = [
  { name: "baseUrl", type: "string", required: true, description: "The API host." },
  { name: "apiKey", type: "string", required: true, description: "Your secret API key. Use it on the server only." },
  { name: "fetchImpl", type: "function", description: <>A function that sends HTTP requests. The default is the global {c("fetch")}.</> },
];

const TOKEN_BODY = [
  { name: "memberId", type: "string", required: true, description: "1 to 100 characters." },
  { name: "sessionId", type: "string", required: true, description: "1 to 120 characters." },
  { name: "ttlSeconds", type: "integer", description: "300 to 3600." },
  { name: "allowedOrigins", type: "string[]", description: "Each value is 255 characters or fewer." },
  { name: "scopes", type: "string[]", description: "Each value is 80 characters or fewer." },
];

const POPUP_OPTIONS = [
  { name: "memberCode", type: "string", description: "The member code to show and to look up." },
  { name: "customerSdk", type: "ScanCustomerSdk", description: "Without it, the popup runs in preview mode and does not call Scan." },
  { name: "onMemberValidated", type: "function", description: "Called with the member after the lookup." },
  { name: "onRecordActivityRequested", type: "function", description: <>Called with the activity payload. Return {c("false")} to stop the call.</> },
  { name: "onActivityRecorded", type: "function", description: "Called with the result after Scan records the activity." },
  { name: "onError", type: "function", description: "Called with the error." },
  { name: "onClose", type: "function", description: "Called when the person closes the popup." },
];

/**
 * JavaScript and Node SDKs: install, configure, first call, then the methods.
 */
const JavascriptSdkDocs = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide", label: "Make your first call" },
    { href: "#reference", label: "Reference" },
    { href: "#ref-customer", label: "Customer SDK", depth: 2 },
    { href: "#ref-events", label: "Events SDK", depth: 2 },
    { href: "#ref-popup", label: "Popup widget", depth: 2 },
    { href: "#ref-errors", label: "Errors", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="JavaScript SDK - Scan Africa API Documentation"
        description="Scan loyalty SDKs on npm: @scanafrica/customer-sdk-js, events-sdk-node, loyalty-popup-widget."
        keywords="Scan JavaScript SDK, Node SDK, loyalty SDK, npm"
        url="https://ottoafrica.com/docs/sdks/javascript"
      />
      <DocsLayout currentPage="/docs/sdks" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="SDKs"
            title="JavaScript and Node SDKs"
            lead="Three npm packages call the loyalty API: one for your server, one for the browser, and a popup."
            notFor={
              <>
                For payments, quote on your server with the REST API. See <Link to="/docs/transfers">Transfers</Link>. For all SDKs, see{" "}
                <Link to="/docs/sdks">SDKs and libraries</Link>.
              </>
            }
          />

          <Facts
            items={[
              { label: "Packages", value: <>{c("@scanafrica/customer-sdk-js")}, {c("@scanafrica/events-sdk-node")}, {c("@scanafrica/loyalty-popup-widget")}</> },
              { label: "Module", value: "ES module. No build step." },
              { label: "Server", value: "Events SDK with your Bearer API key." },
              { label: "Browser", value: "Customer SDK with a short-lived client token." },
            ]}
          />

          <Part id="guide" label="Guide" title="Make your first call">
            Configure the server, give the browser a token, then call the API.
          </Part>

          <Steps>
            <Step title="Install the packages">
              <CodeBlock language="bash" code={INSTALL} />
            </Step>
            <Step title="Configure the events SDK on your server">
              <p>Give it the API host and your API key. Keep the key on the server.</p>
              <CodeBlock language="javascript" code={CONFIGURE_SERVER} />
            </Step>
            <Step title="Create a client token" call={{ method: "POST", path: "/api/auth/client-token", href: "#ref-events" }}>
              <p>
                Call {c("mintClientToken")} on your server. Send {c("memberId")} and {c("sessionId")}. Send the token to the browser.
              </p>
              <CodeBlock language="javascript" code={MINT_TOKEN} />
            </Step>
            <Step title="Configure the customer SDK in the browser">
              <p>
                Give it the API host and the client token. Add {c("onTokenExpiring")} to get a new token after a 401.
              </p>
              <CodeBlock language="javascript" code={CONFIGURE_BROWSER} />
            </Step>
            <Step title="Make the first call" call={{ method: "GET", path: "/api/merchant/loyalty/programs", href: "#ref-customer" }}>
              <p>List the loyalty programs. The SDK returns the JSON body.</p>
              <CodeBlock language="javascript" code={FIRST_CALL} />
            </Step>
            <Step title="Open the popup" optional>
              <p>Give the popup a member code and the customer SDK.</p>
              <CodeBlock language="javascript" code={POPUP} />
            </Step>
          </Steps>

          <Part id="reference" label="Reference" title="Methods">
            Each method, the call it makes, and what it does.
          </Part>

          <Note tone="warning" title="Paths that the API does not serve">
            <p>
              Methods with the {NOT_SERVED} tag call a path that the Scan API does not have now. Do not use them in production.
            </p>
          </Note>

          <h3 className="docs-ref-group" id="ref-customer">Customer SDK</h3>
          <p>
            {c("new ScanCustomerSdk(options)")}. The constructor throws an error if {c("baseUrl")} or {c("clientToken")} is missing.
          </p>
          <FieldList title="Options" fields={CUSTOMER_OPTIONS} />
          <SimpleTable head={["Method", "Call", "What it does"]} rows={CUSTOMER_ROWS} />

          <h3 className="docs-ref-group" id="ref-events">Events SDK</h3>
          <p>
            {c("new ScanEventsSdk(options)")}. The constructor throws an error if {c("baseUrl")} or {c("apiKey")} is missing.
          </p>
          <FieldList title="Options" fields={EVENTS_OPTIONS} />
          <SimpleTable head={["Method", "Call", "What it does"]} rows={EVENTS_ROWS} />
          <FieldList title="mintClientToken payload" fields={TOKEN_BODY} />

          <h3 className="docs-ref-group" id="ref-popup">Popup widget</h3>
          <p>
            {c("openScanLoyaltyPopup(options)")} opens a 420 by 640 browser window. It returns the window, or {c("null")} if the browser blocks it.
          </p>
          <p>
            The Record Activity button sends {c("amount: 50")} and {c("activity_type: \"GIFT_CARD_PURCHASE\"")} with the member code.
          </p>
          <FieldList title="Options" fields={POPUP_OPTIONS} />

          <h3 className="docs-ref-group" id="ref-errors">Errors</h3>
          <p>
            For a status that is not 2xx, each SDK throws an {c("Error")}. {c("message")} is the API message.
          </p>
          <p>
            {c("httpStatus")} is the HTTP status. {c("details")} is the JSON body. See <Link to="/docs/error-handling">Error handling</Link>.
          </p>
          <CodeBlock language="javascript" code={ERRORS} />
        </div>
      </DocsLayout>
    </>
  );
};

export default JavascriptSdkDocs;
