"use client";

import { useId } from "react";
import { ActiveTabPill } from "@/components/motion/primitives";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-[#e2d7c5] bg-white px-3 text-[13px] text-[#392719] outline-none transition-colors placeholder:text-[#b3a693] focus:border-[#8b5a2b] focus:ring-2 focus:ring-[#8b5a2b]/15";

export function FieldLabel({ htmlFor, children }: { htmlFor?: string; children: React.ReactNode }) {
  return <label htmlFor={htmlFor} className="text-[12px] font-medium text-[#514638]">{children}</label>;
}

export function TextField({ label, value, onChange, multiline, maxLength, placeholder, hint }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  maxLength: number;
  placeholder?: string;
  hint?: string;
}) {
  const id = useId();
  return (
    <div>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {multiline ? (
        <textarea id={id} value={value} maxLength={maxLength} rows={3} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} className={`${inputClass} resize-y py-2 leading-5`} />
      ) : (
        <input id={id} value={value} maxLength={maxLength} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} className={`${inputClass} h-9`} />
      )}
      {hint && <p className="mt-1 text-[11px] leading-4 text-[#9a8c79]">{hint}</p>}
    </div>
  );
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-3">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <span className="flex items-center gap-2">
        <span className="font-mono text-[11px] uppercase text-[#8a7d6b]">{value}</span>
        <input id={id} type="color" value={value} onChange={(event) => onChange(event.target.value.toUpperCase())} className="size-8 cursor-pointer rounded-lg border border-[#e2d7c5] bg-white p-0.5" />
      </span>
    </div>
  );
}

/** Pill-style single choice, used for small option sets. */
export function Segmented<T extends string>({ label, value, options, onChange, layoutId }: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  layoutId: string;
}) {
  return (
    <fieldset>
      <legend className="text-[12px] font-medium text-[#514638]">{label}</legend>
      <div className="mt-1.5 flex rounded-lg bg-[#f3ece1] p-1">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`relative isolate h-7 flex-1 rounded-md text-[12px] transition-colors ${active ? "font-semibold text-[#4a2e1b]" : "text-[#766b5d] hover:text-[#4a2e1b]"}`}
            >
              {active && <ActiveTabPill layoutId={layoutId} className="bg-white shadow-[0_1px_2px_rgb(74,46,27,0.12)]" />}
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
