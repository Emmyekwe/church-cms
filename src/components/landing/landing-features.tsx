import type { ReactNode } from "react";
import { Check, GripVertical, PlayCircle } from "lucide-react";
import { SiteRenderer } from "@/components/blocks/site-renderer";
import { ScaledFrame } from "@/components/landing/scaled-frame";
import { SAMPLE_CONTENT } from "@/components/landing/sample-content";
import { bodyLarge, pageWidth, sectionHeading } from "@/components/landing/ui";
import { CHURCH_TEMPLATES } from "@/lib/templates";

function Tile({ title, text, children, className = "" }: { title: string; text: string; children: ReactNode; className?: string }) {
  return (
    <li className={`flex flex-col overflow-hidden rounded-[26px] border border-[#ece2d6] bg-white ${className}`}>
      <div className="p-6 pb-0 sm:p-7 sm:pb-0">
        <h3 className="font-[family-name:var(--font-display)] text-[22px] font-semibold tracking-[-0.02em] text-[#1f1610]">{title}</h3>
        <p className="mt-2 max-w-[460px] text-[15px] leading-[1.6] text-[#5c5047]">{text}</p>
      </div>
      <div className="mt-6 flex flex-1 items-end px-6 pb-6 sm:px-7 sm:pb-7" aria-hidden="true">{children}</div>
    </li>
  );
}

const panel = "w-full rounded-2xl bg-[#f6efe6] p-4 sm:p-5";

function ReorderVisual() {
  const rows = ["Hero banner", "Service times", "Giving"];
  return (
    <div className={`${panel} relative`}>
      <ul className="space-y-2">
        {rows.map((row) => (
          <li key={row} className="flex items-center gap-2.5 rounded-xl bg-white px-3 py-2.5 text-[13px] text-[#5c5047]"><GripVertical size={14} className="text-[#b9a993]" />{row}</li>
        ))}
      </ul>
      <div className="absolute left-10 right-6 top-[54px] flex rotate-[-1.5deg] items-center gap-2.5 rounded-xl bg-white px-3 py-2.5 text-[13px] font-semibold text-[#1f1610] shadow-[0_18px_40px_-16px_rgb(58,37,22,0.45)] ring-2 ring-[#f2a65a]">
        <GripVertical size={14} className="text-[#c97a2e]" /> Sermons
        <span className="ml-auto rounded-full bg-[#fdf0e2] px-2 py-0.5 text-[11px] font-medium text-[#8a4a12]">Moving</span>
      </div>
    </div>
  );
}

function SermonsVisual() {
  return (
    <ul className={`${panel} space-y-2`}>
      {SAMPLE_CONTENT.sermons.map((sermon) => (
        <li key={sermon.id} className="flex items-center gap-3 rounded-xl bg-white px-3 py-2.5">
          <PlayCircle size={18} className="shrink-0 text-[#c97a2e]" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-[#1f1610]">{sermon.title}</span>
            <span className="block truncate text-[12px] text-[#8a7c6e]">{sermon.speaker}</span>
          </span>
          <span className="rounded-full bg-[#eaf3e5] px-2 py-0.5 text-[11px] font-medium text-[#3f6b33]">Live</span>
        </li>
      ))}
    </ul>
  );
}

function PublishVisual() {
  return (
    <div className={`${panel} space-y-2.5`}>
      <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5 text-[13px] text-[#8a7c6e]">
        <span>Unpublished changes</span><span className="rounded-full bg-[#1b120c] px-3 py-1 text-[12px] font-semibold text-white">Publish</span>
      </div>
      <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-[13px] font-medium text-[#3f6b33]">
        <span className="flex size-5 items-center justify-center rounded-full bg-[#5f8a4e] text-white"><Check size={12} strokeWidth={3} /></span>
        Your website is live
      </div>
    </div>
  );
}

function PhoneVisual() {
  const template = CHURCH_TEMPLATES[1];
  return (
    <div className="mx-auto w-full max-w-[260px] rounded-[38px] bg-[#1b120c] p-2.5 shadow-[0_30px_60px_-30px_rgb(27,18,12,0.7)]">
      <div className="overflow-hidden rounded-[30px] bg-white">
        <ScaledFrame width={390} height={760}>
          <SiteRenderer name={template.name} design={{ theme: template.themeConfig, blocks: template.defaultBlocks }} content={SAMPLE_CONTENT} />
        </ScaledFrame>
      </div>
    </div>
  );
}

export function LandingFeatures() {
  return (
    <section id="features" className="scroll-mt-6 bg-[#fbf8f4] pb-24 pt-44 sm:pt-64 lg:pb-32">
      <div className={pageWidth}>
        <div className="grid gap-5 lg:grid-cols-2 lg:items-end">
          <h2 className={`${sectionHeading} max-w-[560px] text-[#1f1610]`}>Everything a church website needs</h2>
          <p className={`${bodyLarge} max-w-[460px] text-[#5c5047] lg:justify-self-end`}>
            Built around how churches actually work: a Sunday to prepare for, a message to share, and new people to welcome.
          </p>
        </div>
        <ul className="mt-12 grid gap-4 lg:grid-cols-3">
          <Tile className="lg:col-span-2" title="Edit right on the page" text="Click any heading to rewrite it. Drag sections into a new order, pick fonts and colours, and see exactly what visitors will see.">
            <ReorderVisual />
          </Tile>
          <Tile className="lg:row-span-2" title="Made for phones" text="Most visitors find you on a phone. Every page fits the screen, and you can preview phone sizes while you edit.">
            <PhoneVisual />
          </Tile>
          <Tile title="Sermons and events, always current" text="Add them in your dashboard and they show on your website straight away.">
            <SermonsVisual />
          </Tile>
          <Tile title="Publish when you're ready" text="Work on a draft for as long as you like. One click puts it live.">
            <PublishVisual />
          </Tile>
        </ul>
      </div>
    </section>
  );
}
