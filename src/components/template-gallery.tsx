"use client";

import { motion } from "motion/react";
import { Check, Eye } from "lucide-react";
import { useState } from "react";
import { StaggerCard, StaggerGrid } from "@/components/motion/primitives";
import { CHURCH_TEMPLATES } from "@/lib/templates";
import type { ChurchTemplate } from "@/types/cms";
import { TemplatePreviewModal } from "@/components/template-preview-modal";

export function TemplateGallery() {
  const [selected, setSelected] = useState<ChurchTemplate>(CHURCH_TEMPLATES[0]);
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <div className="mx-auto max-w-[1320px] px-5 py-8 sm:px-8">
      <header className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8b5a2b]">Website foundations</p>
          <h1 className="mt-2 font-serif text-3xl tracking-[-0.03em] text-[#24150c]">A good place to begin.</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#6b5b4b]">Choose a thoughtfully prepared church website, then make it your own in the studio.</p>
        </div>
        <span className="w-fit rounded-full border border-[#e2d7c5] bg-white px-3 py-1.5 text-[10px] text-[#766b5d]">3 curated templates</span>
      </header>

      <StaggerGrid className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {CHURCH_TEMPLATES.map((template) => {
          const isSelected = selected.id === template.id;
          const previewStyle = template.id === "grace-cathedral" ? "grace-preview" : template.id === "citylight-fellowship" ? "citylight-preview" : "harvest-preview";

          return (
            <StaggerCard key={template.id} className="rounded-xl">
              <article className={`overflow-hidden rounded-xl border bg-white ${isSelected ? "border-[#a06b3b]" : "border-[#e2d7c5]"}`}>
                <button onClick={() => setSelected(template)} className="block w-full text-left" aria-pressed={isSelected}>
                  <div className={`relative h-48 overflow-hidden ${previewStyle}`}>
                    <div className="absolute inset-x-0 top-0 flex h-11 items-center justify-between border-b border-white/15 px-4 text-white">
                      <span className="text-[8px] font-semibold uppercase tracking-[0.14em]">{template.name}</span>
                      <span className="text-[8px] text-white/80">{template.category}</span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <p className="mb-2 text-[8px] uppercase tracking-[0.17em] text-[#f1d39f]">Sunday worship</p>
                      <h2 className="max-w-[360px] font-serif text-2xl leading-tight tracking-[-0.03em]">{template.previewTagline}</h2>
                    </div>
                  </div>
                </button>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold tracking-[-0.02em] text-[#24150c]">{template.name}</h3>
                      <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.1em] text-[#8b5a2b]">{template.category}</p>
                    </div>
                    {isSelected && <span className="flex size-6 items-center justify-center rounded-full bg-[#f3ece1] text-[#8b5a2b]" aria-label="Selected"><Check size={13} /></span>}
                  </div>
                  <p className="mt-3 min-h-10 text-[11px] leading-5 text-[#6b5b4b]">{template.description}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-[#eee6da] pt-4">
                    <div className="flex gap-1.5" aria-label="Template colors">
                      {[template.themeConfig.primaryColor, template.themeConfig.accentColor, template.themeConfig.backgroundColor].map((color) => (
                        <span key={color} className="size-4 rounded-full border border-black/10" style={{ backgroundColor: color }} />
                      ))}
                      <span className="ml-1 text-[9px] text-[#8a7b6c]">{template.themeConfig.fontPairing.replace("-", " ")}</span>
                    </div>
                    <motion.button
                      whileTap={{ scale: 0.985 }}
                      onClick={() => { setSelected(template); setPreviewOpen(true); }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e2d7c5] px-3 text-[10px] font-semibold text-[#4a2e1b] hover:bg-[#f3ece1]"
                    >
                      <Eye size={12} /> Preview
                    </motion.button>
                  </div>
                </div>
              </article>
            </StaggerCard>
          );
        })}
      </StaggerGrid>

      <div className="mt-7 flex flex-col items-start justify-between gap-3 rounded-xl border border-[#e2d7c5] bg-[#f3ece1] p-4 sm:flex-row sm:items-center sm:px-5">
        <p className="text-xs text-[#6b5b4b]">
          <strong className="text-[#392719]">{selected.name}</strong> selected. Preview it across devices.
          <span className="mt-1 block text-[10px] text-[#8a7b6c]">Applying a template to your site isn&apos;t available yet.</span>
        </p>
        <button disabled className="h-10 cursor-not-allowed rounded-lg bg-[#4a2e1b] px-4 text-[11px] font-semibold text-white/60">
          Apply template
        </button>
      </div>

      <TemplatePreviewModal
        template={selected}
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
      />
    </div>
  );
}
