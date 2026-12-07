"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { createPendingDonation, GivingUnavailableError, markDonationFailed } from "@/lib/db/giving";
import { initializeTransaction, isPaystackConfigured } from "@/lib/paystack";
import { MAX_GIFT_NAIRA } from "@/lib/site/schema";

const giftSchema = z.object({
  slug: z.string().min(1).max(80),
  fundId: z.string().regex(/^[a-z0-9-]{1,32}$/),
  amount: z.number({ error: "Enter an amount." }).int("Enter a whole naira amount.").min(1, "Enter an amount.").max(MAX_GIFT_NAIRA, `The largest gift online is ₦${MAX_GIFT_NAIRA.toLocaleString("en-NG")}.`),
  email: z.email("Enter a valid email address for your receipt.").max(200),
  name: z.string().trim().max(80).transform((value) => value || null),
});

export type GiftInput = z.input<typeof giftSchema>;
export type GiftResult = { ok: true; checkoutUrl: string } | { ok: false; error: string };

/** Public origin for Paystack's redirect back. APP_URL wins; otherwise the request's own host. */
async function siteOrigin() {
  const configured = process.env.APP_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;
  const list = await headers();
  const host = list.get("x-forwarded-host") ?? list.get("host");
  const protocol = list.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  return host ? `${protocol}://${host}` : null;
}

/**
 * Starts a gift from a church's public site: validates it against the published Giving section,
 * records it as pending, and returns the Paystack checkout URL. Anyone can call this; no sign-in.
 */
export async function startGiftAction(input: GiftInput): Promise<GiftResult> {
  const parsed = giftSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the gift details and try again." };
  if (!isPaystackConfigured()) return { ok: false, error: "Online giving isn't available right now." };

  const { slug, fundId, amount, email, name } = parsed.data;
  const origin = await siteOrigin();
  if (!origin) return { ok: false, error: "Online giving isn't available right now." };

  let pending: Awaited<ReturnType<typeof createPendingDonation>>;
  try {
    pending = await createPendingDonation(slug, { fundId, amountNaira: amount, email, name });
  } catch (error) {
    if (error instanceof GivingUnavailableError) return { ok: false, error: error.message };
    console.error("Recording a gift failed:", error instanceof Error ? error.message : error);
    return { ok: false, error: "Your gift couldn't be started. Try again in a moment." };
  }

  const { siteId, siteName, subaccount, donation } = pending;
  try {
    const checkoutUrl = await initializeTransaction({
      email,
      amountKobo: donation.amountKobo,
      reference: donation.reference,
      callbackUrl: `${origin}/site/${encodeURIComponent(slug)}/give/thanks`,
      subaccount,
      metadata: {
        site_id: siteId,
        fund_id: donation.fundId,
        custom_fields: [
          { display_name: "Church", variable_name: "church", value: siteName },
          { display_name: "Fund", variable_name: "fund", value: donation.fundLabel },
          ...(name ? [{ display_name: "Donor", variable_name: "donor", value: name }] : []),
        ],
      },
    });
    return { ok: true, checkoutUrl };
  } catch (error) {
    console.error("Starting a Paystack payment failed:", error instanceof Error ? error.message : error);
    await markDonationFailed(siteId, donation.reference).catch(() => undefined);
    return { ok: false, error: "Paystack couldn't start the payment. Try again in a moment." };
  }
}
