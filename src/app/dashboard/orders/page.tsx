"use client";

import { useCallback, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { DataTable, type Column } from "@/components/ui/data-table";
import { EmptyState, LoadError, LoadingBlocks } from "@/components/ui/states";
import { PageTitle } from "@/components/ui/page-title";
import { OrderPhoto, OrderProgress, orderName } from "@/features/account/OrderParts";
import { useLoad } from "@/hooks/use-load";
import { formatDate, formatMoney } from "@/lib/format";
import { getMyOrders, type PortalOrder } from "@/lib/portal-api";

/** The most orders the server sends at once. */
const SERVER_LIMIT = 50;

const COLUMNS: Column<PortalOrder>[] = [
  {
    header: "Car",
    cell: (order) => (
      <div className="flex min-w-0 items-center gap-4 md:min-w-[250px]">
        <OrderPhoto order={order} className="h-[60px] w-20" />
        <div className="min-w-0">
          <p className="font-semibold leading-snug">{orderName(order)}</p>
          <p className="mt-0.5 text-sm text-steel">Order {order.stockNumber}</p>
          {order.chassisNumber ? <p className="break-all text-sm text-steel">{order.chassisNumber}</p> : null}
        </div>
      </div>
    ),
  },
  { header: "Where it is", cell: (order) => <OrderProgress status={order.logisticsStatus} className="w-full md:min-w-[210px]" /> },
  { header: "Invoice date", phoneLabel: "Invoice date", cell: (order) => <span className="whitespace-nowrap">{formatDate(order.invoiceDate)}</span> },
  { header: "Terms", phoneLabel: "Terms", cell: (order) => order.payTerms || "—" },
  { header: "Sale price", phoneLabel: "Sale price", numeric: true, cell: (order) => formatMoney(order.salePrice) },
  { header: "Invoice", phoneLabel: "Invoice", numeric: true, cell: (order) => <strong className="font-semibold">{formatMoney(order.invoiceAmount, order.currency)}</strong> },
];

export default function OrdersPage() {
  const [typed, setTyped] = useState("");
  const [query, setQuery] = useState("");
  const load = useCallback(async () => (await getMyOrders(query || undefined)).data, [query]);
  const orders = useLoad(load);

  function search(event: FormEvent) {
    event.preventDefault();
    setQuery(typed.trim());
  }

  function clear() {
    setTyped("");
    setQuery("");
  }

  return (
    <>
      <PageTitle title="Orders" text="Every car you bought, and where it is now." />
      <form onSubmit={search} className="mb-5 flex max-w-xl gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search your orders</span>
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-steel" aria-hidden />
          <input type="search" className="control pl-10" value={typed} placeholder="Order number, make, model or chassis" onChange={(event) => { setTyped(event.target.value); if (!event.target.value) setQuery(""); }} />
        </label>
        <button type="submit" className="btn btn-line">Search</button>
      </form>
      {orders.error ? <LoadError what="Your orders" message={orders.error} onRetry={orders.reload} /> : null}
      {orders.loading ? <LoadingBlocks count={5} wrapper="grid gap-2" className="h-[84px]" /> : null}
      {!orders.loading && orders.data?.length === 0 ? (
        query ? (
          <EmptyState title="No orders match" text={`Nothing found for “${query}”.`}><button type="button" className="btn btn-line" onClick={clear}>Show all orders</button></EmptyState>
        ) : <EmptyState title="No orders yet" text="Cars you buy at auction or from our stock appear here." />
      ) : null}
      {!orders.loading && orders.data?.length ? (
        <>
          <DataTable label="Your orders" columns={COLUMNS} rows={orders.data} rowKey={(order) => order.id} />
          {orders.data.length >= SERVER_LIMIT ? <p className="mt-3 text-sm text-steel">These are your latest {SERVER_LIMIT} orders. Search to find an older one.</p> : null}
        </>
      ) : null}
    </>
  );
}
