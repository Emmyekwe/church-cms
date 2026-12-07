"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { SiteRenderer } from "@/components/blocks/site-renderer";
import { SAMPLE_CONTENT } from "@/components/landing/sample-content";
import type { ChurchTemplate } from "@/types/cms";

/**
 * A full-page look at a template with example sermons and events, in a native modal dialog
 * (focus trapping, Escape and focus return come from <dialog>). The page itself is a picture: inert, but scrollable.
 */
export function TemplatePreviewModal({ template, onClose }: { template: ChurchTemplate | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (template && !element.open) element.showModal();
    if (!template && element.open) element.close();
  }, [template]);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
      aria-labelledby="template-preview-title"
      className="m-auto h-[min(92vh,900px)] w-[min(1180px,calc(100vw-24px))] max-w-none overflow-hidden rounded-3xl bg-[#fbf8f4] p-0 shadow-[0_40px_120px_-40px_rgb(0,0,0,0.6)] backdrop:bg-[#120b07]/60 backdrop:backdrop-blur-[2px]"
    >
      {template && (
        <div className="flex h-full flex-col">
          <header className="flex items-center justify-between gap-4 border-b border-[#e8ded1] bg-white px-5 py-4 sm:px-6">
            <div className="min-w-0">
              <h2 id="template-preview-title" className="truncate font-display text-[19px] text-[#1f1610]">{template.name}</h2>
              <p className="mt-0.5 text-[13px] text-[#6b5f55]">{template.category} · shown with example sermons and events</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              autoFocus
              className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#e8ded1] text-[#3f342b] transition-colors hover:bg-[#f4ede4] focus-visible:outline-2 focus-visible:outline-[#c97a2e]"
            >
              <X size={17} aria-hidden="true" />
              <span className="sr-only">Close preview</span>
            </button>
          </header>
          <div className="flex-1 overflow-y-auto">
            <div inert>
              <SiteRenderer name={template.name} design={{ theme: template.themeConfig, blocks: template.defaultBlocks }} content={SAMPLE_CONTENT} />
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
