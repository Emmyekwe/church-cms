"use client";

import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import type { AddListItemProps, ListItemControlsProps } from "@/components/blocks/kit";
import { useCounterScale } from "@/components/studio/canvas/canvas-scale";
import { useEditorStore } from "@/store/useEditorStore";

const ITEM_NAMES = { schedules: "gathering", items: "ministry" } as const;
const button = "flex size-6 items-center justify-center text-white hover:bg-white/20 disabled:opacity-35";

/** Move and remove buttons on a card (service time, ministry) in the selected section. */
export function ListItemControls({ block, path, index, count }: ListItemControlsProps) {
  const selected = useEditorStore((state) => state.selectedId === block.id);
  const moveListItem = useEditorStore((state) => state.moveListItem);
  const removeListItem = useEditorStore((state) => state.removeListItem);
  const style = useCounterScale("top right");
  if (!selected) return null;
  const name = ITEM_NAMES[path];

  return (
    <span className="absolute right-1.5 top-1.5 z-30" style={style}>
      <span className="flex overflow-hidden rounded-md bg-[#1b120c] shadow-sm" onClick={(event) => event.stopPropagation()}>
        <button type="button" disabled={index === 0} onClick={() => moveListItem(block.id, path, index, index - 1)} className={button} aria-label={`Move ${name} ${index + 1} earlier`}><ChevronLeft size={13} /></button>
        <button type="button" disabled={index === count - 1} onClick={() => moveListItem(block.id, path, index, index + 1)} className={button} aria-label={`Move ${name} ${index + 1} later`}><ChevronRight size={13} /></button>
        <button type="button" onClick={() => removeListItem(block.id, path, index)} className={button} aria-label={`Remove ${name} ${index + 1}`}><X size={13} /></button>
      </span>
    </span>
  );
}

/** "+ Add" button under a list in the selected section. */
export function AddListItem({ block, path, label }: AddListItemProps) {
  const selected = useEditorStore((state) => state.selectedId === block.id);
  const addListItem = useEditorStore((state) => state.addListItem);
  if (!selected) return null;

  return (
    <button
      type="button"
      onClick={(event) => { event.stopPropagation(); addListItem(block.id, path); }}
      className="mt-3 flex items-center gap-1.5 rounded-(--site-radius) border border-dashed border-current/30 px-4 py-2 text-[13px] font-semibold opacity-70 hover:opacity-100"
    >
      <Plus size={14} aria-hidden="true" /> {label}
    </button>
  );
}
