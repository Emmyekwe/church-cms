import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Church,
  Heart,
  LayoutTemplate,
  Leaf,
  Menu,
  MonitorSmartphone,
} from "lucide-react";
import Link from "next/link";

const benefits = [
  {
    icon: LayoutTemplate,
    title: "Made for your ministry",
    description:
      "Start with a thoughtful church template, then make every page feel like your community.",
  },
  {
    icon: MonitorSmartphone,
    title: "Beautiful on every screen",
    description:
      "Give visitors a warm welcome whether they find you from a phone, tablet, or desktop.",
  },
  {
    icon: CalendarDays,
    title: "Everything in one place",
    description:
      "Keep sermons, events, and the details people need connected to your church website.",
  },
];

export default function Home() {
  return (
    <main className="overflow-hidden">
      <header className="relative z-10 mx-auto flex max-w-[1440px] items-center justify-between px-6 py-5 sm:px-10 lg:px-16">
        <a href="#" className="flex items-center gap-3" aria-label="ChurchFlow home">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#4a2e1b] text-[#fffdf9]">
            <Church aria-hidden="true" size={20} strokeWidth={1.8} />
          </span>
          <span className="text-[19px] font-semibold tracking-[-0.06em] text-[#392719]">
            churchflow
          </span>
        </a>

        <nav className="hidden items-center gap-9 md:flex" aria-label="Main navigation">
          <a className="text-sm text-[#706456] transition hover:text-[#4a2e1b]" href="#features">
            The platform
          </a>
          <a className="text-sm text-[#706456] transition hover:text-[#4a2e1b]" href="#story">
            Our approach
          </a>
          <a className="text-sm text-[#706456] transition hover:text-[#4a2e1b]" href="#get-started">
            For churches
          </a>
        </nav>

        <div className="hidden items-center gap-5 sm:flex">
          <Link className="text-sm font-medium text-[#514638] transition hover:text-[#a06b3b]" href="/sign-in">
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#4a2e1b] px-5 text-sm font-medium text-white shadow-sm transition hover:bg-[#684329] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a06b3b]"
          >
            Sign up
            <ArrowUpRight aria-hidden="true" size={15} />
          </Link>
        </div>
        <details className="relative sm:hidden">
          <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full border border-[#e2d7c5] text-[#4a2e1b] [&::-webkit-details-marker]:hidden">
            <span className="sr-only">Open navigation menu</span>
            <Menu aria-hidden="true" size={19} />
          </summary>
          <div className="absolute right-0 top-full z-50 mt-2 flex w-52 flex-col rounded-xl border border-[#e2d7c5] bg-white p-2 shadow-[0_8px_30px_rgb(74,46,27,0.12)]">
            <a className="rounded-lg px-3 py-2.5 text-sm text-[#514638] hover:bg-[#f3ece1]" href="#features">
              The platform
            </a>
            <a className="rounded-lg px-3 py-2.5 text-sm text-[#514638] hover:bg-[#f3ece1]" href="#story">
              Our approach
            </a>
            <Link className="rounded-lg px-3 py-2.5 text-sm text-[#514638] hover:bg-[#f3ece1]" href="/sign-in">
              Sign in
            </Link>
            <Link className="rounded-lg bg-[#4a2e1b] px-3 py-2.5 text-sm font-medium text-white hover:bg-[#352013]" href="/sign-up">
              Sign up
            </Link>
          </div>
        </details>
      </header>

      <section className="relative mx-auto grid max-w-[1440px] items-center gap-14 px-6 pb-20 pt-14 sm:px-10 sm:pt-20 lg:grid-cols-[0.93fr_1.07fr] lg:gap-16 lg:px-16 lg:pb-28 lg:pt-20">
        <div className="hero-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-[680px]" />
        <div className="relative z-10 max-w-[590px]">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#e2d7c5] bg-white/70 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#815b38]">
            <Leaf aria-hidden="true" size={14} />
            A calmer way to be online
          </div>
          <h1 className="font-editorial text-[clamp(3.35rem,6.6vw,6.25rem)] leading-[0.99] tracking-[-0.065em] text-[#392719]">
            Your church&apos;s story,
            <span className="mt-1 block italic text-[#96683f]">beautifully told.</span>
          </h1>
          <p className="mt-7 max-w-[510px] text-base leading-7 text-[#706456] sm:text-lg sm:leading-8">
            A thoughtful home for your website, sermons, and events — so your
            community can find what matters, and you can focus on what matters
            most.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/sign-up"
              className="inline-flex h-12 items-center justify-center gap-1.5 rounded-full bg-[#4a2e1b] px-6 text-sm font-medium text-white transition hover:bg-[#684329] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a06b3b]"
            >
              Build your church website
              <ArrowRight aria-hidden="true" />
            </Link>
            <a
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium text-[#514638] transition hover:bg-[#f3ece1]"
              href="#features"
            >
              <span className="flex size-7 items-center justify-center rounded-full border border-[#d6c6b1]">
                <ArrowDown aria-hidden="true" size={14} />
              </span>
              See how it works
            </a>
          </div>
          <div className="mt-10 flex items-center gap-3 border-t border-[#e2d7c5] pt-6">
            <div className="flex -space-x-2" aria-hidden="true">
              <span className="flex size-8 items-center justify-center rounded-full border-2 border-[#faf7f2] bg-[#d7b79a] text-[10px] font-semibold text-[#4a2e1b]">G</span>
              <span className="flex size-8 items-center justify-center rounded-full border-2 border-[#faf7f2] bg-[#c4c9b0] text-[10px] font-semibold text-[#4a2e1b]">C</span>
              <span className="flex size-8 items-center justify-center rounded-full border-2 border-[#faf7f2] bg-[#d9c7a8] text-[10px] font-semibold text-[#4a2e1b]">H</span>
            </div>
            <p className="text-xs leading-5 text-[#766b5d]">
              Made with care for churches of every size
            </p>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[680px] lg:ml-auto">
          <div className="absolute -right-7 -top-8 size-44 rounded-full bg-[#e9ddca]/60 blur-3xl" />
          <div className="preview-window relative overflow-hidden rounded-[20px] border border-[#e2d7c5] bg-white">
            <div className="flex h-12 items-center gap-2 border-b border-[#eee7dd] bg-[#fffdfa] px-4">
              <span className="size-2.5 rounded-full bg-[#dfb6a8]" />
              <span className="size-2.5 rounded-full bg-[#e8d39e]" />
              <span className="size-2.5 rounded-full bg-[#bed0b2]" />
              <div className="mx-auto flex h-7 w-[48%] items-center justify-center rounded-md bg-[#f4f0e9] text-[9px] tracking-wide text-[#8d8376]">
                gracecommunity.church
              </div>
            </div>
            <div className="site-preview-image relative min-h-[390px] overflow-hidden px-6 pb-7 pt-6 text-white sm:min-h-[474px] sm:px-10 sm:pt-8">
              <div className="relative z-10 flex items-center justify-between border-b border-white/25 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-full border border-white/70">
                    <Church aria-hidden="true" size={15} />
                  </span>
                  <span className="text-[10px] font-medium uppercase tracking-[0.14em] sm:text-xs">
                    Grace Community
                  </span>
                </div>
                <div className="hidden items-center gap-5 text-[9px] text-white/85 sm:flex">
                  <span>About</span>
                  <span>Ministries</span>
                  <span>Sermons</span>
                  <span>Give</span>
                </div>
                <span className="rounded-full border border-white/60 px-3 py-1.5 text-[9px] font-medium sm:text-[10px]">
                  Plan a visit
                </span>
              </div>
              <div className="relative z-10 flex min-h-[315px] flex-col justify-end pb-3 sm:min-h-[360px]">
                <span className="mb-3 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#f4d7a8] sm:text-[10px]">
                  Sundays at 9:00 &amp; 11:00
                </span>
                <p className="font-editorial max-w-[410px] text-[clamp(2rem,4vw,3.8rem)] leading-[1.03] tracking-[-0.05em]">
                  Find a place to belong.
                </p>
                <p className="mt-3 max-w-[350px] text-[11px] leading-5 text-white/80 sm:text-xs">
                  A community growing in faith, rooted in love, and here for
                  every season of life.
                </p>
                <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-[#f3ece1] px-4 py-2.5 text-[10px] font-semibold text-[#4a2e1b]">
                  We&apos;d love to meet you
                  <ArrowRight aria-hidden="true" size={13} />
                </span>
              </div>
              <div className="absolute bottom-0 right-[4%] h-[82%] w-[39%] rounded-t-[48%] border border-white/10 bg-[linear-gradient(180deg,rgba(251,228,184,.20),rgba(35,32,28,.26))] opacity-70" />
              <div className="absolute bottom-0 right-[8%] h-[67%] w-[31%] rounded-t-[48%] border border-white/10 bg-[linear-gradient(180deg,rgba(238,211,162,.15),rgba(35,32,28,.30))] opacity-70" />
              <div className="absolute bottom-0 left-0 right-0 h-[34%] bg-[linear-gradient(0deg,rgba(28,25,21,.36),transparent)]" />
            </div>
            <div className="flex items-center justify-between gap-4 bg-white px-5 py-4 sm:px-8">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#a06b3b]">Your next Sunday</p>
                <p className="mt-1 text-[11px] text-[#514638]">Come as you are. There&apos;s a seat for you.</p>
              </div>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f3ece1] text-[#4a2e1b]">
                <Heart aria-hidden="true" size={16} strokeWidth={1.7} />
              </span>
            </div>
          </div>
          <div className="soft-shadow absolute -bottom-6 -left-7 hidden items-center gap-3 rounded-xl border border-[#eee5d9] bg-white px-4 py-3 sm:flex">
            <span className="flex size-9 items-center justify-center rounded-lg bg-[#f3ece1] text-[#8b5a2b]">
              <Check aria-hidden="true" size={17} />
            </span>
            <div>
              <p className="text-[11px] font-semibold text-[#392719]">A warm welcome, everywhere</p>
              <p className="mt-0.5 text-[10px] text-[#766b5d]">One site. Every screen.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="border-y border-[#e7ddcf] bg-[#f3ece1]/70">
        <div className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10 lg:px-16 lg:py-20">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.17em] text-[#a06b3b]">Everything in its right place</p>
              <h2 className="font-editorial mt-3 max-w-[550px] text-3xl leading-tight tracking-[-0.04em] text-[#392719] sm:text-[2.6rem]">
                Less time managing. More time ministering.
              </h2>
            </div>
            <p className="max-w-[360px] text-sm leading-6 text-[#706456]">
              The essential tools to help your church feel at home on the
              internet — without the technical fuss.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, description }, index) => (
              <article
                className="rounded-2xl border border-[#e2d7c5] bg-[#fffdfa] p-6 sm:p-7"
                key={title}
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-[#f3ece1] text-[#8b5a2b]">
                  <Icon aria-hidden="true" size={20} strokeWidth={1.7} />
                </span>
                <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#a06b3b]">
                  0{index + 1}
                </p>
                <h3 className="mt-2 text-base font-semibold tracking-[-0.03em] text-[#392719]">{title}</h3>
                <p className="mt-2 max-w-[320px] text-sm leading-6 text-[#766b5d]">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="story" className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-6 py-16 sm:px-10 md:flex-row md:items-center lg:px-16 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.17em] text-[#a06b3b]">Thoughtfully made for church life</p>
          <h2 className="font-editorial mt-3 text-3xl leading-tight tracking-[-0.04em] text-[#392719] sm:text-[2.5rem]">
            Your people, your place, your way.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-6 text-[#706456]">
            A small team or a whole congregation — ChurchFlow gives you a clear,
            welcoming way to share what makes your church special.
          </p>
        </div>
        <a
          href="#get-started"
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-[#d6c6b1] bg-transparent px-5 text-sm font-medium text-[#4a2e1b] transition hover:bg-[#f3ece1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a06b3b]"
        >
          Meet ChurchFlow
          <ArrowUpRight aria-hidden="true" />
        </a>
      </section>

      <footer id="get-started" className="bg-[#4a2e1b] text-[#fffaf3]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-6 py-10 sm:px-10 md:flex-row md:items-center md:justify-between lg:px-16">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl border border-white/20 bg-white/10">
              <Church aria-hidden="true" size={19} />
            </span>
            <div>
              <p className="text-sm font-semibold tracking-[-0.04em]">churchflow</p>
              <p className="mt-1 text-xs text-[#e1d1be]">A better home for your church online.</p>
            </div>
          </div>
          <p className="text-xs text-[#d3c0aa]">Made with care for the communities that care for us.</p>
          <a className="inline-flex items-center gap-2 text-sm font-medium text-white transition hover:text-[#e8c69f]" href="mailto:hello@churchflow.church">
            Get in touch <ArrowUpRight aria-hidden="true" size={15} />
          </a>
        </div>
      </footer>
    </main>
  );
}
