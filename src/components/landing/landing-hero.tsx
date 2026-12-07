import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { EditorDemo } from "@/components/landing/editor-demo";
import { LandingHeader } from "@/components/landing/landing-header";
import { amberCta, displayHeading, ghostCtaDark, pageWidth } from "@/components/landing/ui";

const PROOF = ["Three church templates", "Tithes and offerings through Paystack", "No developer needed"];

/** Dark opening band: the promise, two actions, and the editor demo overlapping into the next section. */
export function LandingHero() {
  return (
    <div className="relative bg-[#1b120c] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[720px] bg-[radial-gradient(60%_55%_at_50%_0%,rgb(242,166,90,0.16),transparent)]" />
      <LandingHeader />
      <section className={`${pageWidth} relative flow-root pb-0 pt-14 text-center sm:pt-20`}>
        <h1 className={`${displayHeading} mx-auto max-w-[900px] text-[clamp(2.75rem,7vw,5.6rem)] leading-[0.98]`}>
          Your church online, <span className="text-[#f2a65a]">ready by Sunday.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-[600px] text-[17px] leading-[1.65] text-white/70 sm:text-[19px]">
          Pick a church template, change any words or colours by clicking on them, and publish. Sermons, events and online giving are built in.
        </p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/sign-up" className={amberCta}>Start your church website <ArrowRight aria-hidden="true" size={17} /></Link>
          <a href="#templates" className={ghostCtaDark}>See the templates</a>
        </div>
        <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[14px] text-white/60">
          {PROOF.map((item) => (
            <li key={item} className="flex items-center gap-2"><Check aria-hidden="true" size={14} strokeWidth={3} className="text-[#f2a65a]" />{item}</li>
          ))}
        </ul>
        <div className="relative z-10 mx-auto mt-14 -mb-28 max-w-[1080px] text-left sm:mt-16 sm:-mb-44">
          <EditorDemo />
        </div>
      </section>
    </div>
  );
}
