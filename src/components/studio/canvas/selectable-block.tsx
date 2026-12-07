"use client";

import type { KeyboardEvent, PointerEvent, ReactNode } from "react";
import { AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowUp, Eye, EyeOff, Trash2 } from "lucide-react";
import { useCounterScale } from "@/components/studio/canvas/canvas-scale";
import { DragHandle, DropLine } from "@/components/studio/canvas/drag-reorder";
import { BLOCK_LABELS, type Alignment, type PageBlock } from "@/lib/site/schema";
import { useEditorStore } from "@/store/useEditorStore";

const ALIGN_BUTTONS: { value: Alignment; label: string; Icon: typeof AlignLeft }[] = [
  { value: "left", label: "Align left", Icon: AlignLeft },
  { value: "center", label: "Align centre", Icon: AlignCenter },
  { value: "right", label: "Align right", Icon: AlignRight },
];

const toolButton = "flex size-7 items-center justify-center rounded-md text-white/85 hover:bg-white/15 hover:text-white disabled:opacity-35";

interface SelectableBlockProps {
  block: PageBlock;
  index: number;
  count: number;
  dragging: boolean;
  dropSide: "before" | "after" | null;
  onDragStart: (event: PointerEvent<HTMLButtonElement>) => void;
  onDragKey: (event: KeyboardEvent<HTMLButtonElement>) => void;
  children: ReactNode;
}

function SectionToolbar({ block, index, count, onDragStart, onDragKey }: Omit<SelectableBlockProps, "children" | "dragging" | "dropSide">) {
  const moveBlock = useEditorStore((state) => state.moveBlock);
  const toggleBlock = useEditorStore((state) => state.toggleBlock);
  const removeBlock = useEditorStore((state) => state.removeBlock);
  const setBlockAlign = useEditorStore((state) => state.setBlockAlign);
  const style = useCounterScale("top right");
  const label = BLOCK_LABELS[block.type];

  return (
    <div className="absolute right-3 top-3 z-40" style={style} onClick={(event) => event.stopPropagation()}>
      <div role="toolbar" aria-label={`${label} section`} className="flex items-center gap-0.5 rounded-lg bg-[#4a2e1b] p-1 font-sans shadow-[0_8px_30px_rgb(74,46,27,0.25)]">
        <DragHandle label={`Move ${label} section`} onPointerDown={onDragStart} onKeyDown={onDragKey} className="size-7 text-white/85 hover:bg-white/15" />
        <button type="button" disabled={index === 0} onClick={() => moveBlock(block.id, -1)} className={toolButton} aria-label="Move section up"><ArrowUp size={14} /></button>
        <button type="button" disabled={index === count - 1} onClick={() => moveBlock(block.id, 1)} className={toolButton} aria-label="Move section down"><ArrowDown size={14} /></button>
        <span className="mx-1 h-4 w-px bg-white/20" aria-hidden="true" />
        {ALIGN_BUTTONS.map(({ value, label: alignLabel, Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => setBlockAlign(block.id, value)}
            aria-pressed={block.align === value}
            aria-label={alignLabel}
            className={`${toolButton} ${block.align === value ? "bg-white/20 text-white" : ""}`}
          >
            <Icon size={14} />
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-white/20" aria-hidden="true" />
        <button type="button" onClick={() => toggleBlock(block.id)} className={toolButton} aria-label={block.visible ? "Hide section" : "Show section"}>
          {block.visible ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
        <button type="button" onClick={() => removeBlock(block.id)} className={`${toolButton} hover:bg-[#8f3a26]`} aria-label="Delete section"><Trash2 size={14} /></button>
      </div>
    </div>
  );
}

/** A section on the canvas: click to select; the selected one shows its label and toolbar. */
export function SelectableBlock({ block, index, count, dragging, dropSide, onDragStart, onDragKey, children }: SelectableBlockProps) {
  const selected = useEditorStore((state) => state.selectedId === block.id);
  const selectBlock = useEditorStore((state) => state.selectBlock);
  const setActiveText = useEditorStore((state) => state.setActiveText);
  const labelStyle = useCounterScale("bottom left");

  return (
    <div
      data-sort-group="canvas-sections"
      onClick={() => { selectBlock(block.id); setActiveText(null); }}
      className={`relative outline-offset-[-3px] ${selected ? "outline-3 outline-[#a06b3b]" : "cursor-pointer hover:outline-3 hover:outline-[#a06b3b]/45"} ${dragging ? "opacity-40" : ""}`}
    >
      <DropLine side={dropSide} />
      <div className={block.visible ? undefined : "opacity-35 grayscale"}>{children}</div>
      {(selected || !block.visible) && (
        // Bottom-left keeps the label clear of the element drag handles near the top of the section.
        <span className="pointer-events-none absolute bottom-3 left-3 z-30" style={labelStyle}>
          <span className="flex items-center gap-1.5 rounded-md bg-[#a06b3b] px-2.5 py-1 font-sans text-[12px] font-semibold text-white">
            {!block.visible && <EyeOff size={12} aria-hidden="true" />}
            {BLOCK_LABELS[block.type]}{block.visible ? "" : " · hidden"}
          </span>
        </span>
      )}
      {selected && <SectionToolbar block={block} index={index} count={count} onDragStart={onDragStart} onDragKey={onDragKey} />}
    </div>
  );
}
