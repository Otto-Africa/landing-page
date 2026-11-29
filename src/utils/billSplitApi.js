/**
 * Public bill split endpoints for the web pay page (/split/{token}).
 * No sign-in: each friend's link carries a token for their share only.
 */
import { getApiRoot } from "./collectDirectDebitApi";

async function readJson(res, fallback) {
  let json = {};
  try {
    json = await res.json();
  } catch (_) {}
  if (!res.ok) {
    const error = new Error(json.message || fallback);
    error.code = json.code;
    error.status = res.status;
    throw error;
  }
  return json.data ?? json;
}

/** One friend's share, by the token in their link. */
export async function fetchShare(token) {
  const res = await fetch(
    `${getApiRoot()}/api/public/bill-split-shares/${encodeURIComponent(token)}`,
  );
  return readJson(res, "We couldn't load this request.");
}

/** Gets the collect to charge for this share: { collect_public_id, amount_minor, … }. */
export async function startSharePayment(token) {
  const res = await fetch(
    `${getApiRoot()}/api/public/bill-split-shares/${encodeURIComponent(token)}/pay`,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" },
  );
  return readJson(res, "We couldn't start this payment. Try again.");
}

/** "GHS 1,250.00" from pesewas. */
export function formatGhs(minor) {
  return `GHS ${(Number(minor || 0) / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
