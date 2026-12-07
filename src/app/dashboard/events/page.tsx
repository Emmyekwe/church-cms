"use client";

import { useState } from "react";
import { Filter, MoreHorizontal, Plus, Search } from "lucide-react";
import { events as initialEvents } from "@/lib/church-data";
import { useChurchName } from "@/components/dashboard/workspace-context";

export default function EventsPage() {
  const [events, setEvents] = useState(initialEvents);
  const churchName = useChurchName();

  function addEvent(formData: FormData) {
    setEvents((current) => [
      { id: crypto.randomUUID(), title: String(formData.get("title") || "New event"), date: "Dec 12", time: "6:00 PM", category: "Community", location: churchName },
      ...current,
    ]);
  }

  return (
    <div className="mx-auto max-w-[1180px] p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#a06b3b]">Calendar</p><p className="mt-2 text-sm text-[#766b5d]">{events.length} upcoming events</p></div>
        <form action={addEvent}><input name="title" required placeholder="Quick add an event…" className="mr-2 h-10 w-[220px] rounded-lg border border-[#e2d7c5] bg-white px-3 text-xs outline-none" /><button className="h-10 rounded-lg bg-[#4a2e1b] px-4 text-xs font-semibold text-white"><Plus size={14} className="mr-1 inline" />Add event</button></form>
      </div>

      <section className="mt-6 overflow-hidden rounded-xl border border-[#e2d7c5] bg-white">
        <div className="flex items-center gap-2 border-b border-[#eee6da] p-3">
          <div className="flex h-9 flex-1 items-center gap-2 rounded-lg border border-[#e2d7c5] px-3 text-[#766b5d] sm:max-w-[280px]"><Search size={14} /><input placeholder="Search events" className="w-full text-[11px] outline-none" /></div>
          <button className="flex h-9 items-center gap-2 rounded-lg border border-[#e2d7c5] px-3 text-[10px] text-[#766b5d]"><Filter size={13} /> Filter</button>
        </div>
        <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => (
            <article key={event.id} className="rounded-xl border border-[#e2d7c5] p-4">
              <div className="flex items-start justify-between">
                <span className="flex size-11 flex-col items-center justify-center rounded-lg bg-[#f3ece1] text-[#4a2e1b]"><span className="text-[8px] font-semibold uppercase">{event.date.split(" ")[0]}</span><span className="text-sm font-semibold">{event.date.split(" ")[1]}</span></span>
                <button className="text-[#766b5d]"><MoreHorizontal size={15} /></button>
              </div>
              <p className="mt-4 text-[13px] font-semibold text-[#392719]">{event.title}</p>
              <div className="mt-3 space-y-1.5 text-[10px] text-[#766b5d]"><p>{event.time} · {event.location}</p><p className="inline-block rounded-full bg-[#f3ece1] px-2 py-1 text-[9px] text-[#8b5a2b]">{event.category}</p></div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
