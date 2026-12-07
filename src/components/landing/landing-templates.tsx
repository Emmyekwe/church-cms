import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteRenderer } from "@/components/blocks/site-renderer";
import { SAMPLE_CONTENT } from "@/components/landing/sample-content";
import { ScaledFrame } from "@/components/landing/scaled-frame";
import { bodyLarge, pageWidth, sectionHeading } from "@/components/landing/ui";
import { CHURCH_TEMPLATES } from "@/lib/templates";

/** The three real templates, drawn by the same renderer as live church sites. Each card starts sign-up with it. */
export function LandingTemplates() {
  return (
    <section id="templates" className="scroll-mt-6 border-t border-[#ece2d6] bg-[#f4ede4] py-24 lg:py-32">
      <div className={pageWidth}>
        <div className="grid gap-5 lg:grid-cols-2 lg:items-end">
          <h2 className={`${sectionHeading} max-w-[560px] text-[#1f1610]`}>Start from a design made for churches</h2>
          <p className={`${bodyLarge} max-w-[460px] text-[#5c5047] lg:justify-self-end`}>
            Pick one when you sign up, then make it your own. Any template can have service times, sermons, events, ministries and giving.
          </p>
        </div>
        <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CHURCH_TEMPLATES.map((template) => (
            // The whole card is clickable through the link's stretched ::after.
            <li key={template.id} className="group relative flex flex-col rounded-[26px] border border-[#e6dacb] bg-white p-3 transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-36px_rgb(58,37,22,0.5)] motion-reduce:hover:translate-y-0">
              <div className="overflow-hidden rounded-[18px] border border-[#efe6db]">
                <ScaledFrame>
                  <SiteRenderer name={template.name} design={{ theme: template.themeConfig, blocks: template.defaultBlocks }} content={SAMPLE_CONTENT} />
                </ScaledFrame>
              </div>
              <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-[family-name:var(--font-display)] text-[21px] font-semibold tracking-[-0.02em] text-[#1f1610]">{template.name}</h3>
                  <span className="rounded-full bg-[#f6efe6] px-2.5 py-1 text-[12px] font-medium text-[#7a5532]">{template.category}</span>
                </div>
                <p className="mt-2 flex-1 text-[15px] leading-[1.6] text-[#5c5047]">{template.description}</p>
                <div className="mt-5 flex items-center justify-between">
                  <span className="flex -space-x-1.5" aria-hidden="true">
                    {[template.themeConfig.primaryColor, template.themeConfig.accentColor, template.themeConfig.surfaceColor].map((color) => (
                      <span key={color} className="size-5 rounded-full border-2 border-white" style={{ backgroundColor: color }} />
                    ))}
                  </span>
                  <Link
                    href={`/sign-up?template=${template.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full text-[14px] font-semibold text-[#1f1610] after:absolute after:inset-0 after:rounded-[26px] after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c97a2e]"
                  >
                    Use this template<span className="sr-only">: {template.name}</span>
                    <span className="flex size-8 items-center justify-center rounded-full bg-[#1b120c] text-white transition-colors group-hover:bg-[#f2a65a] group-hover:text-[#1b120c]"><ArrowUpRight aria-hidden="true" size={15} /></span>
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
