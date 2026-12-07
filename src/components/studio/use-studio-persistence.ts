"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { publishAction, saveDraftAction } from "@/actions/studio";
import { selectIsDirty, useEditorStore, useEditorStoreApi } from "@/store/useEditorStore";

export type PendingAction = "save" | "publish" | null;

/** Save-draft and publish for the studio, plus a warning before leaving with unsaved changes. */
export function useStudioPersistence(siteId: string) {
  const store = useEditorStoreApi();
  const isDirty = useEditorStore(selectIsDirty);
  const [pending, setPending] = useState<PendingAction>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const busy = useRef(false);

  const run = useCallback(async (kind: "save" | "publish") => {
    if (busy.current) return;
    busy.current = true;
    // Send the design as it is now; edits made while the request runs stay unsaved.
    const { theme, blocks } = store.getState();
    const design = { theme, blocks };
    setPending(kind);
    setError(null);
    try {
      const result = kind === "save" ? await saveDraftAction({ siteId, ...design }) : await publishAction({ siteId, ...design });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (kind === "save") store.getState().markSaved(design);
      else store.getState().markPublished(design);
      setSavedAt(new Date(result.savedAt));
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      busy.current = false;
      setPending(null);
    }
  }, [siteId, store]);

  const saveDraft = useCallback(() => run("save"), [run]);
  const publish = useCallback(() => run("publish"), [run]);

  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  return {
    pending,
    error,
    savedAt,
    dismissError: () => setError(null),
    saveDraft,
    publish,
  };
}

export type StudioPersistence = ReturnType<typeof useStudioPersistence>;
