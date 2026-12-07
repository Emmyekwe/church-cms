"use client";

import { useEffect, useState } from "react";
import { Check, Church, GripVertical, Monitor, Smartphone, Tablet } from "lucide-react";

const HEADLINES = ["Find a place to belong.", "Everyone is welcome here.", "Join us this Sunday at 9."];
const SECTIONS = ["Hero banner", "Service times", "Sermons", "Giving"];

type Phase = "published" | "editing" | "edited";

/** Types a new headline, then publishes it, on a loop. Holds still on the first headline for reduced motion. */
function useHeadlineLoop() {
  const [text, setText] = useState(HEADLINES[0]);
  const [phase, setPhase] = useState<Phase>("published");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));
    (async () => {
      let index = 0;
      await wait(2400);
      while (!cancelled) {
        const current = HEADLINES[index];
        const next = HEADLINES[(index + 1) % HEADLINES.length];
        setPhase("editing");
        for (let length = current.length; length >= 0 && !cancelled; length -= 1) {
          setText(current.slice(0, length));
          await wait(22);
        }
        for (let length = 1; length <= next.length && !cancelled; length += 1) {
          setText(next.slice(0, length));
          await wait(58);
        }
        if (cancelled) return;
        setPhase("edited");
        await wait(1200);
        if (cancelled) return;
        setPhase("published");
        await wait(2800);
        index = (index + 1) % HEADLINES.length;
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { text, phase };
}

export function EditorDemo() {
  const { text, phase } = useHeadlineLoop();
  const editing = phase !== "published";

  return (
    <div role="img" aria-label="The ChurchFlow website editor: a church's headline is rewritten on the page and published" className="overflow-hidden rounded-[22px] border border-white/10 bg-[#241810] shadow-[0_40px_120px_-40px_rgb(0,0,0,0.8)]">
      <div aria-hidden="true">
        <div className="flex h-12 items-center gap-3 border-b border-white/10 px-4">
          <span className="flex gap-1.5"><span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" /></span>
          <span className="hidden text-[12px] text-white/50 sm:inline">Website editor · Home page</span>
          <span className="mx-auto hidden items-center gap-1 rounded-full bg-white/5 p-1 text-white/50 md:flex">
            <span className="rounded-full bg-white/10 p-1.5 text-white"><Monitor size={12} /></span><span className="p-1.5"><Tablet size={12} /></span><span className="p-1.5"><Smartphone size={12} /></span>
          </span>
          <span className={`ml-auto inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-semibold transition-colors duration-300 md:ml-0 ${phase === "edited" ? "bg-[#f2a65a] text-[#1b120c]" : phase === "published" ? "bg-[#9cc78a]/15 text-[#bfe0b1]" : "bg-white/10 text-white/60"}`}>
            {phase === "published" ? <><Check size={13} strokeWidth={3} /> Live</> : "Publish changes"}
          </span>
        </div>

        <div className="grid md:grid-cols-[210px_1fr]">
          <div className="hidden border-r border-white/10 p-4 md:block">
            <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/40">Sections</p>
            <ul className="mt-3 space-y-1.5">
              {SECTIONS.map((section, index) => (
                <li key={section} className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] ${index === 0 ? "bg-white/10 text-white ring-1 ring-[#f2a65a]/60" : "text-white/55"}`}>
                  <GripVertical size={13} className="text-white/30" /> {section}
                </li>
              ))}
            </ul>
          </div>

          <div className="p-3 sm:p-5">
            <div className="site-preview-image relative overflow-hidden rounded-2xl px-5 pb-8 pt-5 text-white sm:px-10 sm:pb-12">
              <div className="flex items-center justify-between border-b border-white/20 pb-3">
                <span className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em]"><Church size={14} /> Grace Community</span>
                <span className="hidden gap-4 text-[11px] text-white/80 sm:flex"><span>Visit</span><span>Sermons</span><span>Give</span></span>
              </div>
              <p className="mt-10 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f6d3a4] sm:mt-14">Sundays at 8:00 &amp; 10:30</p>
              <div className="relative mt-3 w-fit max-w-full">
                {editing && (
                  <span className="absolute -top-11 left-0 flex items-center gap-1 rounded-lg bg-[#1b120c] p-1 text-[11px] text-white shadow-lg">
                    <span className="rounded-md bg-white/10 px-2 py-1 font-semibold">Aa</span>
                    <span className="px-1.5 py-1 text-white/60">48</span>
                    <span className="size-4 rounded-full bg-[#fffaf3]" /><span className="size-4 rounded-full bg-[#f2a65a]" /><span className="mr-1 size-4 rounded-full bg-[#9cc78a]" />
                  </span>
                )}
                <p className={`min-h-[1.1em] rounded-md font-[family-name:var(--font-display)] text-[clamp(1.6rem,4.4vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.03em] ${editing ? "outline-2 outline-offset-6 outline-dashed outline-[#f2a65a]" : ""}`}>
                  {text}
                  {phase === "editing" && <span className="ml-0.5 inline-block h-[0.9em] w-[3px] translate-y-[0.1em] animate-pulse bg-[#f2a65a]" />}
                </p>
              </div>
              <p className="mt-4 max-w-[380px] text-[13px] leading-5 text-white/80">A community growing in faith, rooted in love, and here for every season of life.</p>
              <span className="mt-6 inline-flex rounded-full bg-[#fffaf3] px-4 py-2 text-[12px] font-semibold text-[#3a2516]">Plan your visit</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
