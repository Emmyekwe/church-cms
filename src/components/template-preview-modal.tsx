"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Check, ChevronLeft, Monitor, Smartphone, Tablet, X } from "lucide-react";
import { ActiveTabPill } from "@/components/motion/primitives";
import type { ChurchTemplate, PageBlock } from "@/types/cms";

type Viewport = "desktop" | "tablet" | "mobile";
const widths: Record<Viewport, string> = { desktop: "100%", tablet: "768px", mobile: "390px" };
const viewportModes: { id: Viewport; label: string; Icon: typeof Monitor }[] = [
  { id: "desktop", label: "Desktop", Icon: Monitor },
  { id: "tablet", label: "Tablet", Icon: Tablet },
  { id: "mobile", label: "Mobile", Icon: Smartphone },
];

function getBlock(template: ChurchTemplate, type: PageBlock["type"]) {
  return template.defaultBlocks.find((block) => block.type === type);
}

function getTextProp(block: PageBlock | undefined, key: string, fallback: string) {
  const props: Record<string, unknown> | undefined = block?.props;
  const value = props?.[key];
  return typeof value === "string" ? value : fallback;
}

function PreviewSite({ template, viewport }: { template: ChurchTemplate; viewport: Viewport }) {
  const hero = getBlock(template, "HeroBanner");
  const headerStyle = template.themeConfig.headerStyle === "centered" ? "justify-center" : "justify-between";
  const headline = getTextProp(hero, "headline", template.previewTagline);

  return (
    <div className="overflow-hidden rounded-lg border border-[#e2d7c5] bg-white text-[#24150c]" style={{ borderRadius: template.themeConfig.borderRadius === "xl" ? 16 : template.themeConfig.borderRadius === "none" ? 0 : 8 }}>
      <div className={`flex h-12 items-center ${headerStyle} px-4 text-white`} style={{ backgroundColor: template.themeConfig.primaryColor }}>
        <span className="text-[9px] font-semibold uppercase tracking-[0.13em]">{template.name}</span>
        {viewport !== "mobile" && <nav className="flex gap-4 text-[8px] text-white/80"><span>About</span><span>Ministries</span><span>Sermons</span><span>Give</span></nav>}
        <span className="rounded-full border border-white/50 px-2.5 py-1 text-[7px]">Plan a visit</span>
      </div>
      <section className={`template-preview ${template.id === "grace-cathedral" ? "grace-preview" : template.id === "citylight-fellowship" ? "citylight-preview" : "harvest-preview"} flex min-h-[300px] flex-col justify-end px-7 py-8 text-white sm:px-10`}>
        <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-[#f1d39f]">{getTextProp(hero, "eyebrow", "WELCOME HOME")}</p>
        <h2 className="mt-3 max-w-[560px] font-serif text-[clamp(1.7rem,4vw,3rem)] leading-[1.05] tracking-[-0.035em]">{headline}</h2>
        <p className="mt-3 max-w-[500px] text-[10px] leading-5 text-white/80">{getTextProp(hero, "subheadline", template.description)}</p>
        <span className="mt-5 w-fit rounded-full bg-[#fffaf3] px-4 py-2 text-[8px] font-semibold" style={{ color: template.themeConfig.primaryColor }}>{getTextProp(hero, "primaryCtaLabel", "Plan a visit")}</span>
      </section>
      <div className="grid gap-2 p-4 sm:grid-cols-3">
        {template.defaultBlocks.filter((block) => block.type !== "HeroBanner").map((block) => (
          <div key={block.id} className="rounded-md border border-[#e2d7c5] px-3 py-3">
            <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-[#8b5a2b]">{block.type.replace(/([A-Z])/g, " $1").trim()}</p>
            <p className="mt-1 text-[9px] text-[#5b4b3b]">{getTextProp(block, "heading", "Church community")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TemplatePreviewModal({
  template,
  open,
  onClose,
}: {
  template: ChurchTemplate;
  open: boolean;
  onClose: () => void;
}) {
  const [viewport, setViewport] = useState<Viewport>("desktop");

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24150c]/55 p-3 backdrop-blur-[2px] sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="template-preview-title"
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.99 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-h-[92vh] w-full max-w-[1100px] flex-col overflow-hidden rounded-xl border border-[#e2d7c5] bg-[#faf7f2] shadow-[0_8px_30px_rgb(74,46,27,0.06)]"
          >
            <header className="flex items-center justify-between border-b border-[#e2d7c5] bg-white px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3">
                <button onClick={onClose} className="flex size-8 items-center justify-center rounded-lg border border-[#e2d7c5] text-[#6b5b4b] hover:bg-[#f3ece1]" aria-label="Close preview"><ChevronLeft size={15} /></button>
                <div><h2 id="template-preview-title" className="text-sm font-semibold text-[#24150c]">{template.name}</h2><p className="mt-0.5 text-[9px] text-[#766b5d]">{template.category} · Live preview</p></div>
              </div>
              <div className="flex items-center gap-1 rounded-full border border-[#e2d7c5] bg-[#faf7f2] p-1">
                {viewportModes.map(({ id, label, Icon }) => (
                  <button key={id} onClick={() => setViewport(id)} aria-label={`${label} preview`} aria-pressed={viewport === id} className={`relative z-10 flex size-8 items-center justify-center rounded-full ${viewport === id ? "text-white" : "text-[#6b5b4b]"}`}>
                    {viewport === id && <ActiveTabPill layoutId="template-preview-viewport" />}
                    <Icon size={14} />
                  </button>
                ))}
              </div>
              <button onClick={onClose} className="hidden size-8 items-center justify-center rounded-lg text-[#6b5b4b] hover:bg-[#f3ece1] sm:flex" aria-label="Close preview"><X size={15} /></button>
            </header>

            <div className="overflow-auto p-4 sm:p-7">
              <motion.div layout animate={{ width: widths[viewport] }} transition={{ width: { type: "spring", stiffness: 320, damping: 32 } }} className="mx-auto max-w-full">
                <PreviewSite template={template} viewport={viewport} />
              </motion.div>
            </div>
            <footer className="flex flex-col items-start justify-between gap-3 border-t border-[#e2d7c5] bg-white px-4 py-3 sm:flex-row sm:items-center sm:px-6">
              <p className="text-[10px] text-[#766b5d]"><Check size={12} className="mr-1 inline text-[#8b5a2b]" />This preview uses the template&apos;s starter sections and colors.</p>
              <button disabled title="Applying a template to your site isn't available yet" className="h-9 cursor-not-allowed rounded-lg bg-[#4a2e1b] px-4 text-[10px] font-semibold text-white/60">Apply template</button>
            </footer>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
