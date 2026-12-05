import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import SEO from "../components/SEO";
import GetScanCta from "../components/GetScanCta";
import PayShell from "../components/pay/PayShell";
import PaymentResult from "../components/pay/PaymentResult";
import CollectCheckout from "../components/pay/CollectCheckout";
import AmountEntry from "../components/pay/AmountEntry";
import SplitAvatar from "../components/pay/SplitAvatar";
import {
  formatGhsMinor,
  newIdempotencyKey,
  resolvePersonPayRef,
  startPersonCollect,
} from "../utils/collectDirectDebitApi";

function formatWhen(iso) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * A person's Scan QR opened by someone without the app:
 * ottoafrica.com/u/{ref}. The payer types an amount (and an optional note),
 * then pays by mobile money or debit card; the money lands in that person's
 * Scan wallet. People with Scan scan the code in the app instead.
 */
const PersonPayPage = () => {
  const { ref = "" } = useParams();
  const [person, setPerson] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [collect, setCollect] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [startError, setStartError] = useState("");
  const [busy, setBusy] = useState(false);
  const [paid, setPaid] = useState(null);
  const keyRef = useRef(newIdempotencyKey());

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setPerson(await resolvePersonPayRef(ref));
    } catch (err) {
      setLoadError(
        err.status === 404 || err.status === 422
          ? "This QR code isn't available. Ask the person for their new one."
          : "We couldn't load this QR code. Check your connection and try again.",
      );
    }
  }, [ref]);

  useEffect(() => {
    load();
  }, [load]);

  const start = async (amountMinor, note) => {
    setSubmitting(true);
    setStartError("");
    try {
      const created = await startPersonCollect(ref, amountMinor, note, keyRef.current);
      setCollect({ id: created.collect_public_id, amountMinor, note });
    } catch (err) {
      keyRef.current = newIdempotencyKey();
      setStartError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const seo = (
    <SEO
      title="Pay with Scan – Scan Africa"
      description="Pay with mobile money or a debit card. No Scan account needed."
      keywords="pay, Scan, QR, mobile money, card, Ghana"
      url={`https://ottoafrica.com/u/${ref}`}
      noindex
    />
  );

  if (loadError) {
    return (
      <PayShell>
        {seo}
        <PaymentResult tone="failed" headline="QR code not available" detail={loadError}>
          <button type="button" className="pay-btn secondary" onClick={load}>
            Try again
          </button>
        </PaymentResult>
      </PayShell>
    );
  }

  if (!person) {
    return (
      <PayShell>
        {seo}
        <div className="pay-loading" role="status" aria-label="Loading">
          <span className="pay-spinner" />
        </div>
      </PayShell>
    );
  }

  const name = person.name;
  const amount = collect ? formatGhsMinor(collect.amountMinor) : null;

  if (paid) {
    return (
      <PayShell>
        {seo}
        <PaymentResult
          tone="success"
          headline="Payment sent"
          detail={
            <>
              You paid <strong>{name}</strong> {amount}. We've let them know.
            </>
          }
          rows={[
            ["Amount", amount],
            ["To", name],
            ["For", collect.note],
            ["Paid with", paid.label],
            ["Date", formatWhen(paid.at)],
          ].filter(([, v]) => v)}
        />
        <GetScanCta />
      </PayShell>
    );
  }

  if (!person.can_pay) {
    return (
      <PayShell>
        {seo}
        <PaymentResult
          tone="pending"
          headline={`${name} can't get paid here yet`}
          detail={`${name}'s Scan account isn't ready to receive money. Pay them another way for now.`}
        />
        <GetScanCta />
      </PayShell>
    );
  }

  return (
    <PayShell>
      {seo}
      {!busy && (
        <section className="pay-request" aria-label="Who you're paying">
          <SplitAvatar avatar={person.avatar} />
          <p className="pay-request-asker">
            Pay <strong>{name}</strong>
          </p>
          {amount && <p className="pay-request-amount">{amount}</p>}
          {collect?.note && <p className="pay-request-note">“{collect.note}”</p>}
        </section>
      )}
      {!collect ? (
        <>
          <AmountEntry
            withNote
            maxMinor={person.max_amount_minor}
            submitting={submitting}
            error={startError}
            onSubmit={start}
          />
          <p className="pay-hint pay-fineprint">
            Have Scan? Scan this code in the Scan app instead.
          </p>
        </>
      ) : (
        <CollectCheckout
          collectId={collect.id}
          payeeName={name}
          amountDisplay={amount}
          methods={person.methods}
          extraRows={collect.note ? [["For", collect.note]] : []}
          fineprint={`No Scan account needed. The money goes to ${name}'s Scan wallet.`}
          onPaid={(how) => setPaid({ ...how, at: new Date().toISOString() })}
          onBusyChange={setBusy}
        />
      )}
    </PayShell>
  );
};

export default PersonPayPage;
