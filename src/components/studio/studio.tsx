"use client";

import { useEffect } from "react";
import { SITE_FONT_CLASSES } from "@/components/blocks/site-fonts";
import { StudioCanvas } from "@/components/studio/studio-canvas";
import { StudioGivingProvider } from "@/components/studio/studio-giving-context";
import { StudioInspector } from "@/components/studio/studio-inspector";
import { StudioSidebar } from "@/components/studio/studio-sidebar";
import { StudioToolbar } from "@/components/studio/studio-toolbar";
import { useStudioPersistence } from "@/components/studio/use-studio-persistence";
import { EditorStoreProvider, useEditorStoreApi } from "@/store/useEditorStore";
import type { StudioInitialData } from "@/types/site";

/** Undo/redo/save keyboard shortcuts. Text fields keep their native undo. */
function useStudioShortcuts(saveDraft: () => void) {
  const store = useEditorStoreApi();
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey)) return;
      const key = event.key.toLowerCase();
      if (key === "s") {
        event.preventDefault();
        saveDraft();
        return;
      }
      const typing = event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable]");
      if (typing) return;
      if (key === "z" && !event.shiftKey) { event.preventDefault(); store.getState().undo(); }
      if ((key === "z" && event.shiftKey) || key === "y") { event.preventDefault(); store.getState().redo(); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [saveDraft, store]);
}

function StudioWorkspace({ data }: { data: StudioInitialData }) {
  const persistence = useStudioPersistence(data.siteId);
  useStudioShortcuts(persistence.saveDraft);

  return (
    <div className={`flex h-[calc(100dvh-72px)] min-h-[560px] flex-col overflow-hidden ${SITE_FONT_CLASSES}`}>
      <StudioToolbar siteName={data.siteName} slug={data.slug} persistence={persistence} />
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <StudioSidebar />
        <StudioCanvas siteName={data.siteName} content={data.content} />
        <StudioInspector />
      </div>
    </div>
  );
}

/** Visual editor for the church home page: theme and sections, live preview, and section settings. */
export function Studio({ data }: { data: StudioInitialData }) {
  return (
    <EditorStoreProvider draft={data.draft} published={data.published}>
      <StudioGivingProvider value={data.content.giving}>
        <StudioWorkspace data={data} />
      </StudioGivingProvider>
    </EditorStoreProvider>
  );
}
