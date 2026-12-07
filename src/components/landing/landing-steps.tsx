import Link from "next/link";
import { ArrowRight, Church } from "lucide-react";
import { darkCta, displayHeading, pageWidth, sectionHeading } from "@/components/landing/ui";

const STEPS = [
  { title: "Create your account", text: "Tell us your church's name and pick a template. Your website is created straight away." },
  { title: "Make it yours", text: "Change the words, colours and sections in the editor. Add service times, sermons and events." },
  { title: "Publish and share", text: "Publish with one click and share your link. Turn on online giving whenever you're ready." },
];

export function LandingSteps() {
  return (
    <section id="how-it-works" className="scroll-mt-6 bg-[#fbf8f4] py-24 lg:py-32">
      <div className={pageWidth}>
        <h2 className={`${sectionHeading} max-w-[600px] text-[#1f1610]`}>Live in three steps</h2>
        <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          <span aria-hidden="true" className="absolute left-5 right-5 top-5 hidden h-px bg-[#e2d5c4] md:block" />
          {STEPS.map((step, index) => (
            <li key={step.title} className="relative">
              <span className="relative flex size-10 items-center justify-center rounded-full bg-[#1b120c] font-[family-name:var(--font-display)] text-[16px] font-semibold text-[#f2a65a] ring-8 ring-[#fbf8f4]" aria-hidden="true">
                {index + 1}
              </span>
              <h3 className="mt-6 font-[family-name:var(--font-display)] text-[22px] font-semibold tracking-[-0.02em] text-[#1f1610]">{step.title}</h3>
              <p className="mt-2 max-w-[340px] text-[15px] leading-[1.65] text-[#5c5047]">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function LandingCallToAction() {
  return (
    <section className="bg-[#fbf8f4] pb-24">
      <div className={pageWidth}>
        <div className="flex flex-col items-start gap-8 rounded-[32px] bg-[#f2a65a] px-7 py-14 sm:px-12 lg:flex-row lg:items-center lg:justify-between lg:px-16 lg:py-16">
          <div className="max-w-[640px]">
            <h2 className={`${displayHeading} text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[1] text-[#1b120c]`}>Give your church a home online.</h2>
            <p className="mt-4 text-[17px] leading-[1.6] text-[#1b120c]/75">Start today and publish as soon as it looks right. You can keep improving it every week.</p>
          </div>
          <div className="flex w-full shrink-0 flex-col gap-3 whitespace-nowrap sm:w-auto sm:flex-row">
            <Link href="/sign-up" className={darkCta}>Start your church website <ArrowRight aria-hidden="true" size={17} /></Link>
            <Link href="/sign-in" className="inline-flex h-12 items-center justify-center rounded-full border border-[#1b120c]/25 px-6 text-[15px] font-medium text-[#1b120c] transition-colors hover:bg-[#1b120c]/10">Sign in</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="bg-[#1b120c] text-white">
      <div className={`${pageWidth} flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between`}>
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#f2a65a] text-[#1b120c]"><Church aria-hidden="true" size={18} strokeWidth={2} /></span>
          <div>
            <p className="font-[family-name:var(--font-display)] text-[17px] font-semibold tracking-[-0.03em]">churchflow</p>
            <p className="text-[13px] text-white/55">Websites and online giving for churches.</p>
          </div>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-white/65">
          <a href="#features" className="hover:text-white">Features</a>
          <a href="#templates" className="hover:text-white">Templates</a>
          <a href="#giving" className="hover:text-white">Online giving</a>
          <Link href="/sign-in" className="hover:text-white">Sign in</Link>
          <a href="mailto:hello@churchflow.church" className="hover:text-white">Contact us</a>
        </nav>
      </div>
    </footer>
  );
}
