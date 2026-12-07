import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cacheLife } from "next/cache";
import { z } from "zod";

/*
 * Minimal Paystack client. Every call uses the platform's secret key; each church receives
 * its gifts through a Paystack subaccount, so churches never handle API keys.
 * Docs: https://paystack.com/docs/api/
 */

const API = "https://api.paystack.co";

export class PaystackError extends Error {}

export function isPaystackConfigured() {
  return Boolean(process.env.PAYSTACK_SECRET_KEY);
}

function secretKey() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new PaystackError("PAYSTACK_SECRET_KEY is not set.");
  return key;
}

const envelope = z.object({ status: z.boolean(), message: z.string(), data: z.unknown().optional() });

async function call<T extends z.ZodType>(path: string, schema: T, init?: { method: "POST" | "PUT"; body: unknown }): Promise<z.infer<T>> {
  const response = await fetch(`${API}${path}`, {
    method: init?.method ?? "GET",
    headers: { Authorization: `Bearer ${secretKey()}`, "Content-Type": "application/json" },
    body: init ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const json: unknown = await response.json().catch(() => null);
  const parsed = envelope.safeParse(json);
  if (!parsed.success) throw new PaystackError(`Paystack returned an unexpected response (HTTP ${response.status}).`);
  if (!response.ok || !parsed.data.status) throw new PaystackError(parsed.data.message || `Paystack request failed (HTTP ${response.status}).`);
  const data = schema.safeParse(parsed.data.data);
  if (!data.success) throw new PaystackError("Paystack returned data in an unexpected shape.");
  return data.data;
}

const bankSchema = z.object({ id: z.number(), name: z.string(), code: z.string(), active: z.boolean() });
export type PaystackBank = { name: string; code: string };

/** Nigerian banks that can receive payouts. Cached for a day; the list rarely changes. */
export async function listBanks(): Promise<PaystackBank[]> {
  "use cache";
  cacheLife("days");
  const banks = await call("/bank?country=nigeria&currency=NGN&perPage=100", z.array(bankSchema));
  const seen = new Set<string>();
  return banks
    .filter((bank) => bank.active && !seen.has(bank.code) && seen.add(bank.code))
    .map(({ name, code }) => ({ name, code }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** The account holder's name for a bank account, as Paystack resolves it. */
export async function resolveAccount(accountNumber: string, bankCode: string) {
  const query = new URLSearchParams({ account_number: accountNumber, bank_code: bankCode });
  const data = await call(`/bank/resolve?${query}`, z.object({ account_number: z.string(), account_name: z.string() }));
  return data.account_name;
}

const subaccountSchema = z.object({ subaccount_code: z.string() });

interface SubaccountInput {
  businessName: string;
  bankCode: string;
  accountNumber: string;
}

function subaccountBody({ businessName, bankCode, accountNumber }: SubaccountInput) {
  const percentage = Number(process.env.PAYSTACK_PLATFORM_PERCENTAGE ?? "0");
  return {
    business_name: businessName.slice(0, 100),
    settlement_bank: bankCode,
    account_number: accountNumber,
    // The platform's share of each gift. 0 means the church receives everything (less Paystack's fee).
    percentage_charge: Number.isFinite(percentage) && percentage >= 0 && percentage < 100 ? percentage : 0,
  };
}

export async function createSubaccount(input: SubaccountInput) {
  return (await call("/subaccount", subaccountSchema, { method: "POST", body: subaccountBody(input) })).subaccount_code;
}

export async function updateSubaccount(code: string, input: SubaccountInput) {
  return (await call(`/subaccount/${encodeURIComponent(code)}`, subaccountSchema, { method: "PUT", body: subaccountBody(input) })).subaccount_code;
}

/** Starts a payment and returns the Paystack checkout URL to send the donor to. */
export async function initializeTransaction(input: {
  email: string;
  amountKobo: number;
  reference: string;
  callbackUrl: string;
  subaccount: string;
  metadata: Record<string, unknown>;
}) {
  const data = await call("/transaction/initialize", z.object({ authorization_url: z.url() }), {
    method: "POST",
    body: {
      email: input.email,
      amount: input.amountKobo,
      currency: "NGN",
      reference: input.reference,
      callback_url: input.callbackUrl,
      subaccount: input.subaccount,
      // The church's subaccount pays Paystack's fee, not the platform.
      bearer: "subaccount",
      metadata: input.metadata,
    },
  });
  return data.authorization_url;
}

const verifiedSchema = z.object({
  status: z.string(),
  reference: z.string(),
  amount: z.number(),
  currency: z.string(),
  channel: z.string().nullable().optional(),
  fees: z.number().nullable().optional(),
  paid_at: z.string().nullable().optional(),
});
export type VerifiedTransaction = z.infer<typeof verifiedSchema>;

/** Asks Paystack for a transaction's current state. The source of truth for whether a gift succeeded. */
export async function verifyTransaction(reference: string) {
  return call(`/transaction/verify/${encodeURIComponent(reference)}`, verifiedSchema);
}

/** Checks the x-paystack-signature header: HMAC-SHA512 of the raw request body with the secret key. */
export function isValidWebhookSignature(rawBody: string, signature: string | null) {
  if (!signature || !isPaystackConfigured()) return false;
  const expected = createHmac("sha512", secretKey()).update(rawBody).digest("hex");
  const given = Buffer.from(signature, "utf8");
  const wanted = Buffer.from(expected, "utf8");
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}
