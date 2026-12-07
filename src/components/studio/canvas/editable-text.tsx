"use client";

import { useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from "react";
import type { TextSlotProps } from "@/components/blocks/kit";
import { textStyleCss } from "@/lib/site/theme";
import { useEditorStore } from "@/store/useEditorStore";

function placeCaretAtEnd(element: HTMLElement) {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.selectNodeContents(element);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
}

/** Attribute selector for the editable element of a text, used by the floating text toolbar to find it. */
export function textSelector(scopeId: string, path: string) {
  return `[data-text-scope="${CSS.escape(scopeId)}"][data-text-path="${CSS.escape(path)}"]`;
}

/**
 * Text that is edited in place on the studio canvas. The DOM owns the text while it has focus;
 * React only writes it when the value changes from elsewhere (undo, the inspector), so the caret never jumps.
 * Style overrides sit on the inner editable span, so size multipliers are relative to the element's default.
 */
export function EditableText({ scope, path, value, as = "span", className = "", placeholder, multiline, maxLength }: TextSlotProps) {
  const ref = useRef<HTMLSpanElement>(null);
  // Rendered once as children; afterwards the effect below keeps the DOM in sync.
  const [initialValue] = useState(value);
  const setText = useEditorStore((state) => state.setText);
  const selectBlock = useEditorStore((state) => state.selectBlock);
  const setActiveText = useEditorStore((state) => state.setActiveText);
  const active = useEditorStore((state) => state.activeText?.scopeId === scope.id && state.activeText.path === path);

  useLayoutEffect(() => {
    const element = ref.current;
    if (element && document.activeElement !== element && element.textContent !== value) element.textContent = value;
  }, [value]);

  const onInput = (event: FormEvent<HTMLSpanElement>) => {
    const element = event.currentTarget;
    let text = element.textContent ?? "";
    if (!multiline) text = text.replace(/\n/g, " ");
    if (text.length > maxLength) {
      text = text.slice(0, maxLength);
      element.textContent = text;
      placeCaretAtEnd(element);
    }
    setText(scope.id, path, text);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if ((event.key === "Enter" && !multiline) || event.key === "Escape") {
      event.preventDefault();
      event.currentTarget.blur();
      if (event.key === "Escape") setActiveText(null);
    }
  };

  const Tag = as;
  return (
    <Tag className={`${multiline ? "whitespace-pre-line" : ""} ${className}`}>
      <span
        ref={ref}
        data-text-scope={scope.id}
        data-text-path={path}
        contentEditable="plaintext-only"
        suppressContentEditableWarning
        role="textbox"
        aria-label={placeholder}
        aria-multiline={multiline || undefined}
        data-placeholder={placeholder}
        spellCheck
        style={textStyleCss(scope.textStyles[path])}
        className={`studio-editable ${active ? "studio-active" : ""} ${value ? "" : "studio-empty"}`}
        onFocus={() => { selectBlock(scope.id); setActiveText({ scopeId: scope.id, path }); }}
        onInput={onInput}
        onKeyDown={onKeyDown}
        // Drop any stray formatting the browser inserted and show the stored value.
        onBlur={(event) => { if (event.currentTarget.textContent !== value) event.currentTarget.textContent = value; }}
        onClick={(event: MouseEvent) => event.stopPropagation()}
      >
        {initialValue}
      </span>
    </Tag>
  );
}
