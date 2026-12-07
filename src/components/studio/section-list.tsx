"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Eye, EyeOff, PanelTop, Plus } from "lucide-react";
import { ARCHITECTURAL_EASE } from "@/components/motion/primitives";
import { DragHandle, DropLine, useDragReorder } from "@/components/studio/canvas/drag-reorder";
import { BLOCK_LABELS, BLOCK_TYPES, HEADER_ID, MAX_BLOCKS } from "@/lib/site/schema";
import { useEditorStore } from "@/store/useEditorStore";

function AddSection() {
  const [open, setOpen] = useState(false);
  const addBlock = useEditorStore((state) => state.addBlock);
  const full = useEditorStore((state) => state.blocks.length >= MAX_BLOCKS);

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        disabled={full}
        className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#d4c5ae] text-[12px] font-semibold text-[#8b5a2b] hover:bg-[#fbf8f3] disabled:opacity-50"
      >
        <Plus size={14} aria-hidden="true" /> {full ? `Limit of ${MAX_BLOCKS} sections reached` : "Add section"}
      </button>
      {open && (
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {BLOCK_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => { addBlock(type); setOpen(false); }}
              className="rounded-lg border border-[#ebe3d7] bg-white px-2.5 py-2 text-left text-[12px] text-[#514638] hover:border-[#8b5a2b] hover:text-[#4a2e1b]"
            >
              {BLOCK_LABELS[type]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Ordered list of the page's sections: select, drag to reorder, show or hide, and add. */
export function SectionList() {
  const blocks = useEditorStore((state) => state.blocks);
  const selectedId = useEditorStore((state) => state.selectedId);
  const selectBlock = useEditorStore((state) => state.selectBlock);
  const moveBlockTo = useEditorStore((state) => state.moveBlockTo);
  const toggleBlock = useEditorStore((state) => state.toggleBlock);
  const { drag, start, onHandleKeyDown, dropSide } = useDragReorder({ group: "section-list", onMove: moveBlockTo });

  return (
    <div>
      <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a06b3b]">Page sections</h3>
      <p className="mt-1 text-[11px] leading-4 text-[#9a8c79]">Drag to reorder. Click text in the preview to edit it.</p>
      <button
        type="button"
        onClick={() => selectBlock(HEADER_ID)}
        aria-current={selectedId === HEADER_ID ? "true" : undefined}
        className={`mt-3 flex h-10 w-full items-center gap-2 rounded-lg border px-2.5 text-left text-[12px] font-medium text-[#514638] ${selectedId === HEADER_ID ? "border-[#8b5a2b] bg-[#fbf8f3]" : "border-[#ebe3d7] bg-white hover:bg-[#fbf8f3]"}`}
      >
        <PanelTop size={14} className="text-[#a06b3b]" aria-hidden="true" /> Header, logo &amp; menu
      </button>
      <ol className="mt-3 space-y-1.5">
        <AnimatePresence mode="popLayout" initial={false}>
          {blocks.map((block, index) => {
            const label = BLOCK_LABELS[block.type];
            const selected = block.id === selectedId;
            return (
              <motion.li
                key={block.id}
                layout={drag ? false : "position"}
                data-sort-group="section-list"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: drag?.from === index ? 0.4 : 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25, ease: ARCHITECTURAL_EASE }}
                className={`relative flex h-10 items-center gap-1 rounded-lg border pl-1 pr-1.5 ${selected ? "border-[#8b5a2b] bg-[#fbf8f3]" : "border-[#ebe3d7] bg-white"}`}
              >
                <DropLine side={dropSide(index, blocks.length)} />
                <DragHandle
                  label={`Move ${label}`}
                  onPointerDown={(event) => start(event, index)}
                  onKeyDown={(event) => onHandleKeyDown(event, index, blocks.length)}
                  className="h-8 w-6 text-[#b3a693] hover:bg-[#f3ece1] hover:text-[#4a2e1b]"
                />
                <button
                  type="button"
                  onClick={() => selectBlock(block.id)}
                  aria-current={selected ? "true" : undefined}
                  className={`h-full min-w-0 flex-1 truncate rounded-md px-1.5 text-left text-[12px] font-medium ${block.visible ? "text-[#514638]" : "text-[#a99c89] line-through decoration-[#d4c5ae]"}`}
                >
                  {label}
                </button>
                <button
                  type="button"
                  onClick={() => toggleBlock(block.id)}
                  className="flex size-6 items-center justify-center rounded text-[#9a8c79] hover:bg-[#f3ece1] hover:text-[#4a2e1b]"
                  aria-label={block.visible ? `Hide ${label}` : `Show ${label}`}
                >
                  {block.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
      {blocks.length === 0 && <p className="mt-3 text-[12px] text-[#8a7d6b]">No sections yet. Add one to start building the page.</p>}
      <AddSection />
    </div>
  );
}
