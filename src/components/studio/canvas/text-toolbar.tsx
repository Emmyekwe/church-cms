"use client";

import { useEffect, useLayoutEffect, useState, type MouseEvent } from "react";
import { AArrowDown, AArrowUp, RotateCcw } from "lucide-react";
import { textSelector } from "@/components/studio/canvas/editable-text";
import { TextColorPicker } from "@/components/studio/canvas/text-color-picker";
import { FONT_IDS, HEADER_ID, TEXT_SIZE_STEPS, type TextStyle } from "@/lib/site/schema";
import { FONTS } from "@/lib/site/theme";
import { useEditorStore } from "@/store/useEditorStore";

const TOOLBAR_HEIGHT = 40;
const GAP = 8;
const EMPTY_STYLE: TextStyle = { font: null, size: null, color: null };

/** Keeps the caret in the text being edited when a toolbar button is pressed. */
const keepFocus = (event: MouseEvent) => event.preventDefault();

function useActiveStyle() {
  return useEditorStore((state) => {
    const active = state.activeText;
    if (!active) return EMPTY_STYLE;
    const styles = active.scopeId === HEADER_ID ? state.theme.header.textStyles : state.blocks.find((block) => block.id === active.scopeId)?.textStyles;
    return styles?.[active.path] ?? EMPTY_STYLE;
  });
}

/** Screen position for the toolbar: above the active text, or below it when there is no room. */
function useToolbarPosition() {
  const active = useEditorStore((state) => state.activeText);
  const design = useEditorStore((state) => state.blocks);
  const theme = useEditorStore((state) => state.theme);
  const viewport = useEditorStore((state) => state.viewport);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    // With no active text the toolbar renders nothing, so a stale position is never shown.
    if (!active) return;
    const place = () => {
      const element = document.querySelector(textSelector(active.scopeId, active.path));
      if (!element) { setPosition(null); return; }
      const rect = element.getBoundingClientRect();
      const above = rect.top - TOOLBAR_HEIGHT - GAP;
      setPosition({
        top: above > 64 ? above : rect.bottom + GAP,
        left: Math.max(8, Math.min(rect.left, window.innerWidth - 420)),
      });
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [active, design, theme, viewport]);

  return position;
}

/** Floating font, size and color controls for the text being edited on the canvas. */
export function TextToolbar() {
  const active = useEditorStore((state) => state.activeText);
  const setTextStyle = useEditorStore((state) => state.setTextStyle);
  const setActiveText = useEditorStore((state) => state.setActiveText);

  // Pressing anywhere other than editable text or this toolbar closes it.
  useEffect(() => {
    if (!active) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target?.closest("[data-text-scope], [data-text-toolbar]")) setActiveText(null);
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [active, setActiveText]);
  const style = useActiveStyle();
  const position = useToolbarPosition();
  if (!active || !position) return null;

  const update = (patch: Partial<TextStyle> | null) => setTextStyle(active.scopeId, active.path, patch);
  const size = style.size ?? 1;
  const stepIndex = TEXT_SIZE_STEPS.findIndex((step) => step >= size - 0.001);
  const current = stepIndex === -1 ? TEXT_SIZE_STEPS.length - 1 : stepIndex;
  const setSize = (index: number) => {
    const next = TEXT_SIZE_STEPS[Math.max(0, Math.min(TEXT_SIZE_STEPS.length - 1, index))];
    update({ size: next === 1 ? null : next });
  };
  const hasOverrides = style.font !== null || style.size !== null || style.color !== null;
  const button = "flex size-8 items-center justify-center rounded-md text-[#514638] hover:bg-[#f3ece1] disabled:opacity-35";

  return (
    <div
      role="toolbar"
      aria-label="Text style"
      data-text-toolbar
      className="fixed z-50 flex h-10 items-center gap-1 rounded-lg border border-[#e2d7c5] bg-white px-1.5 font-sans shadow-[0_8px_30px_rgb(74,46,27,0.16)]"
      style={{ top: position.top, left: position.left }}
      onKeyDown={(event) => { if (event.key === "Escape") setActiveText(null); }}
    >
      <label className="sr-only" htmlFor="text-toolbar-font">Font</label>
      <select
        id="text-toolbar-font"
        value={style.font ?? ""}
        onChange={(event) => {
          const font = FONT_IDS.find((id) => id === event.target.value) ?? null;
          update({ font });
        }}
        className="h-8 max-w-[150px] rounded-md border border-[#e2d7c5] bg-white px-2 text-[12px] text-[#392719] outline-none focus:border-[#8b5a2b]"
      >
        <option value="">Theme font</option>
        {(["Serif", "Sans serif"] as const).map((category) => (
          <optgroup key={category} label={category}>
            {FONT_IDS.filter((id) => FONTS[id].category === category).map((id) => <option key={id} value={id}>{FONTS[id].label}</option>)}
          </optgroup>
        ))}
      </select>

      <span className="mx-0.5 h-5 w-px bg-[#e2d7c5]" aria-hidden="true" />
      <button type="button" onMouseDown={keepFocus} onClick={() => setSize(current - 1)} disabled={current === 0} className={button} aria-label="Smaller text" title="Smaller"><AArrowDown size={16} /></button>
      <span className="w-11 text-center text-[11px] tabular-nums text-[#766b5d]" aria-live="polite">{Math.round(size * 100)}%</span>
      <button type="button" onMouseDown={keepFocus} onClick={() => setSize(current + 1)} disabled={current === TEXT_SIZE_STEPS.length - 1} className={button} aria-label="Larger text" title="Larger"><AArrowUp size={16} /></button>

      <span className="mx-0.5 h-5 w-px bg-[#e2d7c5]" aria-hidden="true" />
      <TextColorPicker value={style.color} onChange={(color) => update({ color })} keepFocus={keepFocus} />

      {hasOverrides && (
        <>
          <span className="mx-0.5 h-5 w-px bg-[#e2d7c5]" aria-hidden="true" />
          <button type="button" onMouseDown={keepFocus} onClick={() => update(null)} className={button} aria-label="Reset text style" title="Reset to theme style"><RotateCcw size={14} /></button>
        </>
      )}
    </div>
  );
}
