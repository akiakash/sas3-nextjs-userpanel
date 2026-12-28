"use client";

import Link from "next/link";
import { EmptyState, LoadError, LoadingBlocks } from "@/components/ui/states";
import { PageTitle } from "@/components/ui/page-title";
import { StatCard } from "@/components/ui/stat-card";
import { useAuth } from "@/contexts/auth-context";
import { OrderPhoto, OrderProgress, orderName } from "@/features/account/OrderParts";
import { useLoad } from "@/hooks/use-load";
import { formatDateTime, formatMoney } from "@/lib/format";
import { listNegotiations } from "@/lib/negotiations-api";
import { getMyOrders, getMyPayments, getPortalSummary } from "@/lib/portal-api";

const SHOWN = 5;
const loadOrders = async () => (await getMyOrders()).data;
const loadPayments = async () => (await getMyPayments()).summary;

export default function DashboardPage() {
  const { user } = useAuth();
  const summary = useLoad(getPortalSummary);
  const orders = useLoad(loadOrders);
  const payments = useLoad(loadPayments);
  const offers = useLoad(listNegotiations);

  const figure = (value: number | undefined) => (value === undefined ? "—" : value.toLocaleString("en-US"));
  const available = payments.data ? formatMoney(payments.data.ttAvailable + payments.data.lcAvailable) : "—";

  return (
    <>
      <PageTitle title={`Hello, ${user?.fullName?.trim() || "welcome"}`}>
        <Link href="/vehicles/auction" className="btn btn-red">Search auctions</Link>
      </PageTitle>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard title="Orders" value={figure(summary.data?.orders)} href="/dashboard/orders" />
        <StatCard title="Open offers" value={figure(summary.data?.negotiations)} href="/dashboard/negotiations" />
        <StatCard title="Money you can use" value={available} href="/dashboard/payments" />
        <StatCard title="Saved lots" value={figure(summary.data?.wishlist)} href="/dashboard/wishlist" />
      </div>

      <div className="mt-10 grid items-start gap-10 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold">Where your cars are</h2>
            <Link href="/dashboard/orders" className="link">All orders</Link>
          </div>
          {orders.error ? <LoadError what="Your orders" message={orders.error} onRetry={orders.reload} /> : null}
          {orders.loading ? <LoadingBlocks count={3} wrapper="grid gap-3" className="h-24" /> : null}
          {orders.data?.length === 0 ? (
            <EmptyState title="No cars yet" text="When you buy a car, you can follow it here from Japan to your country.">
              <Link href="/vehicles/auction" className="btn btn-line">Search auctions</Link>
              <Link href="/vehicles/stock" className="btn btn-line">See cars in stock</Link>
            </EmptyState>
          ) : null}
          {orders.data?.length ? (
            <ul className="panel divide-y">
              {orders.data.slice(0, SHOWN).map((order) => (
                <li key={order.id} className="grid grid-cols-[88px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 p-4 md:grid-cols-[104px_minmax(0,1fr)_240px]">
                  <OrderPhoto order={order} className="aspect-[4/3] w-full" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug">{orderName(order)}</p>
                    <p className="mt-0.5 break-words text-sm text-steel">Order {order.stockNumber}{order.chassisNumber ? `, ${order.chassisNumber}` : ""}</p>
                  </div>
                  <OrderProgress status={order.logisticsStatus} className="col-span-2 md:col-span-1" />
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        <section>
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold">Latest offers</h2>
            <Link href="/dashboard/negotiations" className="link">All offers</Link>
          </div>
          {offers.error ? <LoadError what="Your offers" message={offers.error} onRetry={offers.reload} /> : null}
          {offers.loading ? <LoadingBlocks count={3} wrapper="grid gap-3" className="h-20" /> : null}
          {offers.data?.length === 0 ? <p className="text-steel">You have not sent an offer yet.</p> : null}
          {offers.data?.length ? (
            <ul className="panel divide-y">
              {offers.data.slice(0, SHOWN).map((offer) => (
                <li key={offer.id}>
                  <Link href={`/dashboard/negotiations?thread=${offer.id}`} className="block p-4 hover:bg-concrete">
                    <span className="block font-semibold leading-snug">{offer.vehicleTitle}</span>
                    <span className="mt-1 flex justify-between gap-3 text-sm text-steel">
                      <span className="tabular-nums">{formatMoney(offer.offerAmount, offer.currency)}</span>
                      <span>{formatDateTime(offer.lastMessageAt)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      </div>
    </>
  );
}
