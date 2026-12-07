"use client";

import { useCallback } from "react";
import type { ElementsSlotProps } from "@/components/blocks/kit";
import { useCounterScale } from "@/components/studio/canvas/canvas-scale";
import { DragHandle, DropLine, useDragReorder } from "@/components/studio/canvas/drag-reorder";
import { moveItem } from "@/lib/site/edit";
import { elementOrder } from "@/lib/site/schema";
import { useEditorStore } from "@/store/useEditorStore";

const ELEMENT_LABELS: Record<string, string> = {
  eyebrow: "Eyebrow",
  headline: "Headline",
  heading: "Heading",
  subheadline: "Introduction",
  subtitle: "Introduction",
  description: "Description",
  buttons: "Buttons",
  location: "Location",
};

/** A section's element stack on the canvas. In the selected section, each element gets a drag handle. */
export function SortableElements({ block, elements, className }: ElementsSlotProps) {
  const selected = useEditorStore((state) => state.selectedId === block.id);
  const setElementOrder = useEditorStore((state) => state.setElementOrder);
  const handleStyle = useCounterScale("bottom left");
  const order = elementOrder(block);
  const shown = order.filter((id) => elements[id]);

  // Reorder among the rendered elements, then write back the full order (hidden elements keep their place at the end).
  const onMove = useCallback((from: number, to: number) => {
    const moved = moveItem(shown, from, to);
    setElementOrder(block.id, [...moved, ...order.filter((id) => !moved.includes(id))]);
  }, [block.id, order, setElementOrder, shown]);
  const group = `elements:${block.id}`;
  const { drag, start, onHandleKeyDown, dropSide } = useDragReorder({ group, onMove });

  return (
    <div className={className}>
      {shown.map((id, index) => (
        <div
          key={id}
          data-sort-group={group}
          className={`relative ${selected ? "group/element rounded-sm hover:outline-1 hover:outline-dashed hover:outline-current/40" : ""} ${drag?.from === index ? "opacity-40" : ""}`}
        >
          <DropLine side={dropSide(index, shown.length)} />
          {selected && shown.length > 1 && (
            // Sits just above the element's top-left corner, so it is never clipped at the section edge.
            <span className="absolute bottom-full left-0 z-30 mb-0.5 opacity-0 transition-opacity group-hover/element:opacity-100 focus-within:opacity-100">
              <span className="block" style={handleStyle}>
                <DragHandle
                  label={`Move ${ELEMENT_LABELS[id] ?? id}`}
                  onPointerDown={(event) => start(event, index)}
                  onKeyDown={(event) => onHandleKeyDown(event, index, shown.length)}
                  className="size-6 bg-[#a1561a] text-white shadow-sm"
                />
              </span>
            </span>
          )}
          {elements[id]}
        </div>
      ))}
    </div>
  );
}
