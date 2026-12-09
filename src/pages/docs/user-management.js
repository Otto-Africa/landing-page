import React from "react";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import { PageIntro, Facts, Part, Steps, Step, SimpleTable } from "../../components/docs/Guide";
import "./docs.css";

const c = (text) => <code>{text}</code>;
const TEAM = "/api/merchant/team";
const STAFF = "/api/merchant/business/staff";

/**
 * User management: invite staff and set their access.
 */
const UserManagement = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#guide-invite", label: "Add a staff member" },
    { href: "#guide-change", label: "Change or remove access" },
    { href: "#reference", label: "Reference" },
    { href: "#ref-invite", label: "Invitations", depth: 2 },
    { href: "#ref-staff", label: "Staff", depth: 2 },
    { href: "#ref-access", label: "Access and approvals", depth: 2 },
  ];

  return (
    <>
      <SEO
        title="User Management API - Scan Africa Documentation"
        description="Invite staff, list members, change roles, and approve team requests on the Scan business API."
        keywords="user management API, team members, staff roles, Scan user management"
        url="https://ottoafrica.com/docs/user-management"
      />
      <DocsLayout currentPage="/docs/user-management" onThisPageItems={onThisPageItems}>
        <div className="docs-content">
          <PageIntro
            eyebrow="Identity"
            title="User management"
            lead="Invite people to a business and set what each person can do."
          />

          <Facts
            items={[
              { label: "Paths", value: <>{c(TEAM)} and {c(STAFF)}.</> },
              { label: "Sign in", value: "Business session." },
              { label: "Invites", value: "Expire after 72 hours." },
            ]}
          />

          <Part id="guide-invite" label="Guide" title="Add a staff member">
            Invite by email or phone, then let the person accept.
          </Part>
          <Steps>
            <Step title="See the roles" optional call={{ method: "GET", path: `${TEAM}/role-defaults`, href: "#ref-access" }}>
              <p>Read the default access of each role.</p>
            </Step>
            <Step title="Send the invite" call={{ method: "POST", path: `${TEAM}/invite`, href: "#ref-invite-call" }}>
              <p>Send one or more people with a role. Each result has an {c("invite_url")}.</p>
            </Step>
            <Step title="Follow the invite" call={{ method: "GET", path: `${TEAM}/invitations`, href: "#ref-invite" }}>
              <p>Resend an invite that expired, or withdraw one that you do not need.</p>
            </Step>
          </Steps>

          <Part id="guide-change" label="Guide" title="Change or remove access">
            Change the role or the access of a member, or remove the member.
          </Part>
          <Steps>
            <Step title="Change the role" call={{ method: "PUT", path: `${STAFF}/:userId/role`, href: "#ref-staff" }}>
              <p>Send {c("role")} or {c("role_id")}.</p>
            </Step>
            <Step title="Check before you remove" call={{ method: "GET", path: `${STAFF}/:userId/remove-preview`, href: "#ref-staff" }}>
              <p>The preview shows what the removal changes.</p>
            </Step>
            <Step title="Remove the member" call={{ method: "DELETE", path: `${STAFF}/:userId`, href: "#ref-staff" }}>
              <p>The person can no longer use the business.</p>
            </Step>
          </Steps>

          <Part id="reference" label="Reference" title="Calls">
            All calls need a business session.
          </Part>

          <h3 className="docs-ref-group" id="ref-invite">Invitations</h3>
          <EndpointRef
            id="ref-invite-call"
            method="POST"
            path={`${TEAM}/invite`}
            summary="Invites one or more people. Each person needs an email or a phone."
            body={[
              { name: "invitees", type: "object[]", required: true, description: <>One or more people. {c("team_members")} is the same field.</> },
              { name: "invitees[].email", type: "string", description: <>Send {c("email")} or {c("phone")}.</> },
              { name: "invitees[].phone", type: "string", description: <>{c("phone_number")} is the same field.</> },
              { name: "invitees[].role", type: "string", description: <>The role name. Or send {c("role_id")}.</> },
              { name: "invitees[].firstname", type: "string", description: "The first name." },
              { name: "invitees[].lastname", type: "string", description: "The last name." },
              { name: "invitees[].location_id", type: "string", description: "The location of the person." },
              { name: "location_id", type: "string", description: "The location for invitees that do not have one." },
            ]}
            request={`{
  "invitees": [
    {
      "email": "ama@example.com",
      "firstname": "Ama",
      "lastname": "Mensah",
      "role": "cashier"
    }
  ]
}`}
            response={`{
  "message": "success",
  "data": {
    "business_id": 4,
    "results": [
      {
        "success": true,
        "invitation_public_id": "018f6c3a-7b2e-7c4a-9d11-2a6b8c0e4f10",
        "email": "ama@example.com",
        "role_name": "cashier",
        "expires_at": "2026-04-05T10:00:00.000Z",
        "invite_url": "https://ottoafrica.com/accept-invite?token=<token>"
      }
    ]
  }
}`}
            states={[
              { code: "200 success", tone: "ok", detail: "results[].success is true." },
              { code: "200 failed invitee", tone: "error", detail: "That result has success false and an error. The other invites can still go." },
              { code: "400", tone: "error", detail: "invitees is empty, or the user has no active business." },
            ]}
          />
          <SimpleTable
            head={["Call", "What it does"]}
            rows={[
              [c(`GET ${TEAM}/invitations`), "Lists the invitations."],
              [c(`POST ${TEAM}/invitations/:public_id/resend`), "Sends one invitation again."],
              [c(`DELETE ${TEAM}/invitations/:public_id`), "Withdraws one invitation."],
            ]}
          />

          <h3 className="docs-ref-group" id="ref-staff">Staff</h3>
          <SimpleTable
            head={["Call", "What it does"]}
            rows={[
              [c(`GET ${TEAM}/me`), "Reads the signed-in member."],
              [c(`GET ${STAFF}`), "Lists the staff."],
              [c(`PUT ${STAFF}/:userId/role`), <>Sets {c("role")} or {c("role_id")}.</>],
              [c(`GET ${STAFF}/:userId/remove-preview`), "Shows what the removal changes."],
              [c(`DELETE ${STAFF}/:userId`), "Removes a staff member."],
            ]}
          />

          <h3 className="docs-ref-group" id="ref-access">Access and approvals</h3>
          <SimpleTable
            head={["Call", "What it does"]}
            rows={[
              [c(`GET ${TEAM}/role-defaults`), "Reads the default access of each role."],
              [c(`GET ${TEAM}/members/:userId/access`), "Reads the access of one member."],
              [c(`PUT ${TEAM}/members/:userId/access`), "Changes the access of one member."],
              [c(`GET ${TEAM}/approvals`), "Lists the requests that wait for approval."],
              [c(`POST ${TEAM}/approvals/:id/approve`), "Approves a request."],
              [c(`POST ${TEAM}/approvals/:id/decline`), "Declines a request."],
            ]}
          />
        </div>
      </DocsLayout>
    </>
  );
};

export default UserManagement;
