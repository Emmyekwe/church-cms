"use client";

import { useId, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { startGiftAction } from "@/actions/giving";
import type { BlockOf } from "@/lib/site/schema";

type GivingProps = BlockOf<"GivingSection">["props"];

const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

const chip = "rounded-(--site-radius) border px-3.5 py-2 text-[13px] font-medium transition-colors";
const chipOn = "border-(--site-primary) bg-(--site-primary) text-(--site-on-primary)";
const chipOff = "border-(--site-text)/15 bg-(--site-bg) hover:border-(--site-primary)/60";
const input = "h-11 w-full rounded-(--site-radius) border border-(--site-text)/15 bg-(--site-bg) px-3 text-[14px] outline-none focus:border-(--site-primary) focus:ring-2 focus:ring-(--site-primary)/20";
const label = "text-[12px] font-semibold uppercase tracking-[0.12em] text-(--site-text)/60";

/**
 * Giving form for the public site: choose a fund and an amount, then pay on Paystack's checkout page.
 * In `preview` (the studio, or before payouts are set up) it renders the same layout but can't submit,
 * and `buttonLabel` may be editable text, so the button is not a real <button> there.
 */
export function GivingForm({ props, siteSlug, buttonLabel, preview }: {
  props: Pick<GivingProps, "funds" | "amounts" | "minAmount">;
  siteSlug: string;
  buttonLabel: ReactNode;
  preview: boolean;
}) {
  const { funds, amounts, minAmount } = props;
  const id = useId();
  const [fundId, setFundId] = useState(funds[0]?.id ?? "");
  const [amount, setAmount] = useState<number | null>(amounts[1] ?? amounts[0] ?? null);
  const [other, setOther] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const chosen = other ? Number(other.replace(/[^\d]/g, "")) : amount;
  const activeFund = funds.some((fund) => fund.id === fundId) ? fundId : funds[0]?.id ?? "";

  // onSubmit rather than a form action: React resets a form after an action, which would clear the email after an error.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (preview) return;
    const formData = new FormData(event.currentTarget);
    setError(null);
    if (!chosen || chosen < minAmount) {
      setError(`Enter an amount of at least ${naira.format(minAmount)}.`);
      return;
    }
    startTransition(async () => {
      const result = await startGiftAction({
        slug: siteSlug,
        fundId: activeFund,
        amount: chosen,
        email: String(formData.get("email") ?? ""),
        name: String(formData.get("name") ?? ""),
      });
      if (result.ok) window.location.assign(result.checkoutUrl);
      else setError(result.error);
    });
  }

  return (
    <form onSubmit={submit} className="w-full max-w-[440px] shrink-0 space-y-5 rounded-(--site-radius) bg-(--site-surface) p-5 text-left text-(--site-text) shadow-[0_10px_30px_rgb(0,0,0,0.12)] @2xl:p-6">
      <fieldset>
        <legend className={label}>Give to</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {funds.map((fund) => (
            <label key={fund.id} className={`${chip} ${activeFund === fund.id ? chipOn : chipOff} has-focus-visible:ring-2 has-focus-visible:ring-(--site-primary)/40`}>
              <input type="radio" name="fund" value={fund.id} checked={activeFund === fund.id} onChange={() => setFundId(fund.id)} className="sr-only" />
              {fund.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={label}>Amount</legend>
        {amounts.length > 0 && (
          <div className="mt-2 grid grid-cols-3 gap-2">
            {amounts.map((value) => (
              <button key={value} type="button" aria-pressed={!other && amount === value} onClick={() => { setAmount(value); setOther(""); }} className={`${chip} px-2 tabular-nums ${!other && amount === value ? chipOn : chipOff}`}>
                {naira.format(value)}
              </button>
            ))}
          </div>
        )}
        <div className="relative mt-2">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[14px] text-(--site-text)/50" aria-hidden="true">₦</span>
          <input
            aria-label="Other amount in naira"
            inputMode="numeric"
            placeholder={amounts.length ? "Other amount" : `Amount (min. ${naira.format(minAmount)})`}
            value={other}
            onChange={(event) => setOther(event.target.value.replace(/[^\d]/g, "").slice(0, 8))}
            className={`${input} pl-7 tabular-nums`}
          />
        </div>
      </fieldset>

      <div className="grid gap-3 @md:grid-cols-2">
        <div>
          <label htmlFor={`${id}-email`} className="sr-only">Email for your receipt</label>
          <input id={`${id}-email`} name="email" type="email" required={!preview} autoComplete="email" placeholder="Email for receipt" maxLength={200} className={input} />
        </div>
        <div>
          <label htmlFor={`${id}-name`} className="sr-only">Your name (optional)</label>
          <input id={`${id}-name`} name="name" autoComplete="name" placeholder="Name (optional)" maxLength={80} className={input} />
        </div>
      </div>

      {error && <p role="alert" className="rounded-(--site-radius) bg-[#fbeae5] px-3 py-2 text-[13px] text-[#8f3a26]">{error}</p>}

      {preview ? (
        <div className="flex h-12 w-full items-center justify-center rounded-(--site-radius) bg-(--site-primary) px-6 text-[14px] font-semibold text-(--site-on-primary)">
          {buttonLabel}
        </div>
      ) : (
        <button type="submit" disabled={pending} className="flex h-12 w-full items-center justify-center rounded-(--site-radius) bg-(--site-primary) px-6 text-[14px] font-semibold text-(--site-on-primary) transition-opacity hover:opacity-90 disabled:opacity-60">
          {pending ? "Opening secure checkout…" : buttonLabel}
          {!pending && chosen ? <span className="ml-1.5 tabular-nums opacity-80">· {naira.format(chosen)}</span> : null}
        </button>
      )}
      <p className="text-center text-[11px] text-(--site-text)/55">Secure payment by Paystack · card, bank transfer or USSD</p>
    </form>
  );
}
