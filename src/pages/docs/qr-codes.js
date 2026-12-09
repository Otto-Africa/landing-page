import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import DocsOpener from "../../components/DocsOpener";
import "./docs.css";

/**
 * Merchant static QR, customer code, and public collect.
 */
const QRCodes = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#when-why-how", label: "When, why, and how" },
    { href: "#merchant", label: "Merchant till code" },
    { href: "#customer", label: "Customer code" },
    { href: "#public", label: "Public pay" },
  ];

  return (
    <>
      <SEO
        title="QR Codes API - Scan Africa API Documentation"
        description="Read and regenerate a merchant static QR, resolve a customer code, and collect on a public QR."
        keywords="QR code API, payment QR codes, static QR, Scan QR codes"
        url="https://ottoafrica.com/docs/qr-codes"
      />
      <DocsLayout
        currentPage="/docs/qr-codes"
        onThisPageItems={onThisPageItems}
        nutshell="The live QR API is a merchant static till code, a customer personal code, and a public collect on that code."
      >
        <div className="docs-content">
          <h1 id="overview">QR codes</h1>

          <DocsOpener
            lead="A QR code is a scan target. The merchant code sits at the till. The customer code is that person’s Scan identity."
            when="Use the merchant static code for a counter. Use the customer code when someone pays a person. Use Payments collect when you invoice by API without a scan."
            why="The code is the handle. The payment itself is a collect or a money-flow send."
            how="GET the static merchant code, or POST regenerate. Customers read GET /api/customer/qr/me. A public payer POSTs /api/public/customer-qr/:ref/collect."
          />

          <h2 id="merchant">Merchant till code</h2>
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
                <td><code>/api/merchant/merchantqrcode/static</code></td>
                <td>Read the business static QR</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/merchant/merchantqrcode/static/regenerate</code></td>
                <td>Replace that code</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/merchant/merchantqrcode/verify/:id</code></td>
                <td>Check a merchant QR id</td>
              </tr>
            </tbody>
          </table>
          <EndpointRef
            method="POST"
            path="/api/merchant/merchantqrcode/static/regenerate"
            summary="Replaces the business static QR. No body."
            response={`{ "message": "success", "data": { "qrId": "qr_1042" } }`}
            states={[
              { code: "200", tone: "ok", detail: "qrId is the new code." },
              { code: "404", tone: "error", detail: "No static QR configured." },
            ]}
          />

          <h2 id="customer">Customer code</h2>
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
                <td><code>/api/customer/qr/me</code></td>
                <td>Read the signed-in customer’s QR</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/customer/qr/me/reset</code></td>
                <td>Replace that QR</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/customer/qr/resolve</code></td>
                <td>Resolve a scanned code</td>
              </tr>
              <tr>
                <td><code>GET</code></td>
                <td><code>/api/customer/payments/qr/scan/:qrId</code></td>
                <td>Read a scanned payment QR</td>
              </tr>
            </tbody>
          </table>

          <h2 id="public">Public pay</h2>
          <p>
            A shared customer QR is public. Paying it creates a collect. The
            page at <code>GET /pay/:qrId</code> is the hosted scan target.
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
                <td><code>GET</code></td>
                <td><code>/api/public/customer-qr/:ref</code></td>
                <td>Read a public customer QR</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/api/public/customer-qr/:ref/collect</code></td>
                <td>Start a collect on that QR</td>
              </tr>
            </tbody>
          </table>
          <p>
            Invoice collect, not QR, is on <Link to="/docs/payments">payments</Link>.
            Scan-to-Scan after a resolve is on <Link to="/docs/transfers">transfers</Link>.
          </p>
        </div>
      </DocsLayout>
    </>
  );
};

export default QRCodes;
