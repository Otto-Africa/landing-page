/**
 * API base URL without trailing /api (public collect routes live at /api/public/...).
 */
import { getApiBaseUrl } from "../config/env";

/**
 * Get Api Root.
 * UI helpers stay in lib/ and hooks/ so pages remain declarative and API shapes stay centralized in lib/api.ts.
 */
export function getApiRoot() {
  return getApiBaseUrl().replace(/\/api\/?$/, "");
}

/**
 * New Idempotency Key.
 * UI helpers stay in lib/ and hooks/ so pages remain declarative and API shapes stay centralized in lib/api.ts.
 */
export function newIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `web_ddr_${crypto.randomUUID()}`;
  }
  return `web_ddr_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

const GH_NETWORKS = [
  { code: "MTN", label: "MTN" },
  { code: "AT", label: "AirtelTigo" },
  { code: "VOD", label: "Telecel" },
];

/**
 * Detect Ghana Network.
 * UI helpers stay in lib/ and hooks/ so pages remain declarative and API shapes stay centralized in lib/api.ts.
 */
export function detectGhanaNetwork(phone) {
  let digits = String(phone || "").replace(/\D/g, "");
  if (digits.startsWith("233")) digits = `0${digits.slice(3)}`;
  if (digits.length === 9 && !digits.startsWith("0")) digits = `0${digits}`;
  const prefix = digits.slice(0, 3);
  const mtn = new Set(["024", "054", "055", "059", "053", "025"]);
  const vod = new Set(["020", "050"]);
  const at = new Set(["026", "027", "056", "057"]);
  if (mtn.has(prefix)) return "MTN";
  if (vod.has(prefix)) return "VOD";
  if (at.has(prefix)) return "AT";
  return "";
}

/**
 * Mask Phone.
 * UI helpers stay in lib/ and hooks/ so pages remain declarative and API shapes stay centralized in lib/api.ts.
 */
export function maskPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length < 4) return phone;
  return `••• ••• ${digits.slice(-4)}`;
}

export { GH_NETWORKS };

/**
 * Fetch Collect Summary.
 * UI helpers stay in lib/ and hooks/ so pages remain declarative and API shapes stay centralized in lib/api.ts.
 */
export async function fetchCollectSummary(collectId) {
  const res = await fetch(
    `${getApiRoot()}/api/public/collect/${encodeURIComponent(collectId)}/summary`,
  );
  if (!res.ok) throw new Error("Collect payment not found");
  const json = await res.json();
  return json.data ?? json;
}

/**
 * Initiate Direct Debit.
 * UI helpers stay in lib/ and hooks/ so pages remain declarative and API shapes stay centralized in lib/api.ts.
 */
export async function initiateDirectDebit(
  collectId,
  phone,
  network,
  idempotencyKey,
) {
  const res = await fetch(
    `${getApiRoot()}/api/public/collect/${encodeURIComponent(collectId)}/direct-debit/initiate`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({ phone, network }),
    },
  );
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || "Could not start payment");
  }
  return json.data ?? json;
}

/**
 * Fetch Direct Debit Status.
 * UI helpers stay in lib/ and hooks/ so pages remain declarative and API shapes stay centralized in lib/api.ts.
 */
export async function fetchDirectDebitStatus(collectId, debitRequestId) {
  const url = `${getApiRoot()}/api/public/collect/${encodeURIComponent(collectId)}/direct-debit/status?debitRequestId=${encodeURIComponent(debitRequestId)}`;
  const res = await fetch(url);
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || "Could not check payment status");
  }
  return json.data ?? json;
}

/**
 * Cancel Direct Debit.
 * UI helpers stay in lib/ and hooks/ so pages remain declarative and API shapes stay centralized in lib/api.ts.
 */
export async function cancelDirectDebit(collectId, debitRequestId) {
  await fetch(
    `${getApiRoot()}/api/public/collect/${encodeURIComponent(collectId)}/direct-debit/cancel`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ debitRequestId }),
    },
  );
}

/**
 * Start paying a customer's collect by debit card. Returns
 * { debitRequestId, status, checkoutUrl }: the card form is the bank
 * partner's hosted page at checkoutUrl.
 */
export async function initiateCardPayment(collectId, idempotencyKey) {
  const res = await fetch(
    `${getApiRoot()}/api/public/collect/${encodeURIComponent(collectId)}/card/initiate`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: "{}",
    },
  );
  let json = {};
  try {
    json = await res.json();
  } catch (_) {}
  if (!res.ok) {
    throw new Error(json.message || "Card payments are unavailable right now. Try mobile money.");
  }
  return json.data ?? json;
}

async function readJson(res) {
  try {
    return await res.json();
  } catch (_) {
    return {};
  }
}

function apiError(res, json, fallback) {
  const err = new Error(json.message || fallback);
  err.status = res.status;
  err.code = json.code || json.error?.code;
  return err;
}

/**
 * Who a shop QR pays (`/pay/{key}` with no collect id): name, logo, and an
 * amount when the code has one. A key that is itself a collect id comes back
 * as { kind: "collect", collect_public_id }.
 */
export async function resolveMerchantPayKey(key) {
  const res = await fetch(
    `${getApiRoot()}/api/public/pay/resolve/${encodeURIComponent(key)}`,
  );
  const json = await readJson(res);
  if (!res.ok) throw apiError(res, json, "We couldn't find this shop.");
  return json.data ?? json;
}

/** Opens a collect for [amountMinor] at the shop. Returns { collect_public_id }. */
export async function startMerchantCollect(key, amountMinor, idempotencyKey) {
  const res = await fetch(
    `${getApiRoot()}/api/public/pay/${encodeURIComponent(key)}/collect`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({ amount_minor: amountMinor }),
    },
  );
  const json = await readJson(res);
  if (!res.ok) throw apiError(res, json, "We couldn't start this payment.");
  return json.data ?? json;
}

/** Who a person's QR (`/u/{ref}`) pays: short name and avatar. */
export async function resolvePersonPayRef(ref) {
  const res = await fetch(
    `${getApiRoot()}/api/public/customer-qr/${encodeURIComponent(ref)}`,
  );
  const json = await readJson(res);
  if (!res.ok) throw apiError(res, json, "This QR code isn't available.");
  return json.data ?? json;
}

/** Opens a collect paid into that person's Scan wallet. */
export async function startPersonCollect(ref, amountMinor, note, idempotencyKey) {
  const res = await fetch(
    `${getApiRoot()}/api/public/customer-qr/${encodeURIComponent(ref)}/collect`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({
        amount_minor: amountMinor,
        ...(note ? { note } : {}),
      }),
    },
  );
  const json = await readJson(res);
  if (!res.ok) throw apiError(res, json, "We couldn't start this payment.");
  return json.data ?? json;
}

/** "GHS 1,250.00" from pesewas. */
export function formatGhsMinor(minor) {
  if (minor == null || Number.isNaN(Number(minor))) return null;
  return `GHS ${(Number(minor) / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Pesewas from what the payer typed ("12", "12.5", "1,200.00"); null if invalid. */
export function parseGhsToMinor(text) {
  const clean = String(text || "").replace(/[,\s]/g, "");
  if (!/^\d{1,7}(\.\d{0,2})?$/.test(clean)) return null;
  const minor = Math.round(Number(clean) * 100);
  return minor > 0 ? minor : null;
}
