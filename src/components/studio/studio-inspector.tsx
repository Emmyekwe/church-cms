"use client";

import { Eye, EyeOff, Trash2 } from "lucide-react";
import { BlockFields } from "@/components/studio/block-fields";
import { HeaderFields } from "@/components/studio/header/header-fields";
import { BLOCK_LABELS, HEADER_ID } from "@/lib/site/schema";
import { useEditorStore } from "@/store/useEditorStore";

/** Settings for the selected section. Rendered in the right pane on wide screens and in the sidebar's Edit tab otherwise. */
export function SelectedBlockEditor() {
  const headerSelected = useEditorStore((state) => state.selectedId === HEADER_ID);
  return headerSelected ? <HeaderFields /> : <BlockEditor />;
}

function BlockEditor() {
  const block = useEditorStore((state) => state.blocks.find((item) => item.id === state.selectedId));
  const toggleBlock = useEditorStore((state) => state.toggleBlock);
  const removeBlock = useEditorStore((state) => state.removeBlock);

  if (!block) {
    return <p className="text-[12px] leading-5 text-[#807265]">Select a section in the preview or the section list to edit it.</p>;
  }

  const label = BLOCK_LABELS[block.type];
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <h3 className="truncate text-[14px] font-semibold text-[#1f1610]">{label}</h3>
        <div className="flex shrink-0 gap-1">
          <button type="button" onClick={() => toggleBlock(block.id)} className="flex h-7 items-center gap-1 rounded-md px-2 text-[11px] text-[#6b5f55] hover:bg-[#f4ede4] hover:text-[#1b120c]">
            {block.visible ? <><EyeOff size={12} aria-hidden="true" /> Hide</> : <><Eye size={12} aria-hidden="true" /> Show</>}
          </button>
          <button
            type="button"
            onClick={() => removeBlock(block.id)}
            aria-label={`Delete ${label} section`}
            title="Delete section (Undo brings it back)"
            className="flex size-7 items-center justify-center rounded-md text-[#8f8174] hover:bg-[#fbf1ec] hover:text-[#8f3a26]"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
      {!block.visible && <p className="mt-2 rounded-md bg-[#f4ede4] px-2.5 py-1.5 text-[11px] text-[#6b5f55]">Hidden from visitors.</p>}
      <div className="mt-4">
        <BlockFields block={block} />
      </div>
    </div>
  );
}

/** Right pane on wide screens. */
export function StudioInspector() {
  return (
    <aside aria-label="Section settings" className="hidden w-[300px] shrink-0 overflow-y-auto border-l border-[#e8ded1] bg-white p-4 lg:block">
      <SelectedBlockEditor />
    </aside>
  );
}
