import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import { PageIntro, Facts, Part, Steps, Step } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;

const TASKS = [
  {
    group: "Move money",
    items: [
      { to: "/docs/transfers", title: "Send money", text: "Send from a Scan wallet to a Scan user, a MoMo number, or a bank." },
      { to: "/docs/payments", title: "Collect a payment", text: "Ask a customer to pay by MoMo, card, bank, or Scan." },
      { to: "/docs/qr-codes", title: "Accept QR payments", text: "Resolve a scanned code and pay it." },
      { to: "/docs/escrow", title: "Hold money in escrow", text: "Keep a payment until the recipient delivers." },
      { to: "/docs/bill-splits", title: "Split a bill", text: "Ask friends to pay their share of a payment." },
      { to: "/docs/webhooks", title: "Get payment events", text: "Receive a signed POST when a collect is paid." },
    ],
  },
  {
    group: "Know your money",
    items: [
      { to: "/docs/transactions", title: "Read activity", text: "List sales, expenses, and transfers of a business." },
      { to: "/docs/settlements", title: "Check the balance", text: "Read the wallet balance and the payout requests." },
      { to: "/docs/accounting", title: "Keep the books", text: "Record sales and bills, and close a period." },
    ],
  },
  {
    group: "Keep customers",
    items: [
      { to: "/docs/loyalty", title: "Run a loyalty program", text: "Give points, levels, and vouchers." },
      { to: "/docs/promotions", title: "Give discounts", text: "Make promotions with dates and rules." },
      { to: "/docs/gift-cards", title: "Sell gift cards", text: "Issue and redeem gift cards." },
    ],
  },
  {
    group: "Serve many businesses",
    items: [
      { to: "/docs/channel-api#guide-provision", title: "Sign up businesses", text: "Add a business to Scan from your platform." },
      { to: "/docs/channel-api#guide-operate", title: "Act for a business", text: "List your businesses and read their locations." },
    ],
  },
  {
    group: "Sign in and security",
    items: [
      { to: "/docs/authentication", title: "Sign in a user", text: "Get a session with a phone number and a code." },
      { to: "/docs/pin", title: "Check a PIN", text: "Approve a payment with the transaction PIN." },
      { to: "/docs/user-management", title: "Manage team members", text: "Invite staff and set their roles." },
    ],
  },
];

/**
 * Docs home: what you can build, and where to start.
 */
const DocsIndex = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#start", label: "Start here" },
    { href: "#build", label: "What do you want to build?" },
    { href: "#help", label: "Help" },
  ];

  return (
    <>
      <SEO
        title="API Documentation - Scan Africa"
        description="Scan API documentation. Send and collect money, run loyalty programs, and keep the books from your own app."
        keywords="Scan API documentation, payment API, gift card API, loyalty program API, QR code API, Africa payments API"
        url="https://ottoafrica.com/docs"
      />
      <DocsLayout currentPage="/docs" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Scan API"
            title="Build with Scan"
            lead="Send and collect money, run loyalty programs, and keep the books from your own app. Every call goes to one host with one key."
          />

          <Facts
            items={[
              { label: "Host", value: c("https://api.ottoafrica.com") },
              { label: "Auth", value: <>{c("Authorization: Bearer <key>")}</> },
              { label: "Format", value: "JSON in, JSON out." },
              { label: "Amounts", value: "Pesewas. 100 pesewas = GHS 1.00." },
            ]}
          />

          <Part id="start" label="Start here" title="Make your first call">
            Do these steps once. Then open the page for the task you need.
          </Part>
          <Steps>
            <Step title="Get an API key">
              <p>
                <strong>A business:</strong> sign in as your business user with {c("POST /api/auth/merchant/login")}. Then send that session
                to {c("POST /api/merchant/api-keys")}.
              </p>
              <p>
                <strong>A channel partner</strong> (a platform that serves many businesses): ask Scan support for a channel key. Send your
                server IP ranges and the scopes that you need.
              </p>
              <p>
                The <Link to="/docs/getting-started#path">Quickstart</Link> shows each path.
              </p>
            </Step>
            <Step title="Make a call">
              <p>
                Send the key in the {c("Authorization")} header. The Quickstart has a first call to copy for a{" "}
                <Link to="/docs/getting-started#guide">business</Link> and for a{" "}
                <Link to="/docs/getting-started#guide-channel">channel</Link>.
              </p>
            </Step>
            <Step title="Test the flow">
              <p>
                A test key also moves real money. Use small amounts, and follow the checks on the <Link to="/docs/testing">Testing</Link> page.
              </p>
            </Step>
          </Steps>

          <h2 id="build">What do you want to build?</h2>
          {TASKS.map((group) => (
            <section key={group.group}>
              <h3>{group.group}</h3>
              <div className="docs-tasks">
                {group.items.map((item) => (
                  <Link key={item.to + item.title} to={item.to} className="docs-card">
                    <span className="docs-card-title">{item.title}</span>
                    <span className="docs-card-description">{item.text}</span>
                    <span className="docs-card-link">Open guide →</span>
                  </Link>
                ))}
              </div>
            </section>
          ))}

          <h2 id="help">Help</h2>
          <ul>
            <li>
              <Link to="/docs/error-handling">Error handling</Link>: what each error means and what to do.
            </li>
            <li>
              <Link to="/docs/rate-limits">Rate limits</Link>: how many calls you can make.
            </li>
            <li>
              <Link to="/docs/sdks">SDKs and libraries</Link>: the packages for JavaScript and other languages.
            </li>
            <li>
              <Link to="/docs/support">Support</Link>: how to get help from Scan.
            </li>
          </ul>
        </div>
      </DocsLayout>
    </>
  );
};

export default DocsIndex;
