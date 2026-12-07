import { Check, HandCoins } from "lucide-react";
import { bodyLarge, pageWidth, sectionHeading } from "@/components/landing/ui";

const POINTS = [
  "Paystack pays gifts into your church's own bank account.",
  "Name your own funds and suggested amounts, like Building fund or Missions.",
  "See every gift by fund and by month, and download them for your records.",
];

const chip = "rounded-xl border px-3 py-2 text-[13px] font-medium";

/** An example of the giving form churches add to their site, with a gift arriving. Decorative. */
function GivingFormExample() {
  return (
    <div role="img" aria-label="Example giving form with Tithe selected and five thousand naira chosen" className="relative mx-auto w-full max-w-[430px]">
      <div aria-hidden="true" className="rounded-[26px] bg-[#fbf8f4] p-6 text-[#1f1610] shadow-[0_40px_100px_-40px_rgb(0,0,0,0.8)] sm:p-7">
        <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#8a7c6e]">Give to</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <span className={`${chip} border-[#1b120c] bg-[#1b120c] text-white`}>Tithe</span>
          <span className={`${chip} border-[#e6dacb] bg-white`}>Offering</span>
          <span className={`${chip} border-[#e6dacb] bg-white`}>Building fund</span>
        </div>
        <p className="mt-5 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#8a7c6e]">Amount</p>
        <div className="mt-2 grid grid-cols-3 gap-2 tabular-nums">
          <span className={`${chip} border-[#e6dacb] bg-white text-center`}>₦1,000</span>
          <span className={`${chip} border-[#1b120c] bg-[#1b120c] text-center text-white`}>₦5,000</span>
          <span className={`${chip} border-[#e6dacb] bg-white text-center`}>₦10,000</span>
        </div>
        <div className="mt-5 h-11 rounded-xl border border-[#e6dacb] bg-white px-3 text-[13px] leading-[44px] text-[#a3968a]">Email for receipt</div>
        <div className="mt-4 flex h-12 items-center justify-center rounded-xl bg-[#f2a65a] text-[15px] font-semibold text-[#1b120c]">Give ₦5,000</div>
        <p className="mt-3 text-center text-[12px] text-[#8a7c6e]">Card, bank transfer or USSD · secured by Paystack</p>
      </div>
      <div aria-hidden="true" className="absolute -right-3 -top-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#2a1c13] px-4 py-3 text-white shadow-[0_20px_40px_-20px_rgb(0,0,0,0.8)] sm:-right-10">
        <span className="flex size-9 items-center justify-center rounded-xl bg-[#9cc78a]/15 text-[#bfe0b1]"><HandCoins size={17} /></span>
        <span>
          <span className="block text-[13px] font-semibold">Offering received · <span className="tabular-nums">₦2,500</span></span>
          <span className="block text-[11px] text-white/55">Paid with USSD · just now</span>
        </span>
      </div>
    </div>
  );
}

export function LandingGiving() {
  return (
    <section id="giving" className="scroll-mt-6 bg-[#1b120c] text-white">
      <div className={`${pageWidth} grid items-center gap-16 py-24 lg:grid-cols-[1.1fr_1fr] lg:py-32`}>
        <div className="max-w-[560px]">
          <h2 className={sectionHeading}>Tithes and offerings, <span className="text-[#f2a65a]">received online.</span></h2>
          <p className={`${bodyLarge} mt-5 text-white/70`}>
            Add a giving form to your website. Members choose Tithe, Offering or any fund you create, and pay by card, bank transfer or USSD
            through Paystack, wherever they are.
          </p>
          <ul className="mt-8 space-y-4">
            {POINTS.map((point) => (
              <li key={point} className="flex gap-3 text-[15px] leading-6 text-white/85">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#f2a65a]/15 text-[#f2a65a]"><Check aria-hidden="true" size={12} strokeWidth={3} /></span>
                {point}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-[13px] text-white/45">Paystack&apos;s standard transaction fees apply to each gift.</p>
        </div>
        <GivingFormExample />
      </div>
    </section>
  );
}
