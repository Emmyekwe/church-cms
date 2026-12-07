import { z } from "zod";
import { DONATION_REFERENCE, settleDonation } from "@/lib/db/giving";
import { isValidWebhookSignature } from "@/lib/paystack";

const eventSchema = z.object({
  event: z.string(),
  data: z.object({
    reference: z.string().regex(DONATION_REFERENCE),
    metadata: z.unknown().optional(),
  }).loose(),
});

const metadataSchema = z.object({ site_id: z.string().regex(/^[A-Za-z0-9]{1,128}$/) });

/**
 * Paystack webhook. Set its URL to https://<your domain>/api/paystack/webhook in the Paystack dashboard.
 * The signature proves the call came from Paystack; the gift itself is then confirmed with the
 * Verify Transaction API before anything is recorded, so a replayed event changes nothing.
 */
export async function POST(request: Request) {
  const rawBody = await request.text();
  if (!isValidWebhookSignature(rawBody, request.headers.get("x-paystack-signature"))) {
    return new Response("Invalid signature", { status: 401 });
  }

  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }
  const event = eventSchema.safeParse(json);
  // Acknowledge events we don't handle so Paystack doesn't keep retrying them.
  if (!event.success || event.data.event !== "charge.success") return new Response("Ignored", { status: 200 });

  const metadata = metadataSchema.safeParse(event.data.data.metadata);
  if (!metadata.success) return new Response("Not a ChurchFlow gift", { status: 200 });

  try {
    const donation = await settleDonation(metadata.data.site_id, event.data.data.reference);
    return new Response(donation ? "OK" : "Unknown reference", { status: 200 });
  } catch (error) {
    console.error("Paystack webhook failed:", error instanceof Error ? error.message : error);
    // A 5xx makes Paystack retry later.
    return new Response("Error", { status: 500 });
  }
}
