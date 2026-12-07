"use client";

import { Plus, Trash2 } from "lucide-react";
import { FieldLabel, Segmented, TextField } from "@/components/studio/fields";
import { GivingFields } from "@/components/studio/giving-fields";
import { LONG_TEXT, pageBlockSchema, SHORT_TEXT, type Alignment, type BlockOf, type BlockType, type PageBlock } from "@/lib/site/schema";
import { useEditorStore } from "@/store/useEditorStore";

type StringKeys<P> = { [K in keyof P]: P[K] extends string ? K : never }[keyof P];
type TextFieldDef<T extends BlockType> = { key: StringKeys<BlockOf<T>["props"]>; label: string; multiline?: boolean; hint?: string };

const LINK_HINT = "Use #visit, #sermons, #events, #ministries or #give to jump to a section, or a full https:// link.";

/** Plain text props per block type. Keys are checked against each block's props at compile time. */
const TEXT_FIELDS = {
  HeroBanner: [
    { key: "eyebrow", label: "Eyebrow" },
    { key: "headline", label: "Headline" },
    { key: "subheadline", label: "Introduction", multiline: true },
    { key: "primaryCtaLabel", label: "Main button label", hint: "Leave empty to hide the button." },
    { key: "primaryCtaHref", label: "Main button link", hint: LINK_HINT },
    { key: "secondaryCtaLabel", label: "Second button label", hint: "Leave empty to hide the button." },
    { key: "secondaryCtaHref", label: "Second button link" },
  ],
  ServiceTimes: [
    { key: "eyebrow", label: "Eyebrow" },
    { key: "heading", label: "Heading" },
    { key: "campusName", label: "Venue name" },
    { key: "address", label: "Address" },
  ],
  SermonShowcase: [
    { key: "eyebrow", label: "Eyebrow" },
    { key: "heading", label: "Heading" },
    { key: "subtitle", label: "Introduction", multiline: true },
  ],
  UpcomingEvents: [
    { key: "eyebrow", label: "Eyebrow" },
    { key: "heading", label: "Heading" },
    { key: "subtitle", label: "Introduction", multiline: true },
  ],
  MinistriesGrid: [
    { key: "eyebrow", label: "Eyebrow" },
    { key: "heading", label: "Heading" },
    { key: "subtitle", label: "Introduction", multiline: true },
  ],
  GivingSection: [
    { key: "eyebrow", label: "Eyebrow" },
    { key: "heading", label: "Heading" },
    { key: "description", label: "Description", multiline: true },
  ],
} satisfies { [T in BlockType]: TextFieldDef<T>[] };

function TextFields({ block }: { block: PageBlock }) {
  const updateBlock = useEditorStore((state) => state.updateBlock);
  const fields: { key: string; label: string; multiline?: boolean; hint?: string }[] = TEXT_FIELDS[block.type];
  const props: Record<string, unknown> = block.props;

  const change = (key: string, value: string) => {
    // Re-validate so the store only ever holds blocks that match the schema.
    const parsed = pageBlockSchema.safeParse({ ...block, props: { ...block.props, [key]: value } });
    if (parsed.success) updateBlock(parsed.data, key);
  };

  return fields.map((field) => {
    const value = props[field.key];
    return (
      <TextField
        key={field.key}
        label={field.label}
        value={typeof value === "string" ? value : ""}
        multiline={field.multiline}
        maxLength={field.multiline ? LONG_TEXT : SHORT_TEXT}
        hint={field.hint}
        onChange={(next) => change(field.key, next)}
      />
    );
  });
}

function ShowCountField({ block }: { block: BlockOf<"SermonShowcase"> | BlockOf<"UpcomingEvents"> }) {
  const updateBlock = useEditorStore((state) => state.updateBlock);
  const id = `show-count-${block.id}`;
  return (
    <div>
      <FieldLabel htmlFor={id}>Number to show</FieldLabel>
      <select
        id={id}
        value={block.props.showCount}
        onChange={(event) => updateBlock({ ...block, props: { ...block.props, showCount: Number(event.target.value) } }, "showCount")}
        className="mt-1.5 h-9 w-full rounded-lg border border-[#e8ded1] bg-white px-2 text-[13px] text-[#1f1610] outline-none focus:border-[#c97a2e]"
      >
        {[1, 2, 3, 4, 5, 6].map((count) => <option key={count} value={count}>{count}</option>)}
      </select>
      <p className="mt-1 text-[11px] leading-4 text-[#8f8174]">
        {block.type === "SermonShowcase" ? "Your latest sermons from the Sermons page appear here." : "Your next events from the Events page appear here."}
      </p>
    </div>
  );
}

function ScheduleFields({ block }: { block: BlockOf<"ServiceTimes"> }) {
  const updateBlock = useEditorStore((state) => state.updateBlock);
  const schedules = block.props.schedules;
  const save = (next: typeof schedules, key: string) => updateBlock({ ...block, props: { ...block.props, schedules: next } }, key);
  const input = "h-8 min-w-0 rounded-md border border-[#e8ded1] bg-white px-2 text-[12px] text-[#1f1610] outline-none focus:border-[#c97a2e]";

  return (
    <fieldset>
      <legend className="text-[12px] font-medium text-[#3f342b]">Gatherings</legend>
      <ul className="mt-1.5 space-y-2">
        {schedules.map((schedule, index) => (
          <li key={index} className="rounded-lg border border-[#efe7dc] bg-[#fbf8f4] p-2">
            <div className="flex gap-1.5">
              <input aria-label={`Gathering ${index + 1} day`} value={schedule.day} maxLength={40} placeholder="Sunday" className={`${input} w-0 flex-1`}
                onChange={(event) => save(schedules.map((item, i) => (i === index ? { ...item, day: event.target.value } : item)), `schedule.${index}.day`)} />
              <input aria-label={`Gathering ${index + 1} time`} value={schedule.time} maxLength={40} placeholder="10:00 AM" className={`${input} w-0 flex-1 tabular-nums`}
                onChange={(event) => save(schedules.map((item, i) => (i === index ? { ...item, time: event.target.value } : item)), `schedule.${index}.time`)} />
              <button type="button" onClick={() => save(schedules.filter((_, i) => i !== index), "schedule.remove")} aria-label={`Remove gathering ${index + 1}`} className="flex size-8 shrink-0 items-center justify-center rounded-md text-[#8f8174] hover:bg-white hover:text-[#8f3a26]">
                <Trash2 size={13} />
              </button>
            </div>
            <input aria-label={`Gathering ${index + 1} description`} value={schedule.label} maxLength={SHORT_TEXT} placeholder="Morning worship" className={`${input} mt-1.5 w-full`}
              onChange={(event) => save(schedules.map((item, i) => (i === index ? { ...item, label: event.target.value } : item)), `schedule.${index}.label`)} />
          </li>
        ))}
      </ul>
      {schedules.length < 12 && (
        <button type="button" onClick={() => save([...schedules, { day: "", time: "", label: "" }], "schedule.add")} className="mt-2 flex items-center gap-1 text-[12px] font-semibold text-[#a1561a] hover:text-[#1b120c]">
          <Plus size={13} aria-hidden="true" /> Add gathering
        </button>
      )}
    </fieldset>
  );
}

function MinistryItemsField({ block }: { block: BlockOf<"MinistriesGrid"> }) {
  const updateBlock = useEditorStore((state) => state.updateBlock);
  return (
    <TextField
      label="Ministries"
      multiline
      maxLength={12 * 61}
      value={block.props.items.join("\n")}
      hint="One per line, up to 12."
      onChange={(value) => {
        const items = value.split("\n").slice(0, 12).map((item) => item.slice(0, 60));
        updateBlock({ ...block, props: { ...block.props, items } }, "items");
      }}
    />
  );
}

const ALIGN_OPTIONS = [
  { value: "left", label: "Left" },
  { value: "center", label: "Centre" },
  { value: "right", label: "Right" },
] as const satisfies readonly { value: Alignment; label: string }[];

/** All editable settings for one block. */
export function BlockFields({ block }: { block: PageBlock }) {
  const setBlockAlign = useEditorStore((state) => state.setBlockAlign);
  return (
    <div className="space-y-4">
      <Segmented label="Alignment" value={block.align} options={ALIGN_OPTIONS} onChange={(align) => setBlockAlign(block.id, align)} layoutId={`studio-align-${block.id}`} />
      <TextFields block={block} />
      {block.type === "ServiceTimes" && <ScheduleFields block={block} />}
      {(block.type === "SermonShowcase" || block.type === "UpcomingEvents") && <ShowCountField block={block} />}
      {block.type === "MinistriesGrid" && <MinistryItemsField block={block} />}
      {block.type === "GivingSection" && <GivingFields block={block} />}
    </div>
  );
}
