import React from "react";
import { Link } from "react-router-dom";
import DocsLayout from "../../layout/DocsLayout";
import SEO from "../../components/SEO";
import EndpointRef from "../../components/EndpointRef";
import DocsOpener from "../../components/DocsOpener";
import "./docs.css";

/**
 * Scan Payments API. Partners call Scan. Scan talks to providers.
 */
const Payments = () => {
  const onThisPageItems = [
    { href: "#overview", label: "Overview" },
    { href: "#when-why-how", label: "When, why, and how" },
    { href: "#collect", label: "Collect" },
    { href: "#pay", label: "Pay and payout" },
    { href: "#status", label: "Status" },
    { href: "#ratings", label: "Ratings" },
  ];

  const collectExample = `{
  "amount_minor": 1000,
  "currency": "GHS",
  "description": "Invoice 1042",
  "recipient_name": "Ama Mensah",
  "issue_invoice": true
}`;

  const payExample = `{
  "amount_minor": 5000,
  "currency": "GHS",
  "pay_mode": "manual_recorded",
  "manual_source": "cash",
  "recipient_name": "Ama Mensah",
  "idempotency_key": "7c9e6679-7425-40de-944b-e07fc1f90ae7"
}`;

  return (
    <>
      <SEO
        title="Payments API - Scan Africa Documentation"
        description="Collect and pay through the Scan API. Authenticate with a Bearer API key on api.ottoafrica.com."
        keywords="Scan payments API, collect, transfer, payout, merchant API"
        url="https://ottoafrica.com/docs/payments"
      />
      <DocsLayout
        currentPage="/docs/payments"
        onThisPageItems={onThisPageItems}
        nutshell="Call the Scan API at api.ottoafrica.com. Use a Bearer API key. Scan collects and pays on your behalf."
      >
        <div className="docs-content">
          <h1 id="overview">Payments</h1>

          <DocsOpener
            lead="Payments is the Scan module that moves money into and out of wallets. Your app calls Scan. Scan talks to rails and providers for you."
            when="Use Payments when you collect an invoice or accept a link payment. Use Transfers for every send, including a wallet top-up. Poll GET /api/money-flow/v1/transactions/:id while a payment is still open."
            why="Partners need one public API for money movement. Scan authenticates the caller, records the movement, and returns status. You do not send provider keys from your app."
            how="Authenticate with a Bearer API key. POST /api/merchant/collect to receive money. New payouts use /api/money-flow/v1. POST /api/merchant/transfer only records a bill that was paid outside Scan or is due later. Amounts use pesewas."
          />

          <p>
            Related pages: <Link to="/docs/transfers">transfers</Link>,{" "}
            <Link to="/docs/funding-flows">funding flows</Link>, and{" "}
            <Link to="/docs/webhooks">webhooks</Link>. Base URL:{" "}
            <code>https://api.ottoafrica.com</code>.
          </p>
          <p>
            Header: <code>Authorization: Bearer sk_live_...</code> or{" "}
            <code>sk_test_...</code>. See{" "}
            <Link to="/docs/identity">Identity</Link>.
          </p>

          <h2 id="collect">Collect</h2>
          <p>
            A collect starts at <code>awaiting_payment</code>. It finishes as{" "}
            <code>paid</code>, <code>cancelled</code>, or <code>expired</code>.
            Amounts in the response are pesewas.
          </p>
          <EndpointRef
            method="POST"
            path="/api/merchant/collect"
            summary="Creates a collect request. recipient_name is required when issue_invoice is true."
            request={collectExample}
            response={`{
  "message": "success",
  "data": {
    "public_id": "col_0123456789abcdef",
    "paymentIntentPublicId": "col_0123456789abcdef",
    "collectIntentPublicRef": "C-1042",
    "status": "awaiting_payment",
    "amount_minor": 1000,
    "subtotal_minor": 1000,
    "discount_minor": 0,
    "tax_minor": 0,
    "payable_minor": 1000,
    "currency": "GHS",
    "invoice": { "doc_number": "INV-1042", "status": "open" },
    "payment_options": {
      "qr_id": "col_0123456789abcdef",
      "amount_major": "10.00",
      "share_url": "https://ottoafrica.com/pay/col_0123456789abcdef"
    }
  }
}`}
            states={[
              { code: "200 awaiting_payment", tone: "pending", detail: "The collect is open." },
              { code: "409 IDEMPOTENCY_CONFLICT", tone: "error", detail: "The idempotency key was already used for a different collect." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "amount_minor is missing, or recipient_name is missing on an invoice." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/collect/quote"
            summary="Quotes tax and discount before create. amount_minor is required."
            request={`{ "amount_minor": 1000, "currency": "GHS" }`}
            response={`{
  "message": "success",
  "data": { "amount_minor": 1000, "tax_minor": 0, "discount_minor": 0, "payable_minor": 1000, "currency": "GHS" }
}`}
            states={[{ code: "200", tone: "ok", detail: "The quote is the amount the payer will be asked for." }]}
          />
          <EndpointRef
            method="GET"
            path="/api/merchant/collect/:id"
            summary="Reads collect status and amounts."
            response={`{
  "message": "success",
  "data": {
    "public_id": "col_0123456789abcdef",
    "status": "awaiting_payment",
    "amount_minor": 1000,
    "amount_paid_minor": 0,
    "discount_minor": 0,
    "balance_due_minor": 1000,
    "currency": "GHS",
    "payer_name": null,
    "invoice": { "doc_number": "INV-1042", "status": "open" }
  }
}`}
            states={[
              { code: "200 awaiting_payment", tone: "pending", detail: "Still open. A QR past its time reads as expired while the row stays open." },
              { code: "200 paid", tone: "ok", detail: "The collect is paid. balance_due_minor is 0." },
              { code: "200 cancelled", tone: "failed", detail: "The merchant cancelled it." },
              { code: "200 expired", tone: "failed", detail: "The pay window ended." },
            ]}
          />
          <EndpointRef
            method="PUT"
            path="/api/merchant/collect/:id"
            summary="Updates an open collect. Same fields as create."
            request={collectExample}
            response={`{ "message": "success", "data": { "public_id": "col_0123456789abcdef", "status": "awaiting_payment" } }`}
            states={[
              { code: "200 awaiting_payment", tone: "pending", detail: "The open collect was updated." },
              { code: "409 COLLECT_NOT_OPEN", tone: "error", detail: "The collect is paid, cancelled, or expired." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/collect/:id/cancel"
            summary="Cancels an open collect."
            response={`{ "message": "success", "data": { "public_id": "col_0123456789abcdef", "status": "cancelled" } }`}
            states={[
              { code: "200 cancelled", tone: "failed", detail: "The collect is cancelled." },
              { code: "409 PAID_COLLECT_CANCEL", tone: "error", detail: "A paid collect cannot be cancelled." },
              { code: "409 ALREADY_PAID", tone: "error", detail: "Money already settled." },
            ]}
          />
          <EndpointRef
            method="PATCH"
            path="/api/merchant/collect/:id/discount"
            summary="Sets a discount on an open collect."
            request={`{ "discount_minor": 100 }`}
            response={`{ "message": "success", "data": { "status": "awaiting_payment", "discount_minor": 100 } }`}
            states={[{ code: "200", tone: "ok", detail: "discount_minor is the new discount in pesewas." }, { code: "409 COLLECT_NOT_OPEN", tone: "error", detail: "The collect is no longer awaiting payment." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/collect/:id/discount-lock"
            summary="Locks the discount so a later edit cannot change it."
            response={`{ "message": "success", "data": { "status": "awaiting_payment", "discount_lock": true } }`}
            states={[{ code: "200", tone: "ok", detail: "The discount is locked." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/collect/:id/invoice"
            summary="Issues the invoice."
            response={`{ "message": "success", "data": { "invoice": { "doc_number": "INV-1042", "status": "open" } } }`}
            states={[{ code: "200", tone: "ok", detail: "The invoice number is on the collect." }]}
          />
          <EndpointRef
            method="GET"
            path="/api/merchant/collect/:id/invoice.pdf"
            summary="Downloads the invoice PDF."
            response={`application/pdf`}
            responseNote="The body is the PDF file, not the JSON envelope."
            states={[{ code: "200", tone: "ok", detail: "The file is the invoice." }, { code: "404", tone: "error", detail: "No invoice has been issued." }]}
          />
          <EndpointRef
            method="PATCH"
            path="/api/merchant/collect/:id/loyalty"
            summary="Attaches a loyalty program."
            request={`{ "loyalty_program_id": 12 }`}
            response={`{ "message": "success", "data": { "loyalty_program_id": 12, "status": "awaiting_payment" } }`}
            states={[{ code: "200", tone: "ok", detail: "The program is attached." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/collect/:id/remind"
            summary="Sends a reminder. channels is optional: email, sms, or both."
            request={`{ "channels": ["email", "sms"] }`}
            response={`{ "message": "success", "data": { "reminded": true } }`}
            states={[{ code: "200", tone: "ok", detail: "The reminder was sent." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/collect/:id/sent"
            summary="Marks the invoice sent."
            response={`{ "message": "success", "data": { "status": "awaiting_payment" } }`}
            states={[{ code: "200", tone: "ok", detail: "The invoice is marked sent. The collect stays awaiting_payment until it is paid." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/collect/:id/share"
            summary="Emails the invoice. recipients is 1 to 20 email addresses."
            request={`{ "recipients": ["ama@example.com"] }`}
            response={`{
  "message": "success",
  "data": {
    "sent": true,
    "existing_users_notified": 1,
    "external_recipients": 0,
    "sms_sent": 0,
    "invoice_number": "INV-1042",
    "share_url": "https://ottoafrica.com/pay/col_0123456789abcdef"
  }
}`}
            states={[{ code: "200", tone: "ok", detail: "The invoice email was sent." }, { code: "422", tone: "error", detail: "recipients is empty or longer than 20." }]}
          />
          <EndpointRef
            method="GET"
            path="/api/merchant/collect/:id/timeline"
            summary="Reads the collect timeline."
            response={`{ "message": "success", "data": { "events": [] } }`}
            states={[{ code: "200", tone: "ok", detail: "events is the history of this collect." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/collect/requests"
            summary="Creates a payment request. Same body as collect."
            request={collectExample}
            response={`{ "message": "success", "data": { "public_id": "col_0123456789abcdef", "status": "awaiting_payment" } }`}
            states={[{ code: "200 awaiting_payment", tone: "pending", detail: "The request is open." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/merchant/collect/requests/customer"
            summary="Creates a payment request for one customer."
            request={collectExample}
            response={`{ "message": "success", "data": { "public_id": "col_0123456789abcdef", "status": "awaiting_payment" } }`}
            states={[{ code: "200 awaiting_payment", tone: "pending", detail: "Only that customer can pay it." }]}
          />
          <p>
            Scan posts <code>collect.paid</code> to your webhook when the
            collect settles. See <Link to="/docs/webhooks">webhooks</Link>.
          </p>
          <EndpointRef
            method="GET"
            path="/api/public/collect/:publicId/summary"
            summary="Public payer view of an open collect."
            response={`{ "message": "success", "data": { "status": "awaiting_payment", "amount_minor": 1000, "currency": "GHS" } }`}
            states={[
              { code: "200 awaiting_payment", tone: "pending", detail: "The payer can start a card or direct debit." },
              { code: "200 paid", tone: "ok", detail: "Already paid." },
              { code: "409 COLLECT_NOT_OPEN", tone: "error", detail: "The collect is cancelled or expired." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/public/collect/:publicId/card/initiate"
            summary="Starts a card checkout. Send an Idempotency-Key header of at least 8 characters. No JSON body."
            response={`{
  "message": "success",
  "data": {
    "debitRequestId": "ddr_1042",
    "status": "pending",
    "expiresAt": "2026-04-02T10:15:00.000Z",
    "checkoutUrl": "https://checkout.example/pay"
  }
}`}
            states={[
              { code: "200 pending", tone: "pending", detail: "Send the payer to checkoutUrl." },
              { code: "200 approved", tone: "ok", detail: "A retry of the same key after the card succeeded." },
              { code: "200 declined", tone: "failed", detail: "The card was not approved." },
              { code: "200 failed", tone: "failed", detail: "The checkout could not be completed." },
              { code: "200 expired", tone: "failed", detail: "The checkout window ended." },
              { code: "200 cancelled", tone: "failed", detail: "The payer cancelled." },
              { code: "409", tone: "error", detail: "The collect is already completed or closed." },
              { code: "422 VALIDATION_ERROR", tone: "error", detail: "Idempotency-Key is missing or shorter than 8 characters." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/public/collect/:publicId/direct-debit/initiate"
            summary="Starts a MoMo debit. Idempotency-Key header is required."
            request={`{ "phone": "233241234567", "network": "MTN" }`}
            response={`{
  "message": "success",
  "data": { "debitRequestId": "ddr_1042", "status": "pending", "expiresAt": "2026-04-02T10:15:00.000Z" }
}`}
            states={[
              { code: "200 pending", tone: "pending", detail: "Waiting for the payer to approve on their phone." },
              { code: "200 approved", tone: "ok", detail: "The debit succeeded." },
              { code: "200 declined", tone: "failed", detail: "The payer declined." },
              { code: "200 failed", tone: "failed", detail: "The debit failed." },
              { code: "409 MOMO_PAYMENT_PENDING", tone: "pending", detail: "A MoMo debit is already in progress." },
              { code: "409 PAYMENT_IN_PROGRESS", tone: "pending", detail: "Another payment is already running." },
              { code: "409 ALREADY_PAID", tone: "ok", detail: "The collect is already paid." },
            ]}
          />
          <EndpointRef
            method="GET"
            path="/api/public/collect/:publicId/direct-debit/status"
            summary="Polls a debit. Query debitRequestId is the id from initiate."
            request={`{ "debitRequestId": "ddr_1042" }`}
            requestNote="Query string."
            response={`{ "message": "success", "data": { "status": "pending" } }`}
            responseNote="reason is present when status is declined or failed."
            states={[
              { code: "200 pending", tone: "pending", detail: "Still waiting." },
              { code: "200 approved", tone: "ok", detail: "Paid." },
              { code: "200 declined", tone: "failed", detail: "The payer declined." },
              { code: "200 failed", tone: "failed", detail: "The debit failed. data.reason explains it." },
              { code: "200 expired", tone: "failed", detail: "The approval window ended." },
              { code: "200 cancelled", tone: "failed", detail: "The debit was cancelled." },
            ]}
          />
          <EndpointRef
            method="POST"
            path="/api/public/collect/:publicId/direct-debit/cancel"
            summary="Cancels a pending debit."
            response={`{ "message": "success", "data": { "debitRequestId": "ddr_1042", "status": "cancelled" } }`}
            states={[{ code: "200 cancelled", tone: "failed", detail: "The debit is cancelled." }, { code: "409", tone: "error", detail: "The debit already finished." }]}
          />
          <EndpointRef
            method="GET"
            path="/api/public/pay/resolve/:key"
            summary="Resolves a pay link before the payer starts a collect."
            response={`{ "message": "success", "data": { "kind": "collect" } }`}
            states={[{ code: "200", tone: "ok", detail: "The key resolves to a collect or a merchant QR." }, { code: "404", tone: "error", detail: "The key is unknown." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/public/pay/:key/collect"
            summary="Opens a collect from a pay link."
            request={`{ "amount_minor": 1000, "idempotency_key": "7c9e6679-7425-40de-944b-e07fc1f90ae7" }`}
            response={`{
  "message": "success",
  "data": { "collect_public_id": "col_0123456789abcdef", "amount_minor": 1000, "pay_url": "https://ottoafrica.com/pay/col_0123456789abcdef" }
}`}
            states={[{ code: "200", tone: "pending", detail: "Pay collect_public_id with the public card or direct-debit paths." }]}
          />
          <EndpointRef
            method="POST"
            path="/api/public/customer-qr/:ref/collect"
            summary="Opens a collect for the person on a public customer QR."
            request={`{ "amount_minor": 1000, "idempotency_key": "7c9e6679-7425-40de-944b-e07fc1f90ae7" }`}
            response={`{ "message": "success", "data": { "collect_public_id": "col_0123456789abcdef", "amount_minor": 1000 } }`}
            states={[{ code: "200", tone: "pending", detail: "Same amount and idempotency key return the same collect." }, { code: "404", tone: "error", detail: "The QR ref is unknown." }]}
          />

          <h2 id="pay">Pay and payout</h2>
          <p>
            New sends use <Link to="/docs/transfers">money flow</Link>.{" "}
            <code>POST /api/merchant/transfer</code> records a bill.{" "}
            <code>pay_mode</code> is <code>manual_recorded</code> (paid outside
            Scan; <code>manual_source</code> is required) or{" "}
            <code>pay_later</code> (due later). Any other mode returns 410{" "}
            <code>USE_MONEY_FLOW</code>. For MoMo and bank rails with a name
            check, use transfers.
          </p>
          <EndpointRef
            method="POST"
            path="/api/merchant/transfer"
            summary="Records a bill. manual_recorded finishes as completed. pay_later stays open_ap."
            request={payExample}
            response={`{
  "message": "success",
  "data": {
    "public_id": "pay_0123456789abcdef",
    "status": "completed",
    "pay_mode": "manual_recorded",
    "execution_source": "merchant_recorded",
    "amount_minor": 5000,
    "currency": "GHS",
    "scan_fee_minor": 0,
    "partner_fee_minor": 0,
    "total_fee_minor": 0,
    "total_debit_minor": 5000
  }
}`}
            states={[
              { code: "200 completed", tone: "ok", detail: "pay_mode manual_recorded. The bill is recorded as already paid." },
              { code: "200 open_ap", tone: "pending", detail: "pay_mode pay_later. The bill is still due." },
              { code: "410 USE_MONEY_FLOW", tone: "error", detail: "pay_mode is not manual_recorded or pay_later. Send money on /api/money-flow/v1." },
              { code: "409 IDEMPOTENCY_CONFLICT", tone: "error", detail: "The idempotency key was already used for a different bill." },
              { code: "400", tone: "error", detail: "amount_minor, recipient_name, or manual_source is missing." },
            ]}
          />
          <EndpointRef
            method="GET"
            path="/api/merchant/transfer/:id"
            summary="Reads pay status."
            response={`{
  "message": "success",
  "data": {
    "public_id": "pay_0123456789abcdef",
    "status": "completed",
    "pay_mode": "manual_recorded",
    "amount_minor": 5000,
    "amount_paid_minor": 5000,
    "balance_due_minor": 0,
    "currency": "GHS",
    "recipient_name": "Ama Mensah"
  }
}`}
            states={[
              { code: "200 completed", tone: "ok", detail: "A recorded bill that is paid." },
              { code: "200 open_ap", tone: "pending", detail: "A pay-later bill. balance_due_minor is what is still owed." },
              { code: "200 failed", tone: "failed", detail: "The bill record failed." },
              { code: "404", tone: "error", detail: "Transfer movement not found." },
            ]}
          />

          <h2 id="ratings">Ratings</h2>
          <p>
            A customer rates the business they paid. A store payment (
            <code>PAY_MERCHANT</code>) and an invoice paid to a business (
            <code>FULFIL_PAYMENT_REQUEST</code>) both use this call. Bill splits
            still read invoices through <code>COLLECT</code>, so one payment is
            not split twice. <code>source_kind</code> is <code>MONEY_FLOW</code>,{" "}
            <code>BUNDLE</code>, <code>COLLECT</code>, or <code>ORDER</code>.{" "}
            <code>rating</code> is 1 to 5.
          </p>
          <EndpointRef
            method="POST"
            path="/api/customer/business-ratings"
            summary="Rates the business on a payment the customer made."
            request={`{
  "source_kind": "MONEY_FLOW",
  "source_ref": "TX-40983011933621317",
  "rating": 5,
  "comment": "Fast at the till"
}`}
            response={`{
  "message": "success",
  "data": { "id": "12", "rating": 5, "business_name": "Ama Shop" }
}`}
            states={[
              { code: "200", tone: "ok", detail: "The rating is stored." },
              { code: "409", tone: "error", detail: "This payment was already rated." },
              { code: "422", tone: "error", detail: "rating is outside 1 to 5, or the payment is not the caller’s." },
            ]}
          />

          <h2 id="status">Status</h2>
          <p>
            HTTP 200 on create means Scan accepted the request. It does not
            mean the money movement is complete.
          </p>
          <p>
            Read the resource by ID. Also wait for the webhook. On money flow,
            HTTP 202 means the send is accepted and the recipient is not
            credited yet. Poll the transaction until it finishes.
          </p>

        </div>
      </DocsLayout>
    </>
  );
};

export default Payments;
