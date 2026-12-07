import Link from "next/link";
import { ArrowLeft, Church } from "lucide-react";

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
    <main className="grid min-h-screen bg-[#faf7f2] lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.9fr)]">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#4a2e1b] p-12 text-[#fffaf3] lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-30" />
        <Link href="/" className="relative flex w-fit items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#fffaf3] text-[#4a2e1b]">
            <Church size={19} strokeWidth={1.8} />
          </span>
          <span className="text-[17px] font-semibold tracking-[-0.05em]">churchflow</span>
        </Link>
        <div className="relative max-w-xl pb-10">
          <p className="mb-5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#d7b998]">
            A home for your church online
          </p>
          <h1 className="font-editorial text-5xl leading-[1.12] tracking-[-0.04em] xl:text-6xl">
            Make room for what matters.
          </h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-[#e4d7c8]">
            Share your community, welcome new people, and keep your ministry connected in one thoughtful place.
          </p>
        </div>
        <p className="relative text-xs text-[#cbbba7]">
          A calm, considered home for the work you do together.
        </p>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold tracking-[-0.04em] text-[#4a2e1b] lg:hidden">
            <Church size={18} />
            churchflow
          </Link>
          <Link href="/" className="ml-auto inline-flex items-center gap-1.5 text-xs text-[#766b5d] transition-colors hover:text-[#4a2e1b]">
            <ArrowLeft size={13} />
            Back to home
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
          <div className="mb-8">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a06b3b]">{eyebrow}</p>
            <h2 className="font-editorial text-4xl tracking-[-0.04em] text-[#392719]">{title}</h2>
            <p className="mt-3 text-sm leading-6 text-[#766b5d]">{description}</p>
          </div>
          {children}
        </div>
        <p className="text-center text-[11px] text-[#9a8978]">
          Thoughtfully made for churches and the communities they serve.
        </p>
      </section>
    </main>
  );
}
