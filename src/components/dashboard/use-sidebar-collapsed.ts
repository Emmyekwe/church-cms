"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "churchflow.sidebar-collapsed";
const CHANGE_EVENT = "churchflow:sidebar-collapsed";

// Fallback for when storage is unavailable (for example, blocked site data).
let memoryValue = false;

function read(): boolean {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === null ? memoryValue : stored === "1";
  } catch {
    return memoryValue;
  }
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** Whether the desktop sidebar is collapsed to icons. Remembered per browser; the server always renders it expanded. */
export function useSidebarCollapsed() {
  const collapsed = useSyncExternalStore(subscribe, read, () => false);

  const setCollapsed = useCallback((value: boolean) => {
    memoryValue = value;
    try {
      window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
    } catch {
      // Storage unavailable: the in-memory value keeps the toggle working for this visit.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return [collapsed, setCollapsed] as const;
}
