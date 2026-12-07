"use client";

import { useCallback, useState, type KeyboardEvent, type PointerEvent } from "react";
import { GripVertical } from "lucide-react";

type Axis = "x" | "y";

interface DragState {
  from: number;
  /** Insertion index: the dragged item lands before the item at this index (or at the end if equal to the count). */
  over: number;
}

const EDGE_SCROLL_PX = 64;

/**
 * Pointer-based drag reordering. Items are found by `data-sort-group={group}` in DOM order, and
 * hit-testing uses screen coordinates, so it works inside the studio's CSS-scaled preview.
 * `onMove(from, to)` receives final indexes.
 */
export function useDragReorder({ group, axis = "y", onMove }: { group: string; axis?: Axis; onMove: (from: number, to: number) => void }) {
  const [drag, setDrag] = useState<DragState | null>(null);

  const start = useCallback((event: PointerEvent<HTMLElement>, from: number) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget;
    const scroller = handle.closest<HTMLElement>("[data-drag-scroll]");
    let over = from;
    setDrag({ from, over });

    const onPointerMove = (move: globalThis.PointerEvent) => {
      const items = Array.from(document.querySelectorAll<HTMLElement>(`[data-sort-group="${CSS.escape(group)}"]`));
      const position = axis === "y" ? move.clientY : move.clientX;
      const index = items.findIndex((item) => {
        const rect = item.getBoundingClientRect();
        return position < (axis === "y" ? rect.top + rect.height / 2 : rect.left + rect.width / 2);
      });
      over = index === -1 ? items.length : index;
      setDrag({ from, over });

      if (scroller && axis === "y") {
        const bounds = scroller.getBoundingClientRect();
        if (move.clientY < bounds.top + EDGE_SCROLL_PX) scroller.scrollBy({ top: -18 });
        else if (move.clientY > bounds.bottom - EDGE_SCROLL_PX) scroller.scrollBy({ top: 18 });
      }
    };
    const finish = (apply: boolean) => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("keydown", onKeyDown);
      setDrag(null);
      const to = over > from ? over - 1 : over;
      if (apply && to !== from) onMove(from, to);
    };
    const onPointerUp = () => finish(true);
    const onPointerCancel = () => finish(false);
    const onKeyDown = (key: globalThis.KeyboardEvent) => { if (key.key === "Escape") finish(false); };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
    window.addEventListener("keydown", onKeyDown);
  }, [axis, group, onMove]);

  /** Arrow keys on a handle move the item one step, for keyboard users. */
  const onHandleKeyDown = useCallback((event: KeyboardEvent<HTMLElement>, index: number, count: number) => {
    const back = axis === "y" ? "ArrowUp" : "ArrowLeft";
    const forward = axis === "y" ? "ArrowDown" : "ArrowRight";
    if (event.key === back && index > 0) { event.preventDefault(); onMove(index, index - 1); }
    if (event.key === forward && index < count - 1) { event.preventDefault(); onMove(index, index + 1); }
  }, [axis, onMove]);

  /** Where to draw the drop line for the item at `index`, if anywhere. */
  const dropSide = (index: number, count: number): "before" | "after" | null => {
    if (!drag || drag.over === drag.from || drag.over === drag.from + 1) return null;
    if (drag.over === index) return "before";
    return drag.over === count && index === count - 1 ? "after" : null;
  };

  return { drag, start, onHandleKeyDown, dropSide };
}

export function DragHandle({ label, onPointerDown, onKeyDown, className = "" }: {
  label: string;
  onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={`${label}. Drag, or use the arrow keys, to move.`}
      title="Drag to move"
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      onClick={(event) => event.stopPropagation()}
      className={`flex cursor-grab touch-none items-center justify-center rounded-md active:cursor-grabbing ${className}`}
    >
      <GripVertical size={14} aria-hidden="true" />
    </button>
  );
}

export function DropLine({ side, axis = "y" }: { side: "before" | "after" | null; axis?: Axis }) {
  if (!side) return null;
  const position = axis === "y"
    ? `inset-x-0 h-[3px] ${side === "before" ? "-top-[2px]" : "-bottom-[2px]"}`
    : `inset-y-0 w-[3px] ${side === "before" ? "-left-[2px]" : "-right-[2px]"}`;
  return <span aria-hidden="true" className={`pointer-events-none absolute z-40 rounded-full bg-[#a06b3b] ${position}`} />;
}
