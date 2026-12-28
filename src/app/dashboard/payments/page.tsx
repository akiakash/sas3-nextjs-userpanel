"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { DataTable, type Column } from "@/components/ui/data-table";
import { EmptyState, LoadError, LoadingBlocks } from "@/components/ui/states";
import { PageTitle } from "@/components/ui/page-title";
import { StatCard } from "@/components/ui/stat-card";
import { useLoad } from "@/hooks/use-load";
import { formatDate, formatMoney } from "@/lib/format";
import { getMyPayments, type PortalPaymentRow } from "@/lib/portal-api";
import { cn } from "@/lib/utils";

/** The most payments the server sends at once. The totals cover the same ones. */
const SERVER_LIMIT = 50;
const METHODS = { all: "All", TT: "TT", LC: "LC" } as const;
type Method = keyof typeof METHODS;

const COLUMNS: Column<PortalPaymentRow>[] = [
  { header: "Reference", phoneLabel: "Reference", cell: (row) => <strong className="break-all font-semibold">{row.refNo}</strong> },
  { header: "Type", phoneLabel: "Type", cell: (row) => <span className="tag">{row.method}</span> },
  { header: "Date", phoneLabel: "Date", cell: (row) => <span className="whitespace-nowrap">{formatDate(row.date)}</span> },
  { header: "Amount", phoneLabel: "Amount", numeric: true, cell: (row) => formatMoney(row.amount, row.currency) },
  { header: "Used for cars", phoneLabel: "Used for cars", numeric: true, cell: (row) => formatMoney(row.allocated, row.currency) },
  {
    header: "Left to use",
    phoneLabel: "Left to use",
    numeric: true,
    cell: (row) => <strong className={cn("font-semibold", row.available > 0 ? "text-go" : "font-normal text-steel")}>{formatMoney(row.available, row.currency)}</strong>,
  },
];

export default function PaymentsPage() {
  const payments = useLoad(getMyPayments);
  const [query, setQuery] = useState("");
  const [method, setMethod] = useState<Method>("all");
  const summary = payments.data?.summary;
  const needle = query.trim().toLowerCase();
  const rows = (payments.data?.data ?? []).filter((row) =>
    (method === "all" || row.method === method)
    && (!needle || row.refNo.toLowerCase().includes(needle) || (row.date ?? "").includes(needle) || formatDate(row.date).toLowerCase().includes(needle)));

  return (
    <>
      <PageTitle title="Payments" text="Money we received from you by bank transfer (TT) or letter of credit (LC), and how much is left." />
      {payments.error ? <LoadError what="Your payments" message={payments.error} onRetry={payments.reload} /> : null}
      {payments.loading ? <LoadingBlocks count={5} wrapper="grid gap-3" className="h-20" /> : null}
      {payments.data?.data.length === 0 ? <EmptyState title="No payments yet" text="When we receive a payment from you, it appears here with its reference." /> : null}
      {summary && payments.data?.data.length ? (
        <>
          <div className="mb-6 grid gap-3 sm:grid-cols-3">
            <StatCard title="TT left to use" value={formatMoney(summary.ttAvailable)} note={`of ${formatMoney(summary.ttTotal)}`} />
            <StatCard title="LC left to use" value={formatMoney(summary.lcAvailable)} note={`of ${formatMoney(summary.lcTotal)}`} />
            <StatCard title="Used for cars" value={formatMoney(summary.spent)} />
          </div>
          <div className="mb-4 flex flex-wrap gap-3">
            <label className="relative min-w-0 flex-1 basis-64">
              <span className="sr-only">Search payments</span>
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-steel" aria-hidden />
              <input type="search" className="control pl-10" value={query} placeholder="Reference or date" onChange={(event) => setQuery(event.target.value)} />
            </label>
            <div className="flex rounded-lg border border-chrome p-[3px]" role="group" aria-label="Payment type">
              {(Object.keys(METHODS) as Method[]).map((key) => (
                <button key={key} type="button" aria-pressed={method === key} onClick={() => setMethod(key)} className={cn("min-w-14 rounded-sm px-3 font-medium", method === key && "bg-ink text-white")}>{METHODS[key]}</button>
              ))}
            </div>
          </div>
          {rows.length ? <DataTable label="Your payments" columns={COLUMNS} rows={rows} rowKey={(row) => row.id} /> : <EmptyState title="No payments match" text="Try another reference or type." />}
          {payments.data.data.length >= SERVER_LIMIT ? <p className="mt-3 text-sm text-steel">This page covers your latest {SERVER_LIMIT} payments.</p> : null}
        </>
      ) : null}
    </>
  );
}
