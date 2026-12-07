import { auth } from "@/auth";
import { loadSuccessfulDonations } from "@/lib/db/giving";
import { findPrimaryMembership } from "@/lib/db/sites";

const dateTime = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", dateStyle: "short", timeStyle: "short" });

/** Quotes a CSV cell and neutralises values a spreadsheet would run as a formula. */
function cell(value: string | number | null) {
  let text = value === null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

/** CSV of the signed-in user's church's successful gifts (latest 5,000). */
export async function GET() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return new Response("Sign in to export gifts.", { status: 401 });
  const membership = await findPrimaryMembership(userId);
  if (!membership) return new Response("Your account isn't linked to a church site.", { status: 403 });

  const rows = await loadSuccessfulDonations(membership.churchSiteId);
  const lines = [
    ["Date (Lagos)", "Fund", "Amount (NGN)", "Name", "Email", "Channel", "Reference"].map(cell).join(","),
    ...rows.map((row) =>
      [dateTime.format(new Date(row.paidAt ?? row.createdAt)), row.fundLabel, (row.amountKobo / 100).toFixed(2), row.name, row.email, row.channel, row.reference].map(cell).join(","),
    ),
  ];
  const today = new Date().toISOString().slice(0, 10);
  return new Response(`﻿${lines.join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="gifts-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
