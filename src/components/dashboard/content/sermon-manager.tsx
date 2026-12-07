"use client";

import { startTransition, useDeferredValue, useState } from "react";
import { Mic2, Plus, Video } from "lucide-react";
import { deleteSermonAction } from "@/actions/content";
import type { SermonRow } from "@/lib/db/content";
import { SermonForm } from "@/components/dashboard/content/sermon-form";
import { EmptyState, formatDay, FormError, primaryButton, RowActions, SearchField } from "@/components/dashboard/content/ui";

type Editing = { mode: "closed" } | { mode: "new" } | { mode: "edit"; sermon: SermonRow };

/** The church's sermon library: search, add, edit and delete. Changes show on the public site right away. */
export function SermonManager({ sermons }: { sermons: SermonRow[] }) {
  const [editing, setEditing] = useState<Editing>({ mode: "closed" });
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const search = useDeferredValue(query.trim().toLowerCase());

  const shown = search
    ? sermons.filter((sermon) => [sermon.title, sermon.speaker, sermon.series ?? ""].some((value) => value.toLowerCase().includes(search)))
    : sermons;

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

  const addButton = (
    <button type="button" onClick={() => open({ mode: "new" })} className={primaryButton}>
      <Plus size={15} aria-hidden="true" /> Add sermon
    </button>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-[#6b5f55]">
          {sermons.length === 1 ? "1 sermon" : `${sermons.length} sermons`} · shown in your website&apos;s Sermons section
        </p>
        {editing.mode === "closed" && addButton}
      </div>

      <p role="status" className={status && editing.mode === "closed" ? "rounded-lg bg-[#eef4ea] px-3 py-2 text-[13px] text-[#3f5f33]" : "sr-only"}>{status}</p>
      <FormError message={error} />

      {editing.mode !== "closed" && (
        <SermonForm
          key={editing.mode === "edit" ? editing.sermon.id : "new"}
          sermon={editing.mode === "edit" ? editing.sermon : null}
          onDone={() => finish(editing.mode === "edit" ? "Sermon updated." : "Sermon added.")}
          onCancel={() => setEditing({ mode: "closed" })}
        />
      )}

      {(sermons.length > 0 || editing.mode === "closed") && <section className="overflow-hidden rounded-2xl border border-[#e8ded1] bg-white">
        {sermons.length === 0 ? (
          <EmptyState icon={<Mic2 size={18} aria-hidden="true" />} title="No sermons yet" action={addButton}>
            Add your messages here and they&apos;ll appear in the Sermons section of your website, newest first.
          </EmptyState>
        ) : (
          <>
            <div className="border-b border-[#efe7dc] p-3">
              <SearchField value={query} onChange={setQuery} label="Search by title, speaker or series" />
            </div>
            {shown.length === 0 ? (
              <p className="px-5 py-10 text-center text-[13px] text-[#6b5f55]">No sermons match &ldquo;{query.trim()}&rdquo;.</p>
            ) : (
              <ul className="divide-y divide-[#f2ebe2]">
                {shown.map((sermon) => (
                  <li key={sermon.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                    <span className="hidden size-10 shrink-0 items-center justify-center rounded-lg bg-[#f4ede4] text-[#a1561a] sm:flex"><Mic2 size={16} aria-hidden="true" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-semibold text-[#1f1610]">{sermon.title}</p>
                      <p className="mt-0.5 truncate text-[12px] text-[#6b5f55]">
                        <span className="tabular-nums">{formatDay(sermon.date)}</span> · {sermon.speaker}{sermon.series ? ` · ${sermon.series}` : ""}
                      </p>
                    </div>
                    {sermon.videoUrl && (
                      <a href={sermon.videoUrl} target="_blank" rel="noreferrer" className="hidden h-8 items-center gap-1.5 rounded-full bg-[#f4ede4] px-2.5 text-[11px] font-medium text-[#7a4a1f] hover:bg-[#e8ded1] sm:inline-flex" title="Open the video in a new tab">
                        <Video size={12} aria-hidden="true" /> Video
                      </a>
                    )}
                    <RowActions
                      name={sermon.title}
                      onEdit={() => open({ mode: "edit", sermon })}
                      onDelete={async () => {
                        const result = await deleteSermonAction(sermon.id);
                        if (result.ok) finish("Sermon deleted.");
                        else setError(result.error);
                        return result.ok;
                      }}
                    />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>}
    </div>
  );
}
