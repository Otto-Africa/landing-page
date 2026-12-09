import React from "react";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import DocsOpener from "../../components/DocsOpener";
import "./docs.css";

/**
 * Merchant team and staff paths that are registered.
 */
const UserManagement = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#when-why-how", label: "When, why, and how" },
    { href: "#invite", label: "Invite" },
    { href: "#staff", label: "Staff" },
    { href: "#access", label: "Access and approvals" },
  ];

  const inviteExample = `{
  "invitees": [
    {
      "email": "ama@example.com",
      "firstname": "Ama",
      "lastname": "Mensah",
      "role": "cashier"
    }
  ]
}`;

  return (
    <>
      <SEO
        title="User Management API - Scan Africa API Documentation"
        description="Invite staff, list members, change roles, and approve team requests on the Scan merchant API."
        keywords="user management API, team members, staff roles, Scan user management"
        url="https://ottoafrica.com/docs/user-management"
      />
      <DocsLayout
        currentPage="/docs/user-management"
        onThisPageItems={onThisPageItems}
        nutshell="Staff live on the team and business staff paths. Invite by email or phone, then set a role."
      >
        <div className="docs-content">
          <h1 id="overview">User management</h1>

          <DocsOpener
            lead="User management invites people onto one merchant business and sets what they can do."
            when="Use this page to invite staff, resend an invite, change a role, or approve a request. Use Identity API keys for a partner server. Use customer register for end users."
            why="Money operations need named people. Scan stores them on the business."
            how="Authenticate as a merchant. POST /api/merchant/team/invite. List staff with GET /api/merchant/business/staff. Change a role with PUT .../role."
          />

          <h2 id="invite">Invite</h2>
          <p>
            Send <code>invitees</code> or <code>team_members</code>, at least
            one person. Each person can set <code>email</code> or{" "}
            <code>phone</code> / <code>phone_number</code>, plus optional{" "}
            <code>role</code>, <code>role_id</code>, <code>location_id</code>,{" "}
            <code>firstname</code>, and <code>lastname</code>. A top-level{" "}
            <code>location_id</code> applies to invitees that omit their own.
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
                <td><code>/api/merchant/team/invite</code></td>
                <td>Invite one or more people</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/merchant/team/invitations</code></td>
                <td>List invitations</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/team/invitations/:public_id/resend</code></td>
                <td>Resend one invitation</td>
              </tr>
              <tr>
                <td><code>DELETE</code></td>
                <td><code>/api/merchant/team/invitations/:public_id</code></td>
                <td>Withdraw an invitation</td>
              </tr>
            </tbody>
          </table>
          <EndpointRef
            method="POST"
            path="/api/merchant/team/invite"
            summary="Invites staff. Each invitee needs an email or a phone. role is optional."
            request={inviteExample}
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
              { code: "200 success", tone: "ok", detail: "results[].success is true. The invite expires in 72 hours." },
              { code: "200 failed invitee", tone: "error", detail: "That invitee’s result has success false and an error. Other invitees can still succeed." },
              { code: "400", tone: "error", detail: "invitees is empty, or this merchant has no active business." },
            ]}
          />

          <h2 id="staff">Staff</h2>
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
                <td><code>GET</code></td>
                <td><code>/api/merchant/team/me</code></td>
                <td>The signed-in member</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/merchant/business/staff</code></td>
                <td>List staff</td>
              </tr>
              <tr>
                <td><code>PUT</code></td>
                <td><code>/api/merchant/business/staff/:userId/role</code></td>
                <td>Set <code>role</code> or <code>role_id</code></td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/merchant/business/staff/:userId/remove-preview</code></td>
                <td>What removing this person changes</td>
              </tr>
              <tr>
                <td><code>DELETE</code></td>
                <td><code>/api/merchant/business/staff/:userId</code></td>
                <td>Remove a staff user</td>
              </tr>
            </tbody>
          </table>

          <h2 id="access">Access and approvals</h2>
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
                <td><code>GET</code></td>
                <td><code>/api/merchant/team/role-defaults</code></td>
                <td>Default permissions for roles</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/merchant/team/members/:userId/access</code></td>
                <td>Read one member’s access</td>
              </tr>
              <tr>
                <td><code>PUT</code></td>
                <td><code>/api/merchant/team/members/:userId/access</code></td>
                <td>Update that access</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/merchant/team/approvals</code></td>
                <td>List pending approvals</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/team/approvals/:id/approve</code></td>
                <td>Approve</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/team/approvals/:id/decline</code></td>
                <td>Decline</td>
              </tr>
            </tbody>
          </table>
        </div>
      </DocsLayout>
    </>
  );
};

export default UserManagement;
