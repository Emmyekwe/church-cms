import Link from "next/link";
import { CircleAlert, Download } from "lucide-react";
import type { DonationRow } from "@/lib/db/giving";
import type { DonationStatus } from "@/lib/db/collections";

export interface GivingMonth {
  month: string;
  totalKobo: number;
  count: number;
  byFund: Record<string, number>;
}

const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
const monthLabel = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const dateTime = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Africa/Lagos" });

const STATUS: Record<DonationStatus, { label: string; className: string }> = {
  success: { label: "Received", className: "bg-[#eef4ea] text-[#3f5f33]" },
  pending: { label: "Pending", className: "bg-[#f3ece1] text-[#766b5d]" },
  failed: { label: "Failed", className: "bg-[#fbf1ec] text-[#8f3a26]" },
  abandoned: { label: "Not completed", className: "bg-[#f3ece1] text-[#9a8c79]" },
};

const money = (kobo: number) => naira.format(kobo / 100);
const nameOfMonth = (month: string) => monthLabel.format(new Date(`${month}-01T00:00:00Z`));

function StatTile({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-xl border border-[#e2d7c5] bg-white p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9a8169]">{label}</p>
      <p className="mt-2 font-editorial text-[30px] leading-none tracking-[-0.03em] text-[#392719] tabular-nums">{value}</p>
      <p className="mt-2 text-[11px] text-[#766b5d]">{note}</p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#e2d7c5] bg-white">
      <h2 className="border-b border-[#eee6da] px-5 py-3.5 text-[13px] font-semibold text-[#392719]">{title}</h2>
      {children}
    </section>
  );
}

const th = "px-5 py-2.5 text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9a8169]";
const td = "px-5 py-3 text-[12px] text-[#514638]";

/** Totals, fund breakdown and recent gifts for the Giving dashboard page. */
export function GivingOverview({ currentMonth, previousMonth, months, recent, payoutReady }: {
  currentMonth: string;
  previousMonth: string;
  months: GivingMonth[];
  recent: DonationRow[];
  payoutReady: boolean;
}) {
  const empty: GivingMonth = { month: currentMonth, totalKobo: 0, count: 0, byFund: {} };
  const thisMonth = months.find((item) => item.month === currentMonth) ?? empty;
  const lastMonth = months.find((item) => item.month === previousMonth);
  const funds = Object.entries(thisMonth.byFund).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      {!payoutReady && (
        <p className="flex items-start gap-2.5 rounded-xl border border-[#ecd9bf] bg-[#fbf1e6] px-4 py-3 text-[12px] leading-5 text-[#80501f]">
          <CircleAlert size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>Online giving is off until you add a payout account. <Link href="/dashboard/settings#payouts" className="font-semibold underline">Set up payouts</Link></span>
        </p>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="text-sm text-[#766b5d]">Gifts made through your website, confirmed by Paystack.</p>
        <a href="/api/giving/export" className="flex h-9 items-center gap-2 rounded-lg border border-[#e2d7c5] bg-white px-3 text-xs font-semibold text-[#4a2e1b] hover:bg-[#f3ece1]">
          <Download size={13} aria-hidden="true" /> Export CSV
        </a>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatTile label="This month" value={money(thisMonth.totalKobo)} note={nameOfMonth(currentMonth)} />
        <StatTile label="Gifts this month" value={thisMonth.count.toLocaleString("en-NG")} note={thisMonth.count ? `Average ${money(Math.round(thisMonth.totalKobo / thisMonth.count))}` : "No gifts yet"} />
        <StatTile label="Last month" value={money(lastMonth?.totalKobo ?? 0)} note={`${nameOfMonth(previousMonth)} · ${(lastMonth?.count ?? 0).toLocaleString("en-NG")} ${lastMonth?.count === 1 ? "gift" : "gifts"}`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={`By fund · ${nameOfMonth(currentMonth)}`}>
          {funds.length ? (
            <table className="w-full">
              <thead><tr><th scope="col" className={th}>Fund</th><th scope="col" className={`${th} text-right`}>Amount</th></tr></thead>
              <tbody className="divide-y divide-[#f1ebe1]">
                {funds.map(([fund, kobo]) => <tr key={fund}><td className={td}>{fund}</td><td className={`${td} text-right tabular-nums`}>{money(kobo)}</td></tr>)}
              </tbody>
            </table>
          ) : <p className="px-5 py-8 text-center text-[12px] text-[#9a8c79]">No gifts this month yet.</p>}
        </Panel>
        <Panel title="Monthly totals">
          {months.length ? (
            <table className="w-full">
              <thead><tr><th scope="col" className={th}>Month</th><th scope="col" className={`${th} text-right`}>Gifts</th><th scope="col" className={`${th} text-right`}>Total</th></tr></thead>
              <tbody className="divide-y divide-[#f1ebe1]">
                {months.map((item) => (
                  <tr key={item.month}><td className={td}>{nameOfMonth(item.month)}</td><td className={`${td} text-right tabular-nums`}>{item.count.toLocaleString("en-NG")}</td><td className={`${td} text-right tabular-nums`}>{money(item.totalKobo)}</td></tr>
                ))}
              </tbody>
            </table>
          ) : <p className="px-5 py-8 text-center text-[12px] text-[#9a8c79]">Totals appear here after the first gift.</p>}
        </Panel>
      </div>

      <Panel title="Recent gifts">
        {recent.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead><tr><th scope="col" className={th}>Date</th><th scope="col" className={th}>Giver</th><th scope="col" className={th}>Fund</th><th scope="col" className={`${th} text-right`}>Amount</th><th scope="col" className={th}>Status</th></tr></thead>
              <tbody className="divide-y divide-[#f1ebe1]">
                {recent.map((gift) => (
                  <tr key={gift.reference}>
                    <td className={`${td} whitespace-nowrap text-[#766b5d]`}>{dateTime.format(new Date(gift.paidAt ?? gift.createdAt))}</td>
                    <td className={td}><span className="block font-medium text-[#392719]">{gift.name ?? "Anonymous"}</span><span className="block text-[11px] text-[#9a8c79]">{gift.email}</span></td>
                    <td className={td}>{gift.fundLabel}</td>
                    <td className={`${td} text-right tabular-nums`}>{money(gift.amountKobo)}</td>
                    <td className={td}><span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUS[gift.status].className}`}>{STATUS[gift.status].label}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="px-5 py-8 text-center text-[12px] text-[#9a8c79]">No gifts yet. Add a Giving section in the studio to start receiving them.</p>}
      </Panel>
    </div>
  );
}
