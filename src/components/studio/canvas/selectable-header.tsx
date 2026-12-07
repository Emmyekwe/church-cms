"use client";

import type { ReactNode } from "react";
import { useCounterScale } from "@/components/studio/canvas/canvas-scale";
import { HEADER_ID } from "@/lib/site/schema";
import { useEditorStore } from "@/store/useEditorStore";

/** The site header on the canvas: click to edit the logo, name and menu in the inspector. */
export function SelectableHeader({ children }: { children: ReactNode }) {
  const selected = useEditorStore((state) => state.selectedId === HEADER_ID);
  const selectBlock = useEditorStore((state) => state.selectBlock);
  const setActiveText = useEditorStore((state) => state.setActiveText);
  const labelStyle = useCounterScale("top right");

  return (
    // The outline goes on the <header> itself: a header over the hero is absolutely positioned, so this wrapper has no height.
    <div
      onClick={() => { selectBlock(HEADER_ID); setActiveText(null); }}
      className={`relative z-30 [&>header]:outline-offset-[-3px] ${selected ? "[&>header]:outline-3 [&>header]:outline-[#c97a2e]" : "[&>header]:cursor-pointer [&>header:hover]:outline-3 [&>header:hover]:outline-[#c97a2e]/45"}`}
    >
      {children}
      {selected && (
        <span className="pointer-events-none absolute right-3 top-full z-40 mt-1" style={labelStyle}>
          <span className="block rounded-md bg-[#a1561a] px-2.5 py-1 font-sans text-[12px] font-semibold text-white">Header</span>
        </span>
      )}
    </div>
  );
}
