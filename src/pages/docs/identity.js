import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import { PageIntro, Facts, Part, SimpleTable, Note } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;

const CREDENTIAL_ROWS = [
  [
    "Your server calls Scan for your business",
    "Merchant API key",
    <>Make a key, then send {c("Authorization: Bearer sk_...")}. <Link to="/docs/authentication#guide-key">Guide</Link></>,
  ],
  [
    "A partner platform provisions or operates merchants",
    "Channel API key",
    <>Operator-issued {c("ch_test_")} / {c("ch_live_")} with scopes and CIDRs. <Link to="/docs/channel-api">Channel API</Link></>,
  ],
  [
    "A staff member signs in to your business app",
    "Business session",
    <>Email or phone and password, then a code if Scan asks. <Link to="/docs/authentication#guide-business">Guide</Link></>,
  ],
  [
    "A customer signs in to your customer app",
    "Customer session",
    <>Phone number, then a code. <Link to="/docs/authentication#guide-customer">Guide</Link></>,
  ],
  [
    "A browser or phone calls the loyalty SDK",
    "Client token",
    <>Your server makes a short token with its API key. <Link to="/docs/authentication#ref-client-token">Reference</Link></>,
  ],
];

const PAGE_ROWS = [
  [<Link to="/docs/authentication">Authentication</Link>, "Merchant keys, CIDR policy, sign-in, and client tokens."],
  [<Link to="/docs/channel-api">Channel API</Link>, "Partner provisioning, grants, and opted-in merchant routes."],
  [<Link to="/docs/pin">Transaction PIN</Link>, "Set, change, and check the PIN that approves money movement."],
  [<Link to="/docs/user-management">User management</Link>, "Invite staff and set their access."],
];

/**
 * Identity overview: pick the credential for the caller.
 */
const Identity = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#choose", label: "Choose a credential" },
    { href: "#pages", label: "Identity pages" },
    { href: "#sessions", label: "Customer sessions" },
  ];

  return (
    <>
      <SEO
        title="Identity API - Scan Africa Documentation"
        description="Scan Identity: API keys, sign-in for business and customer apps, transaction PIN, and sessions."
        keywords="Scan identity, login, API key, transaction PIN, MFA"
        url="https://ottoafrica.com/docs/identity"
      />
      <DocsLayout currentPage="/docs/identity" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Identity"
            title="Identity"
            lead="Every call tells Scan who the caller is. Choose the credential that matches who makes the call."
          />

          <Facts
            items={[
              { label: "Header", value: <>{c("Authorization: Bearer <token>")} for every credential.</> },
              { label: "Money", value: <>A send also needs the PIN. See <Link to="/docs/pin">Transaction PIN</Link>.</> },
              { label: "Host", value: c("https://api.ottoafrica.com") },
            ]}
          />

          <Part id="choose" label="Start" title="Choose a credential">
            Find the row that matches your caller.
          </Part>
          <SimpleTable head={["Who calls", "Credential", "How to get it"]} rows={CREDENTIAL_ROWS} />
          <Note tone="warning">
            <p>Do not put an API key in an app or a web page. Use a session or a client token there.</p>
          </Note>

          <h2 id="pages">Identity pages</h2>
          <SimpleTable head={["Page", "What it covers"]} rows={PAGE_ROWS} />

          <h2 id="sessions">Customer sessions</h2>
          <p>A customer can see and end the sessions on their account.</p>
          <SimpleTable
            head={["Call", "What it does"]}
            rows={[
              [c("GET /api/customer/security/sessions"), "Lists the active sessions."],
              [c("DELETE /api/customer/security/sessions/:id"), "Ends one session."],
              [c("POST /api/customer/security/sessions/revoke-others"), "Ends every session except this one."],
              [c("GET /api/customer/profile/check_biometric"), "Reads the biometric sign-in setting."],
              [c("PUT /api/customer/profile/update_biometric"), "Changes the biometric sign-in setting."],
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default Identity;
