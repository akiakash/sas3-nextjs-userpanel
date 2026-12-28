"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import StockInquireModal from "@/components/customer/StockInquireModal";
import { StockCard } from "@/components/portfolio/stock-card";
import { EmptyState, LoadError, LoadingBlocks } from "@/components/ui/states";
import { useLoad } from "@/hooks/use-load";
import { listPortalStock, type PortalStock } from "@/lib/portal-api";

const GRID = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
const loadStock = async () => (await listPortalStock()).data;

const SORTS = {
  newest: { label: "Newest first", compare: null },
  low: { label: "Lowest price", compare: (a: number, b: number) => a - b },
  high: { label: "Highest price", compare: (a: number, b: number) => b - a },
} as const;
type Sort = keyof typeof SORTS;

function sortStock(list: PortalStock[], sort: Sort): PortalStock[] {
  const { compare } = SORTS[sort];
  if (!compare) return list;
  // Cars without a price stay at the end.
  const priced = list.filter((stock) => Number(stock.salePrice) > 0);
  const others = list.filter((stock) => !(Number(stock.salePrice) > 0));
  return [...priced.sort((a, b) => compare(Number(a.salePrice), Number(b.salePrice))), ...others];
}

export default function StockListView() {
  const stock = useLoad(loadStock);
  const [query, setQuery] = useState("");
  const [make, setMake] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [asked, setAsked] = useState<PortalStock | null>(null);

  const makes = useMemo(
    () => [...new Set((stock.data ?? []).map((item) => item.make?.trim()).filter((value): value is string => Boolean(value)))].sort(),
    [stock.data],
  );
  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const found = (stock.data ?? []).filter((item) => {
      if (make && item.make?.trim() !== make) return false;
      const text = [item.vehicleTitle, item.stockNumber, item.chassisNumber, item.modelCode, item.color].join(" ").toLowerCase();
      return words.every((word) => text.includes(word));
    });
    return sortStock(found, sort);
  }, [stock.data, query, make, sort]);

  return (
    <>
      <h1 className="display text-4xl">Cars in stock</h1>
      <p className="mt-3 max-w-[60ch] text-steel">Cars you can buy now, with no auction to wait for. Ask about one and we reply in your account.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_200px_180px]">
        <label className="relative">
          <span className="sr-only">Search cars in stock</span>
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-steel" aria-hidden />
          <input type="search" className="control pl-10" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Make, model, chassis or stock number" />
        </label>
        <select className="control" aria-label="Make" value={make} onChange={(event) => setMake(event.target.value)}>
          <option value="">All makes</option>
          {makes.map((option) => <option key={option}>{option}</option>)}
        </select>
        <select className="control" aria-label="Sort" value={sort} onChange={(event) => setSort(event.target.value as Sort)}>
          {Object.entries(SORTS).map(([key, option]) => <option key={key} value={key}>{option.label}</option>)}
        </select>
      </div>
      <p className="my-5 text-steel" role="status">{stock.data ? `${shown.length} ${shown.length === 1 ? "car" : "cars"}` : stock.loading ? "Loading cars…" : ""}</p>
      {stock.error ? <LoadError what="The cars in stock" message={stock.error} onRetry={stock.reload} /> : null}
      {stock.loading ? <LoadingBlocks count={8} wrapper={GRID} className="h-[370px]" /> : null}
      {stock.data && shown.length === 0 ? (
        <EmptyState
          title={stock.data.length ? "No cars match" : "No cars in stock today"}
          text={stock.data.length ? "Try another make or fewer words." : "Search the auctions, or ask us to find a car for you."}
        />
      ) : null}
      {stock.data && shown.length > 0 ? (
        <div className={GRID}>{shown.map((item) => <StockCard key={item.id} stock={item} onAsk={setAsked} />)}</div>
      ) : null}
      <StockInquireModal stock={asked} onClose={() => setAsked(null)} />
    </>
  );
}
