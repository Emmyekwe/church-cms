"use client";

import { ExternalLink, Loader2, Monitor, Redo2, Smartphone, Tablet, Undo2, X } from "lucide-react";
import { ActiveTabPill } from "@/components/motion/primitives";
import type { StudioPersistence } from "@/components/studio/use-studio-persistence";
import { selectHasUnpublished, selectIsDirty, useEditorStore, type EditorViewport } from "@/store/useEditorStore";

const VIEWPORTS: { id: EditorViewport; label: string; Icon: typeof Monitor }[] = [
  { id: "desktop", label: "Desktop preview", Icon: Monitor },
  { id: "tablet", label: "Tablet preview", Icon: Tablet },
  { id: "mobile", label: "Mobile preview", Icon: Smartphone },
];

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

function StatusText({ savedAt }: { savedAt: Date | null }) {
  const isDirty = useEditorStore(selectIsDirty);
  const hasUnpublished = useEditorStore(selectHasUnpublished);
  const neverPublished = useEditorStore((state) => state.published === null);

  const [dot, text] = isDirty
    ? ["bg-[#c98a3d]", "Unsaved changes"]
    : neverPublished
      ? ["bg-[#b3a693]", savedAt ? `Draft saved ${timeFormat.format(savedAt)} · not published yet` : "Not published yet"]
      : hasUnpublished
        ? ["bg-[#c98a3d]", savedAt ? `Draft saved ${timeFormat.format(savedAt)} · not live yet` : "Draft differs from live site"]
        : ["bg-[#5f8a4e]", "Live site is up to date"];

  return (
    <p className="flex min-w-0 items-center gap-2 text-[12px] text-[#766b5d]" aria-live="polite">
      <span className={`size-2 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
      <span className="truncate">{text}</span>
    </p>
  );
}

function ViewportToggle() {
  const viewport = useEditorStore((state) => state.viewport);
  const setViewport = useEditorStore((state) => state.setViewport);
  return (
    <div className="hidden rounded-full border border-[#e2d7c5] bg-white p-1 sm:flex" role="group" aria-label="Preview size">
      {VIEWPORTS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => setViewport(id)}
          aria-pressed={viewport === id}
          aria-label={label}
          title={label}
          className={`relative isolate flex size-7 items-center justify-center rounded-full transition-colors ${viewport === id ? "text-[#fffaf3]" : "text-[#766b5d] hover:text-[#4a2e1b]"}`}
        >
          {viewport === id && <ActiveTabPill layoutId="studio-viewport" className="rounded-full bg-[#4a2e1b]" />}
          <Icon size={14} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

export function StudioToolbar({ siteName, slug, persistence }: { siteName: string; slug: string; persistence: StudioPersistence }) {
  const canUndo = useEditorStore((state) => state.past.length > 0);
  const canRedo = useEditorStore((state) => state.future.length > 0);
  const isDirty = useEditorStore(selectIsDirty);
  const hasUnpublished = useEditorStore(selectHasUnpublished);
  const isLive = useEditorStore((state) => state.published !== null);
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);
  const { pending, error, savedAt, saveDraft, publish, dismissError } = persistence;
  const iconButton = "flex size-8 items-center justify-center rounded-lg text-[#766b5d] hover:bg-[#f3ece1] hover:text-[#4a2e1b] disabled:pointer-events-none disabled:opacity-35";

  return (
    <div className="shrink-0 border-b border-[#e2d7c5] bg-[#faf7f2]">
      <div className="flex h-14 items-center gap-3 px-3 sm:px-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-[#392719]">{siteName} · Home page</p>
          <StatusText savedAt={savedAt} />
        </div>
        <ViewportToggle />
        <div className="flex flex-1 items-center justify-end gap-1.5">
          <button type="button" onClick={undo} disabled={!canUndo} className={iconButton} aria-label="Undo" title="Undo (Ctrl+Z)"><Undo2 size={15} /></button>
          <button type="button" onClick={redo} disabled={!canRedo} className={iconButton} aria-label="Redo" title="Redo (Ctrl+Shift+Z)"><Redo2 size={15} /></button>
          {isLive && (
            <a href={`/site/${slug}`} target="_blank" rel="noreferrer" className={iconButton} aria-label="View live site (opens in a new tab)" title="View live site">
              <ExternalLink size={15} />
            </a>
          )}
          <button
            type="button"
            onClick={saveDraft}
            disabled={pending !== null || !isDirty}
            className="ml-1 hidden h-9 items-center gap-2 rounded-lg border border-[#e2d7c5] bg-white px-3 text-[12px] font-semibold text-[#4a2e1b] hover:bg-[#f3ece1] disabled:opacity-50 sm:flex"
          >
            {pending === "save" && <Loader2 size={13} className="animate-spin" aria-hidden="true" />}
            Save draft
          </button>
          <button
            type="button"
            onClick={publish}
            disabled={pending !== null || !hasUnpublished}
            className="flex h-9 items-center gap-2 rounded-lg bg-[#4a2e1b] px-3.5 text-[12px] font-semibold text-[#fffaf3] hover:bg-[#352013] disabled:opacity-50"
          >
            {pending === "publish" && <Loader2 size={13} className="animate-spin" aria-hidden="true" />}
            {isLive ? "Publish changes" : "Publish site"}
          </button>
        </div>
      </div>
      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 border-t border-[#ecd2c8] bg-[#fbf1ec] px-4 py-2 text-[12px] text-[#8f3a26]">
          {error}
          <button type="button" onClick={dismissError} aria-label="Dismiss error" className="text-[#8f3a26]/70 hover:text-[#8f3a26]"><X size={14} /></button>
        </div>
      )}
    </div>
  );
}
