"use client";

import { useState, useTransition, type ReactNode } from "react";
import { Loader2, Pencil, Search, Trash2 } from "lucide-react";

/** Shared control styles for the dashboard's content screens (sermons, events). */
export const fieldClass =
  "mt-1.5 h-10 w-full rounded-xl border border-[#e8ded1] bg-white px-3 text-[13px] text-[#1f1610] outline-none placeholder:text-[#a3968a] focus:border-[#c97a2e] focus:ring-2 focus:ring-[#c97a2e]/15";
export const labelClass = "block text-[12px] font-semibold text-[#3f342b]";
export const primaryButton =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#1b120c] px-4 text-[13px] font-semibold text-[#fffaf3] transition-colors hover:bg-[#2e2018] disabled:opacity-60";
export const secondaryButton =
  "inline-flex h-10 items-center justify-center rounded-full border border-[#e8ded1] bg-white px-4 text-[13px] font-medium text-[#1b120c] transition-colors hover:bg-[#f4ede4]";
const iconButton =
  "flex size-9 items-center justify-center rounded-lg text-[#6b5f55] transition-colors hover:bg-[#f4ede4] hover:text-[#1b120c] focus-visible:outline-2 focus-visible:outline-[#c97a2e]";

export function SearchField({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  return (
    <div className="relative w-full sm:max-w-[300px]">
      <Search size={14} className="pointer-events-none absolute inset-y-0 left-3 my-auto text-[#8f8174]" aria-hidden="true" />
      <input type="search" aria-label={label} placeholder={label} value={value} onChange={(event) => onChange(event.target.value)} className={`${fieldClass} mt-0 pl-9`} />
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return <p role="alert" className="rounded-lg bg-[#fbf1ec] px-3 py-2 text-[13px] text-[#8f3a26]">{message}</p>;
}

export function SaveButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button type="submit" disabled={pending} className={primaryButton}>
      {pending && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

/** Edit and delete controls for a row. Deleting asks for a second click so a slip doesn't lose content. */
export function RowActions({ name, onEdit, onDelete }: { name: string; onEdit: () => void; onDelete: () => Promise<boolean> }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, startDeleting] = useTransition();

  if (confirming) {
    return (
      <div className="flex items-center gap-1.5" role="group" aria-label={`Delete ${name}?`}>
        <button
          type="button"
          disabled={deleting}
          onClick={() => startDeleting(async () => {
            if (!(await onDelete())) setConfirming(false);
          })}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#8f3a26] px-3 text-[12px] font-semibold text-white disabled:opacity-60"
        >
          {deleting && <Loader2 size={12} className="animate-spin" aria-hidden="true" />}
          Delete
        </button>
        <button type="button" disabled={deleting} onClick={() => setConfirming(false)} className="h-8 rounded-lg px-2.5 text-[12px] text-[#6b5f55] hover:bg-[#f4ede4]">
          Keep
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center">
      <button type="button" onClick={onEdit} className={iconButton} aria-label={`Edit ${name}`} title="Edit">
        <Pencil size={14} aria-hidden="true" />
      </button>
      <button type="button" onClick={() => setConfirming(true)} className={`${iconButton} hover:text-[#8f3a26]`} aria-label={`Delete ${name}`} title="Delete">
        <Trash2 size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

export function EmptyState({ icon, title, children, action }: { icon: ReactNode; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex size-11 items-center justify-center rounded-xl bg-[#f4ede4] text-[#a1561a]">{icon}</span>
      <h2 className="mt-4 font-display text-[19px] text-[#1f1610]">{title}</h2>
      <p className="mt-2 max-w-sm text-[14px] leading-6 text-[#6b5f55]">{children}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const clock = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" });

/** Dates are stored as wall-clock UTC values (see lib/db/content.ts), so format them in UTC. */
export const formatDay = (date: string) => longDate.format(new Date(`${date}T00:00:00Z`));
export const formatTime = (date: string, time: string) => clock.format(new Date(`${date}T${time}:00Z`));

/** Today's date in Lagos as YYYY-MM-DD, for form defaults. */
export function todayInLagos() {
  return new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 10);
}
