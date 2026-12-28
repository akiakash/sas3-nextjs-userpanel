"use client";

import { useState } from "react";
import StockInquireModal from "@/components/customer/StockInquireModal";
import { StockCard } from "@/components/portfolio/stock-card";
import { LoadError, LoadingBlocks } from "@/components/ui/states";
import { useLoad } from "@/hooks/use-load";
import { listPortalStock, type PortalStock } from "@/lib/portal-api";
import { Section } from "./Section";

const GRID = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3";
const SHOWN = 6;

const loadStock = async () => {
  const { data } = await listPortalStock();
  return data.filter((stock) => stock.photos.some(Boolean)).slice(0, SHOWN);
};

export default function FeaturedStock() {
  const stock = useLoad(loadStock);
  const [asked, setAsked] = useState<PortalStock | null>(null);
  // With nothing in stock there is nothing to show, so the section stays away.
  if (stock.data?.length === 0) return null;
  return (
    <Section
      tinted
      title="In stock now"
      text="Cars you can buy now, with no auction to wait for."
      link={{ href: "/vehicles/stock", label: "All cars in stock" }}
    >
      {stock.error ? <LoadError what="The cars in stock" message={stock.error} onRetry={stock.reload} /> : null}
      {stock.loading ? <LoadingBlocks count={3} wrapper={GRID} className="h-[400px]" /> : null}
      {stock.data ? (
        <div className={GRID}>{stock.data.map((item) => <StockCard key={item.id} stock={item} onAsk={setAsked} />)}</div>
      ) : null}
      <StockInquireModal stock={asked} onClose={() => setAsked(null)} />
    </Section>
  );
}
