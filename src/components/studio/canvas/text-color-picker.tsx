"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Ban, ChevronDown } from "lucide-react";
import { useEditorStore } from "@/store/useEditorStore";

const FIXED_SWATCHES = ["#FFFFFF", "#1C130C"];

/** Color button for the text toolbar: theme colors, white and near-black, a custom color, or the default. */
export function TextColorPicker({ value, onChange, keepFocus }: { value: string | null; onChange: (color: string | null) => void; keepFocus: (event: MouseEvent) => void }) {
  const [open, setOpen] = useState(false);
  const theme = useEditorStore((state) => state.theme);
  const rootRef = useRef<HTMLDivElement>(null);
  const swatches = [...new Set([theme.primaryColor, theme.accentColor, theme.textColor, theme.surfaceColor, theme.backgroundColor, ...FIXED_SWATCHES].map((color) => color.toUpperCase()))];

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => { if (!rootRef.current?.contains(event.target instanceof Node ? event.target : null)) setOpen(false); };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onMouseDown={keepFocus}
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label="Text color"
        title="Text color"
        className="flex h-8 items-center gap-1 rounded-md px-1.5 text-[#514638] hover:bg-[#f3ece1]"
      >
        <span className="flex size-5 items-center justify-center rounded border border-[#e2d7c5] text-[11px] font-bold" style={{ background: value ?? "transparent", color: value ? undefined : "#514638" }}>
          {value ? "" : "A"}
        </span>
        <ChevronDown size={12} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-10 mt-1.5 w-[188px] rounded-lg border border-[#e2d7c5] bg-white p-2.5 shadow-[0_8px_30px_rgb(74,46,27,0.16)]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#a06b3b]">Text color</p>
          <div className="mt-2 grid grid-cols-7 gap-1.5">
            {swatches.map((color) => (
              <button
                key={color}
                type="button"
                onMouseDown={keepFocus}
                onClick={() => { onChange(color); setOpen(false); }}
                aria-label={`Use ${color}`}
                aria-pressed={value?.toUpperCase() === color}
                className={`size-5 rounded-full border ${value?.toUpperCase() === color ? "border-[#4a2e1b] ring-2 ring-[#a06b3b]/40" : "border-[#d9cdbb]"}`}
                style={{ background: color }}
              />
            ))}
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <label htmlFor="text-toolbar-custom-color" className="text-[11px] text-[#514638]">Custom</label>
            <input
              id="text-toolbar-custom-color"
              type="color"
              value={value ?? theme.textColor}
              onChange={(event) => onChange(event.target.value.toUpperCase())}
              className="h-7 w-10 cursor-pointer rounded border border-[#e2d7c5] bg-white p-0.5"
            />
            <button
              type="button"
              onMouseDown={keepFocus}
              onClick={() => { onChange(null); setOpen(false); }}
              className="ml-auto flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] text-[#766b5d] hover:bg-[#f3ece1]"
            >
              <Ban size={11} aria-hidden="true" /> Default
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
