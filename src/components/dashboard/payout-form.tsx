"use client";

import { useRef, useState, useTransition } from "react";
import { CircleCheck, Landmark, Loader2 } from "lucide-react";
import { lookupAccountAction, savePayoutAction } from "@/actions/payouts";

export interface PayoutSummary {
  bankName: string;
  accountName: string;
  accountNumberLast4: string;
}

const field = "mt-1.5 h-10 w-full rounded-xl border border-[#e8ded1] bg-white px-3 text-[13px] text-[#1f1610] outline-none focus:border-[#c97a2e] focus:ring-2 focus:ring-[#c97a2e]/15";

/** Where Paystack pays the church's gifts. Admins pick a bank and account; Paystack confirms the account name. */
export function PayoutForm({ configured, canEdit, current, banks }: {
  configured: boolean;
  canEdit: boolean;
  current: PayoutSummary | null;
  banks: { name: string; code: string }[];
}) {
  const [saved, setSaved] = useState(current);
  const [editing, setEditing] = useState(false);
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [lookup, setLookup] = useState<{ state: "idle" | "checking" | "found" | "error"; text: string }>({ state: "idle", text: "" });
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const lookupId = useRef(0);

  function check(nextBank: string, nextNumber: string) {
    setError(null);
    if (!nextBank || nextNumber.length !== 10) {
      setLookup({ state: "idle", text: "" });
      return;
    }
    const id = ++lookupId.current;
    setLookup({ state: "checking", text: "Checking account…" });
    void lookupAccountAction({ bankCode: nextBank, accountNumber: nextNumber }).then((result) => {
      if (id !== lookupId.current) return; // A newer lookup started.
      setLookup(result.ok ? { state: "found", text: result.accountName } : { state: "error", text: result.error });
    });
  }

  function save() {
    startSaving(async () => {
      const result = await savePayoutAction({ bankCode, accountNumber });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSaved({ bankName: result.bankName, accountName: result.accountName, accountNumberLast4: result.accountNumberLast4 });
      setEditing(false);
      setBankCode("");
      setAccountNumber("");
      setLookup({ state: "idle", text: "" });
    });
  }

  return (
    <section id="payouts" className="scroll-mt-24 rounded-2xl border border-[#e8ded1] bg-white p-6">
      <div className="flex items-center gap-3 border-b border-[#efe7dc] pb-5">
        <span className="flex size-10 items-center justify-center rounded-lg bg-[#f4ede4] text-[#a1561a]"><Landmark size={17} aria-hidden="true" /></span>
        <div>
          <h2 className="font-display text-[19px] text-[#1f1610]">Payouts</h2>
          <p className="mt-0.5 text-[12px] text-[#6b5f55]">Gifts from your website are paid into this bank account by Paystack.</p>
        </div>
      </div>

      {!configured ? (
        <p className="mt-5 rounded-lg bg-[#fbf1e6] px-3 py-2.5 text-xs leading-5 text-[#80501f]">
          Paystack isn&apos;t connected on this server yet. Add <code className="font-mono">PAYSTACK_SECRET_KEY</code> to the environment and restart the app.
        </p>
      ) : saved && !editing ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <CircleCheck size={16} className="mt-0.5 text-[#5f8a4e]" aria-hidden="true" />
            <div>
              <p className="text-[13px] font-semibold text-[#1f1610]">{saved.accountName}</p>
              <p className="mt-0.5 text-xs text-[#6b5f55]">{saved.bankName} · ••••{saved.accountNumberLast4}</p>
            </div>
          </div>
          {canEdit && <button type="button" onClick={() => setEditing(true)} className="h-9 rounded-lg border border-[#e8ded1] px-3 text-xs font-semibold text-[#1b120c] hover:bg-[#f4ede4]">Change account</button>}
        </div>
      ) : !canEdit ? (
        <p className="mt-5 text-xs leading-5 text-[#6b5f55]">Online giving is off until a church admin adds a payout account.</p>
      ) : (
        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="payout-bank" className="block text-[12px] font-semibold text-[#3f342b]">Bank</label>
            <select id="payout-bank" value={bankCode} onChange={(event) => { setBankCode(event.target.value); check(event.target.value, accountNumber); }} className={field}>
              <option value="">Choose your bank</option>
              {banks.map((bank) => <option key={bank.code} value={bank.code}>{bank.name}</option>)}
            </select>
            {banks.length === 0 && <p className="mt-1.5 text-[11px] text-[#8f3a26]">The bank list couldn&apos;t be loaded from Paystack. Refresh the page to try again.</p>}
          </div>
          <div>
            <label htmlFor="payout-account" className="block text-[12px] font-semibold text-[#3f342b]">Account number</label>
            <input id="payout-account" inputMode="numeric" autoComplete="off" value={accountNumber} placeholder="10-digit NUBAN" className={`${field} tabular-nums`}
              onChange={(event) => { const value = event.target.value.replace(/\D/g, "").slice(0, 10); setAccountNumber(value); check(bankCode, value); }} />
            <p aria-live="polite" className={`mt-1.5 flex min-h-4 items-center gap-1.5 text-[11px] ${lookup.state === "error" ? "text-[#8f3a26]" : lookup.state === "found" ? "font-semibold text-[#3f5f33]" : "text-[#8f8174]"}`}>
              {lookup.state === "checking" && <Loader2 size={11} className="animate-spin" aria-hidden="true" />}
              {lookup.state === "found" && <CircleCheck size={12} aria-hidden="true" />}
              {lookup.text}
            </p>
          </div>
          {error && <p role="alert" className="rounded-lg bg-[#fbf1ec] px-3 py-2 text-xs text-[#8f3a26]">{error}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={save} disabled={lookup.state !== "found" || saving} className="flex h-10 items-center gap-2 rounded-full bg-[#1b120c] px-4 text-xs font-semibold text-white disabled:opacity-50">
              {saving && <Loader2 size={13} className="animate-spin" aria-hidden="true" />}
              Save payout account
            </button>
            {saved && <button type="button" onClick={() => setEditing(false)} className="h-10 rounded-lg px-3 text-xs text-[#6b5f55] hover:bg-[#f4ede4]">Cancel</button>}
          </div>
          <p className="text-[11px] leading-4 text-[#8f8174]">Paystack&apos;s fee is deducted from each gift before payout. Payouts follow Paystack&apos;s settlement schedule.</p>
        </div>
      )}
    </section>
  );
}
