"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Maximize2, PanelsTopLeft } from "lucide-react";
import { SiteRenderer } from "@/components/blocks/site-renderer";
import { SAMPLE_CONTENT } from "@/components/landing/sample-content";
import { ScaledFrame } from "@/components/landing/scaled-frame";
import { TemplatePreviewModal } from "@/components/template-preview-modal";
import { CHURCH_TEMPLATES } from "@/lib/templates";
import type { ChurchTemplate } from "@/types/cms";

/** The starting designs, drawn by the real site renderer. `currentTemplateId` marks the one this church's site began from. */
export function TemplateGallery({ currentTemplateId }: { currentTemplateId: string | null }) {
  const [preview, setPreview] = useState<ChurchTemplate | null>(null);
  const current = CHURCH_TEMPLATES.find((template) => template.id === currentTemplateId);

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-8 sm:px-8">
      <div className="flex flex-col gap-5 rounded-3xl bg-[#f4ede4] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <p className="max-w-[620px] text-[15px] leading-[1.65] text-[#5c5047]">
          {current ? <>Your website started from <strong className="font-semibold text-[#1f1610]">{current.name}</strong>. </> : null}
          Every church site begins from one of these designs. To change your colours, fonts and sections, use the Theme and Sections tabs in the website editor.
        </p>
        <Link href="/dashboard/studio" className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#1b120c] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#2e2018]">
          <PanelsTopLeft size={15} aria-hidden="true" /> Open website editor
        </Link>
      </div>

      <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {CHURCH_TEMPLATES.map((template) => {
          const isCurrent = template.id === currentTemplateId;
          return (
            <li key={template.id} className={`flex flex-col rounded-3xl border bg-white p-3 ${isCurrent ? "border-[#c97a2e] ring-4 ring-[#f2a65a]/20" : "border-[#e8ded1]"}`}>
              <div className="relative overflow-hidden rounded-2xl border border-[#efe7dc]">
                <ScaledFrame>
                  <SiteRenderer name={template.name} design={{ theme: template.themeConfig, blocks: template.defaultBlocks }} content={SAMPLE_CONTENT} />
                </ScaledFrame>
                {isCurrent && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#1b120c] px-3 py-1.5 text-[12px] font-semibold text-white">
                    <Check size={13} strokeWidth={3} className="text-[#f2a65a]" aria-hidden="true" /> Your website started here
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                  <h2 className="font-display text-[20px] text-[#1f1610]">{template.name}</h2>
                  <span className="shrink-0 rounded-full bg-[#f4ede4] px-2.5 py-1 text-[12px] font-medium text-[#7a4a1f]">{template.category}</span>
                </div>
                <p className="mt-2 flex-1 text-[14px] leading-[1.6] text-[#5c5047]">{template.description}</p>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <span className="flex -space-x-1.5" aria-hidden="true">
                    {[template.themeConfig.primaryColor, template.themeConfig.accentColor, template.themeConfig.surfaceColor].map((color) => (
                      <span key={color} className="size-5 rounded-full border-2 border-white" style={{ backgroundColor: color }} />
                    ))}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreview(template)}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-[#e8ded1] px-4 text-[13px] font-semibold text-[#1b120c] transition-colors hover:bg-[#f4ede4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a2e]"
                  >
                    <Maximize2 size={14} aria-hidden="true" /> Preview<span className="sr-only"> {template.name}</span>
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <TemplatePreviewModal template={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
