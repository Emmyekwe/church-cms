import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CircleCheck, CircleX, Clock } from "lucide-react";
import { SITE_FONT_CLASSES } from "@/components/blocks/site-fonts";
import { collections } from "@/lib/db/collections";
import { DONATION_REFERENCE, settleDonation } from "@/lib/db/giving";
import { getPublishedSite } from "@/lib/public-site";
import { themeStyle } from "@/lib/site/theme";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

/** Confirms the gift with Paystack (in case the webhook hasn't arrived yet) and shows the outcome. */
async function GiftOutcome({ slug, reference }: { slug: string; reference: string | null }) {
  const site = await getPublishedSite(slug);
  if (!site) notFound();

  let donation = null;
  if (reference && DONATION_REFERENCE.test(reference)) {
    const index = (await collections.siteSlugs().doc(slug).get()).data();
    if (index) {
      donation = await settleDonation(index.siteId, reference).catch((error: unknown) => {
        console.error("Confirming a gift failed:", error instanceof Error ? error.message : error);
        return null;
      });
    }
  }

  const status = donation?.status ?? "unknown";
  const [Icon, title, text] =
    status === "success"
      ? [CircleCheck, "Thank you for your gift", `Your ${donation ? naira.format(donation.amountKobo / 100) : ""} gift to ${donation?.fundLabel ?? "the church"} was received. Paystack has emailed your receipt.`]
      : status === "pending"
        ? [Clock, "Your gift is being processed", "This can take a few minutes for bank transfers. You'll get an email receipt from Paystack once it goes through."]
        : status === "failed" || status === "abandoned"
          ? [CircleX, "Your gift didn't go through", "No money was taken. You can try again from the church's website."]
          : [Clock, "We couldn't find this gift", "If money left your account, you'll still get a receipt from Paystack. Contact the church if you need help."];

  return (
    <div className={`site-root ${SITE_FONT_CLASSES} flex min-h-screen items-center justify-center bg-(--site-bg) px-5 py-16 text-(--site-text)`} style={themeStyle(site.design.theme)}>
      <div className="w-full max-w-md rounded-(--site-radius) bg-(--site-surface) p-8 text-center shadow-[0_10px_30px_rgb(0,0,0,0.08)]">
        <Icon size={40} strokeWidth={1.6} className={`mx-auto ${status === "success" ? "text-(--site-primary)" : "text-(--site-text)/50"}`} aria-hidden="true" />
        <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-(--site-accent)">{site.name}</p>
        <h1 className="site-heading mt-2 text-3xl leading-tight">{title}</h1>
        <p className="mt-3 text-[15px] leading-7 text-(--site-text)/70">{text}</p>
        {donation && <p className="mt-4 font-mono text-[11px] text-(--site-text)/45">Reference: {donation.reference}</p>}
        <Link href={`/site/${encodeURIComponent(slug)}`} className="mt-7 inline-flex h-11 items-center rounded-(--site-radius) bg-(--site-primary) px-5 text-[13px] font-semibold text-(--site-on-primary)">
          Back to {site.name}
        </Link>
      </div>
    </div>
  );
}

export default function GiveThanksPage({ params, searchParams }: PageProps<"/site/[churchSlug]/give/thanks">) {
  const outcome = Promise.all([params, searchParams]).then(([{ churchSlug }, query]) => {
    // Paystack appends ?trxref=…&reference=… to the callback URL.
    const value = query.reference ?? query.trxref;
    const reference = typeof value === "string" ? value : null;
    return <GiftOutcome slug={churchSlug} reference={reference} />;
  });
  return (
    <main className="min-h-screen">
      <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#faf7f2] text-sm text-[#766b5d]">Confirming your gift…</div>}>
        {outcome}
      </Suspense>
    </main>
  );
}
