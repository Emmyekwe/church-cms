"use client";

import { startTransition, useDeferredValue, useState } from "react";
import { CalendarDays, MapPin, Plus } from "lucide-react";
import { deleteEventAction } from "@/actions/content";
import type { EventRow } from "@/lib/db/content";
import { EventForm } from "@/components/dashboard/content/event-form";
import { EmptyState, formatTime, FormError, primaryButton, RowActions, SearchField } from "@/components/dashboard/content/ui";

type Editing = { mode: "closed" } | { mode: "new" } | { mode: "edit"; event: EventRow };

const monthDay = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" });

function EventItem({ event, onEdit, onDelete }: { event: EventRow; onEdit: () => void; onDelete: () => Promise<boolean> }) {
  const date = new Date(`${event.date}T00:00:00Z`);
  return (
    <li className={`flex items-center gap-3 px-4 py-3 sm:px-5 ${event.past ? "opacity-70" : ""}`}>
      <span className="flex size-11 shrink-0 flex-col items-center justify-center rounded-lg bg-[#f4ede4] leading-none text-[#1b120c]">
        <span className="text-[10px] font-semibold uppercase">{monthDay.format(date)}</span>
        <span className="mt-0.5 text-[16px] font-semibold tabular-nums">{date.getUTCDate()}</span>
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-semibold text-[#1f1610]">{event.title}</p>
        <p className="mt-0.5 flex min-w-0 items-center gap-1 text-[12px] text-[#6b5f55]">
          <span className="shrink-0 tabular-nums">{weekday.format(date)} · {formatTime(event.date, event.time)}</span>
          {event.location && <><span aria-hidden="true">·</span><MapPin size={11} className="shrink-0" aria-hidden="true" /><span className="truncate">{event.location}</span></>}
        </p>
      </div>
      <span className="hidden rounded-full bg-[#f4ede4] px-2.5 py-1 text-[11px] font-medium text-[#7a4a1f] sm:inline">{event.category}</span>
      <RowActions name={event.title} onEdit={onEdit} onDelete={onDelete} />
    </li>
  );
}

/** Upcoming and past events: search, add, edit and delete. Upcoming ones show on the public site. */
export function EventManager({ events }: { events: EventRow[] }) {
  const [editing, setEditing] = useState<Editing>({ mode: "closed" });
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const search = useDeferredValue(query.trim().toLowerCase());

  const matches = search
    ? events.filter((event) => [event.title, event.location ?? "", event.category].some((value) => value.toLowerCase().includes(search)))
    : events;
  const upcoming = matches.filter((event) => !event.past);
  const past = matches.filter((event) => event.past).reverse();
  const upcomingTotal = events.filter((event) => !event.past).length;

  // A transition, so the message and the refreshed list (sent with the action result) appear together.
  function finish(message: string) {
    startTransition(() => {
      setEditing({ mode: "closed" });
      setStatus(message);
      setError(null);
    });
  }

  function open(next: Editing) {
    setEditing(next);
    setStatus(null);
    setError(null);
  }

  const item = (event: EventRow) => (
    <EventItem
      key={event.id}
      event={event}
      onEdit={() => open({ mode: "edit", event })}
      onDelete={async () => {
        const result = await deleteEventAction(event.id);
        if (result.ok) finish("Event deleted.");
        else setError(result.error);
        return result.ok;
      }}
    />
  );
  const addButton = (
    <button type="button" onClick={() => open({ mode: "new" })} className={primaryButton}>
      <Plus size={15} aria-hidden="true" /> Add event
    </button>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-[#6b5f55]">
          {upcomingTotal === 1 ? "1 upcoming event" : `${upcomingTotal} upcoming events`} · shown in your website&apos;s Events section
        </p>
        {editing.mode === "closed" && addButton}
      </div>

      <p role="status" className={status && editing.mode === "closed" ? "rounded-lg bg-[#eef4ea] px-3 py-2 text-[13px] text-[#3f5f33]" : "sr-only"}>{status}</p>
      <FormError message={error} />

      {editing.mode !== "closed" && (
        <EventForm
          key={editing.mode === "edit" ? editing.event.id : "new"}
          event={editing.mode === "edit" ? editing.event : null}
          onDone={() => finish(editing.mode === "edit" ? "Event updated." : "Event added.")}
          onCancel={() => setEditing({ mode: "closed" })}
        />
      )}

      {(events.length > 0 || editing.mode === "closed") && <section className="overflow-hidden rounded-2xl border border-[#e8ded1] bg-white">
        {events.length === 0 ? (
          <EmptyState icon={<CalendarDays size={18} aria-hidden="true" />} title="No events yet" action={addButton}>
            Add services, gatherings and special days. Upcoming events appear on your website in date order.
          </EmptyState>
        ) : (
          <>
            <div className="border-b border-[#efe7dc] p-3">
              <SearchField value={query} onChange={setQuery} label="Search by title, place or category" />
            </div>
            {matches.length === 0 && <p className="px-5 py-10 text-center text-[13px] text-[#6b5f55]">No events match &ldquo;{query.trim()}&rdquo;.</p>}
            {upcoming.length > 0 && <ul className="divide-y divide-[#f2ebe2]">{upcoming.map(item)}</ul>}
            {matches.length > 0 && upcoming.length === 0 && !search && (
              <p className="px-5 py-6 text-[13px] text-[#6b5f55]">Nothing coming up. Add your next event so visitors know what&apos;s on.</p>
            )}
            {past.length > 0 && (
              <details className="group border-t border-[#efe7dc]" open={upcoming.length === 0 && Boolean(search)}>
                <summary className="px-5 py-3 text-[12px] font-semibold text-[#6b5f55] hover:text-[#1b120c]">Past events ({past.length})</summary>
                <ul className="divide-y divide-[#f2ebe2] border-t border-[#f2ebe2]">{past.map(item)}</ul>
              </details>
            )}
          </>
        )}
      </section>}
    </div>
  );
}
