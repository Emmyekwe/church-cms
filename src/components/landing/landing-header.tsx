import Link from "next/link";
import { ArrowRight, Church, Menu } from "lucide-react";
import { pageWidth } from "@/components/landing/ui";

const LINKS = [
  { href: "#features", label: "Features" },
  { href: "#templates", label: "Templates" },
  { href: "#giving", label: "Online giving" },
  { href: "#how-it-works", label: "How it works" },
];

/** Sits on the dark hero. */
export function LandingHeader() {
  return (
    <header className={`${pageWidth} relative z-20 flex h-[76px] items-center justify-between text-white`}>
      <Link href="/" className="flex items-center gap-2.5" aria-label="ChurchFlow home">
        <span className="flex size-9 items-center justify-center rounded-xl bg-[#f2a65a] text-[#1b120c]">
          <Church aria-hidden="true" size={18} strokeWidth={2} />
        </span>
        <span className="font-[family-name:var(--font-display)] text-[20px] font-semibold tracking-[-0.03em]">churchflow</span>
      </Link>

      <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 md:flex" aria-label="Main navigation">
        {LINKS.map((link) => (
          <a key={link.href} href={link.href} className="rounded-full px-4 py-2 text-[14px] text-white/70 transition-colors hover:bg-white/10 hover:text-white">{link.label}</a>
        ))}
      </nav>

      <div className="hidden items-center gap-2 sm:flex">
        <Link href="/sign-in" className="rounded-full px-4 py-2 text-[14px] font-medium text-white/80 transition-colors hover:text-white">Sign in</Link>
        <Link href="/sign-up" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[14px] font-semibold text-[#1b120c] transition-colors hover:bg-[#f6e7d6] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#f2a65a]">
          Get started <ArrowRight aria-hidden="true" size={14} />
        </Link>
      </div>

      <details className="relative sm:hidden">
        <summary className="flex size-11 list-none items-center justify-center rounded-full border border-white/15 [&::-webkit-details-marker]:hidden">
          <span className="sr-only">Open menu</span>
          <Menu aria-hidden="true" size={19} />
        </summary>
        <div className="absolute right-0 top-full z-50 mt-2 flex w-56 flex-col rounded-2xl border border-white/10 bg-[#2a1c13] p-2 shadow-[0_20px_50px_-20px_rgb(0,0,0,0.6)]">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="rounded-xl px-3 py-2.5 text-[15px] text-white/80 hover:bg-white/10">{link.label}</a>
          ))}
          <Link href="/sign-in" className="rounded-xl px-3 py-2.5 text-[15px] text-white/80 hover:bg-white/10">Sign in</Link>
          <Link href="/sign-up" className="mt-1 rounded-xl bg-[#f2a65a] px-3 py-2.5 text-[15px] font-semibold text-[#1b120c]">Get started</Link>
        </div>
      </details>
    </header>
  );
}
