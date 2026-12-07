import Link from "next/link";
import { ArrowLeft, Check, Church } from "lucide-react";

const POINTS = ["Pick a church template and edit it by clicking on the page", "Sermons, events and service times in one place", "Tithes and offerings online through Paystack"];

/** Two-column frame for sign-in and sign-up: the ChurchFlow promise on the left (wide screens), the form on the right. */
export function AuthLayout({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen bg-[#fbf8f4] lg:grid-cols-[minmax(0,1fr)_minmax(460px,0.95fr)]">
      <section className="relative isolate hidden min-h-screen overflow-hidden bg-[#1b120c] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(70%_55%_at_20%_0%,rgb(242,166,90,0.2),transparent)]" />
        <Link href="/" className="flex w-fit items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2a65a]">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#f2a65a] text-[#1b120c]">
            <Church size={19} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="font-display text-[19px]">churchflow</span>
        </Link>
        <div className="max-w-[560px] pb-6">
          <p className="font-display text-[clamp(2.6rem,4.4vw,4.2rem)] leading-[1]">
            Your church online, <span className="text-[#f2a65a]">ready by Sunday.</span>
          </p>
          <ul className="mt-10 space-y-4">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-3 text-[16px] leading-6 text-white/75">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#f2a65a]/15 text-[#f2a65a]">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[13px] text-white/45">Websites and online giving for churches.</p>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 lg:hidden">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#1b120c] text-[#f2a65a]">
              <Church size={16} strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="font-display text-[17px] text-[#1f1610]">churchflow</span>
          </Link>
          <Link href="/" className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] text-[#6b5f55] transition-colors hover:bg-[#f4ede4] hover:text-[#1b120c]">
            <ArrowLeft size={14} aria-hidden="true" />
            Back to home
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-10">
          <div className="mb-8">
            <p className="mb-3 text-[14px] font-medium text-[#a1561a]">{eyebrow}</p>
            <h1 className="font-display text-[clamp(2rem,4vw,2.6rem)] leading-[1.05] text-[#1f1610]">{title}</h1>
            <p className="mt-3 text-[15px] leading-6 text-[#6b5f55]">{description}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
