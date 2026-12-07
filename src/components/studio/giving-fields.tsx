"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { CircleAlert, CircleCheck, Plus, Trash2 } from "lucide-react";
import { FieldLabel, Segmented, TextField } from "@/components/studio/fields";
import { useStudioGiving } from "@/components/studio/studio-giving-context";
import { MAX_GIVING_FUNDS, MAX_SUGGESTED_AMOUNTS, pageBlockSchema, SHORT_TEXT, type BlockOf } from "@/lib/site/schema";
import { useEditorStore } from "@/store/useEditorStore";

type GivingBlock = BlockOf<"GivingSection">;
type GivingProps = GivingBlock["props"];

const MODE_OPTIONS = [
  { value: "paystack", label: "Giving form" },
  { value: "link", label: "External link" },
] as const satisfies readonly { value: GivingProps["mode"]; label: string }[];

const inputClass = "h-8 min-w-0 rounded-md border border-[#e2d7c5] bg-white px-2 text-[12px] text-[#392719] outline-none focus:border-[#8b5a2b]";

function useUpdateProps(block: GivingBlock) {
  const updateBlock = useEditorStore((state) => state.updateBlock);
  // Re-validate so the store only ever holds blocks that match the schema.
  return (patch: Partial<GivingProps>, key: string) => {
    const parsed = pageBlockSchema.safeParse({ ...block, props: { ...block.props, ...patch } });
    if (parsed.success) updateBlock(parsed.data, key);
    return parsed.success;
  };
}

function PayoutStatus() {
  const { online } = useStudioGiving();
  return online ? (
    <p className="flex gap-2 rounded-md bg-[#eef4ea] px-2.5 py-2 text-[11px] leading-4 text-[#3f5f33]">
      <CircleCheck size={14} className="mt-px shrink-0" aria-hidden="true" /> Gifts are paid to your church&apos;s payout account through Paystack.
    </p>
  ) : (
    <p className="flex gap-2 rounded-md bg-[#fbf1e6] px-2.5 py-2 text-[11px] leading-4 text-[#80501f]">
      <CircleAlert size={14} className="mt-px shrink-0" aria-hidden="true" />
      <span>Visitors won&apos;t see this form until payouts are set up. <Link href="/dashboard/settings#payouts" className="font-semibold underline">Set up payouts</Link></span>
    </p>
  );
}

function FundsField({ block }: { block: GivingBlock }) {
  const update = useUpdateProps(block);
  const funds = block.props.funds;
  return (
    <fieldset>
      <legend className="text-[12px] font-medium text-[#514638]">Funds</legend>
      <p className="mt-0.5 text-[11px] leading-4 text-[#9a8c79]">What people can give to, such as tithe, offering or a building fund.</p>
      <ul className="mt-1.5 space-y-1.5">
        {funds.map((fund, index) => (
          <li key={fund.id} className="flex gap-1.5">
            <input
              aria-label={`Fund ${index + 1} name`}
              value={fund.label}
              maxLength={40}
              className={`${inputClass} flex-1`}
              onChange={(event) => update({ funds: funds.map((item) => (item.id === fund.id ? { ...item, label: event.target.value } : item)) }, `fund.${fund.id}`)}
            />
            <button type="button" disabled={funds.length <= 1} onClick={() => update({ funds: funds.filter((item) => item.id !== fund.id) }, "fund.remove")} aria-label={`Remove ${fund.label || `fund ${index + 1}`}`} className="flex size-8 shrink-0 items-center justify-center rounded-md text-[#9a8c79] hover:bg-[#fbf1ec] hover:text-[#8f3a26] disabled:opacity-30">
              <Trash2 size={13} />
            </button>
          </li>
        ))}
      </ul>
      {funds.some((fund) => !fund.label.trim()) && <p className="mt-1 text-[11px] text-[#8f3a26]">Every fund needs a name.</p>}
      {funds.length < MAX_GIVING_FUNDS && (
        <button type="button" onClick={() => update({ funds: [...funds, { id: `fund-${crypto.randomUUID().slice(0, 8)}`, label: "New fund" }] }, "fund.add")} className="mt-2 flex items-center gap-1 text-[12px] font-semibold text-[#8b5a2b] hover:text-[#4a2e1b]">
          <Plus size={13} aria-hidden="true" /> Add fund
        </button>
      )}
    </fieldset>
  );
}

function parseAmounts(value: string) {
  return value.split(/[\s,]+/).filter(Boolean).map((part) => Number(part.replace(/[^\d]/g, ""))).filter((amount) => amount > 0);
}

function AmountFields({ block }: { block: GivingBlock }) {
  const update = useUpdateProps(block);
  const id = useId();
  // Local text so typing "1000," isn't reformatted mid-entry; the store gets every valid list.
  const [amountsText, setAmountsText] = useState(block.props.amounts.join(", "));
  const [minText, setMinText] = useState(String(block.props.minAmount));
  // When the store changes from elsewhere (undo, redo), show its values instead of the local text.
  const [seen, setSeen] = useState({ amounts: block.props.amounts, minAmount: block.props.minAmount });
  if (seen.amounts !== block.props.amounts || seen.minAmount !== block.props.minAmount) {
    setSeen({ amounts: block.props.amounts, minAmount: block.props.minAmount });
    if (parseAmounts(amountsText).join() !== block.props.amounts.join()) setAmountsText(block.props.amounts.join(", "));
    if (Number(minText) !== block.props.minAmount) setMinText(String(block.props.minAmount));
  }
  const amountsValid = parseAmounts(amountsText).every((amount) => amount >= 100) && parseAmounts(amountsText).length <= MAX_SUGGESTED_AMOUNTS;

  return (
    <div className="space-y-3">
      <div>
        <FieldLabel htmlFor={`${id}-amounts`}>Suggested amounts (₦)</FieldLabel>
        <input id={`${id}-amounts`} value={amountsText} placeholder="1000, 5000, 10000" className={`${inputClass} mt-1.5 h-9 w-full text-[13px]`}
          onChange={(event) => { setAmountsText(event.target.value); update({ amounts: parseAmounts(event.target.value) }, "amounts"); }} />
        <p className={`mt-1 text-[11px] leading-4 ${amountsValid ? "text-[#9a8c79]" : "text-[#8f3a26]"}`}>
          {amountsValid ? `Up to ${MAX_SUGGESTED_AMOUNTS}, separated by commas. Givers can also type their own amount.` : `Use up to ${MAX_SUGGESTED_AMOUNTS} amounts of at least ₦100.`}
        </p>
      </div>
      <div>
        <FieldLabel htmlFor={`${id}-min`}>Smallest gift (₦)</FieldLabel>
        <input id={`${id}-min`} inputMode="numeric" value={minText} className={`${inputClass} mt-1.5 h-9 w-full text-[13px]`}
          onChange={(event) => { const text = event.target.value.replace(/[^\d]/g, ""); setMinText(text); update({ minAmount: Number(text) }, "minAmount"); }} />
        {Number(minText) < 100 && <p className="mt-1 text-[11px] text-[#8f3a26]">The minimum is ₦100.</p>}
      </div>
    </div>
  );
}

/** Giving section settings: Paystack form (funds, amounts) or a link to an outside giving page. */
export function GivingFields({ block }: { block: GivingBlock }) {
  const update = useUpdateProps(block);
  const { mode, ctaLabel, givingUrl } = block.props;
  return (
    <div className="space-y-4">
      <Segmented label="Online giving" value={mode} options={MODE_OPTIONS} onChange={(value) => update({ mode: value }, "mode")} layoutId={`studio-giving-mode-${block.id}`} />
      <TextField label="Button label" value={ctaLabel} maxLength={SHORT_TEXT} placeholder="Give online" onChange={(value) => update({ ctaLabel: value }, "ctaLabel")} />
      {mode === "paystack" ? (
        <>
          <PayoutStatus />
          <FundsField block={block} />
          <AmountFields key={block.id} block={block} />
        </>
      ) : (
        <TextField label="Giving link" value={givingUrl} maxLength={SHORT_TEXT} placeholder="https://" hint="Your online giving page, e.g. https://… The button only shows when this is set." onChange={(value) => update({ givingUrl: value }, "givingUrl")} />
      )}
    </div>
  );
}
