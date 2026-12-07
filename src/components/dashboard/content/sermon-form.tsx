"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { saveSermonAction } from "@/actions/content";
import type { SermonRow } from "@/lib/db/content";
import { fieldClass, FormError, labelClass, SaveButton, secondaryButton, todayInLagos } from "@/components/dashboard/content/ui";

/** Add or edit a sermon. Uses onSubmit rather than a form action so typed values survive an error. */
export function SermonForm({ sermon, onDone, onCancel }: { sermon: SermonRow | null; onDone: () => void; onCancel: () => void }) {
  const id = useId();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "");
    setError(null);
    startTransition(async () => {
      const result = await saveSermonAction({
        id: sermon?.id ?? null,
        title: text("title"),
        speaker: text("speaker"),
        series: text("series"),
        date: text("date"),
        videoUrl: text("videoUrl"),
        notes: text("notes"),
      });
      if (result.ok) onDone();
      else setError(result.error);
    });
  }

  return (
    <form onSubmit={submit} aria-labelledby={`${id}-heading`} className="rounded-xl border border-[#d8cbbb] bg-white p-5 shadow-[0_8px_30px_rgb(74,46,27,0.06)]">
      <h2 id={`${id}-heading`} className="font-display text-[19px] text-[#1f1610]">{sermon ? "Edit sermon" : "Add a sermon"}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-title`} className={labelClass}>Title</label>
          <input id={`${id}-title`} name="title" required maxLength={120} defaultValue={sermon?.title} autoFocus className={fieldClass} />
        </div>
        <div>
          <label htmlFor={`${id}-speaker`} className={labelClass}>Speaker</label>
          <input id={`${id}-speaker`} name="speaker" required maxLength={80} defaultValue={sermon?.speaker} placeholder="Pastor Ada Okafor" className={fieldClass} />
        </div>
        <div>
          <label htmlFor={`${id}-date`} className={labelClass}>Date preached</label>
          <input id={`${id}-date`} name="date" type="date" required defaultValue={sermon?.date ?? todayInLagos()} className={`${fieldClass} tabular-nums`} />
        </div>
        <div>
          <label htmlFor={`${id}-series`} className={labelClass}>Series <span className="font-normal text-[#8f8174]">(optional)</span></label>
          <input id={`${id}-series`} name="series" maxLength={80} defaultValue={sermon?.series ?? ""} className={fieldClass} />
        </div>
        <div>
          <label htmlFor={`${id}-video`} className={labelClass}>Video link <span className="font-normal text-[#8f8174]">(optional)</span></label>
          <input id={`${id}-video`} name="videoUrl" type="url" maxLength={300} defaultValue={sermon?.videoUrl ?? ""} placeholder="https://youtube.com/…" className={fieldClass} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-notes`} className={labelClass}>Notes <span className="font-normal text-[#8f8174]">(optional, not shown on the website)</span></label>
          <textarea id={`${id}-notes`} name="notes" rows={3} maxLength={2000} defaultValue={sermon?.notes ?? ""} className={`${fieldClass} h-auto py-2.5 leading-5`} />
        </div>
      </div>
      <div className="mt-4"><FormError message={error} /></div>
      <div className="mt-4 flex flex-wrap gap-2">
        <SaveButton pending={pending}>{sermon ? "Save changes" : "Add sermon"}</SaveButton>
        <button type="button" onClick={onCancel} disabled={pending} className={secondaryButton}>Cancel</button>
      </div>
    </form>
  );
}
