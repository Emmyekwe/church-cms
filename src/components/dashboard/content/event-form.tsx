"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { saveEventAction } from "@/actions/content";
import type { EventRow } from "@/lib/db/content";
import { fieldClass, FormError, labelClass, SaveButton, secondaryButton, todayInLagos } from "@/components/dashboard/content/ui";

const CATEGORIES = ["Worship", "Prayer", "Bible study", "Youth", "Children", "Outreach", "Community", "Conference"];

/** Add or edit an event. Uses onSubmit rather than a form action so typed values survive an error. */
export function EventForm({ event, onDone, onCancel }: { event: EventRow | null; onDone: () => void; onCancel: () => void }) {
  const id = useId();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    const data = new FormData(formEvent.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "");
    setError(null);
    startTransition(async () => {
      const result = await saveEventAction({
        id: event?.id ?? null,
        title: text("title"),
        date: text("date"),
        time: text("time"),
        location: text("location"),
        category: text("category"),
        description: text("description"),
      });
      if (result.ok) onDone();
      else setError(result.error);
    });
  }

  return (
    <form onSubmit={submit} aria-labelledby={`${id}-heading`} className="rounded-xl border border-[#d8cbbb] bg-white p-5 shadow-[0_8px_30px_rgb(74,46,27,0.06)]">
      <h2 id={`${id}-heading`} className="font-display text-[19px] text-[#1f1610]">{event ? "Edit event" : "Add an event"}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-title`} className={labelClass}>Title</label>
          <input id={`${id}-title`} name="title" required maxLength={120} defaultValue={event?.title} autoFocus className={fieldClass} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${id}-date`} className={labelClass}>Date</label>
            <input id={`${id}-date`} name="date" type="date" required defaultValue={event?.date ?? todayInLagos()} className={`${fieldClass} tabular-nums`} />
          </div>
          <div>
            <label htmlFor={`${id}-time`} className={labelClass}>Starts at</label>
            <input id={`${id}-time`} name="time" type="time" required defaultValue={event?.time ?? "18:00"} className={`${fieldClass} tabular-nums`} />
          </div>
        </div>
        <div>
          <label htmlFor={`${id}-location`} className={labelClass}>Location <span className="font-normal text-[#8f8174]">(optional)</span></label>
          <input id={`${id}-location`} name="location" maxLength={120} defaultValue={event?.location ?? ""} placeholder="Main sanctuary" className={fieldClass} />
        </div>
        <div>
          <label htmlFor={`${id}-category`} className={labelClass}>Category</label>
          <input id={`${id}-category`} name="category" list={`${id}-categories`} maxLength={40} defaultValue={event?.category ?? "Worship"} className={fieldClass} />
          <datalist id={`${id}-categories`}>{CATEGORIES.map((category) => <option key={category} value={category} />)}</datalist>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-description`} className={labelClass}>Description <span className="font-normal text-[#8f8174]">(optional)</span></label>
          <textarea id={`${id}-description`} name="description" rows={3} maxLength={1000} defaultValue={event?.description ?? ""} className={`${fieldClass} h-auto py-2.5 leading-5`} />
        </div>
      </div>
      <p className="mt-3 text-[12px] text-[#8f8174]">Times are your church&apos;s local time.</p>
      <div className="mt-4"><FormError message={error} /></div>
      <div className="mt-4 flex flex-wrap gap-2">
        <SaveButton pending={pending}>{event ? "Save changes" : "Add event"}</SaveButton>
        <button type="button" onClick={onCancel} disabled={pending} className={secondaryButton}>Cancel</button>
      </div>
    </form>
  );
}
