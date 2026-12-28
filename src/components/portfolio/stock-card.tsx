"use client";

import Link from "next/link";
import PhotoSlideshow from "@/components/home/PhotoSlideshow";
import type { PortalStock } from "@/lib/portal-api";
import { formatStockPrice, formatUnit } from "@/lib/format";

export function StockCard({ stock, onAsk }: { stock: PortalStock; onAsk: (stock: PortalStock) => void }) {
  const href = `/vehicles/stock/${encodeURIComponent(stock.id)}`;
  return (
    <article className="panel flex flex-col overflow-hidden">
      <PhotoSlideshow urls={stock.photos} alt={stock.vehicleTitle} className="aspect-[3/2]" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="line-clamp-2 font-semibold leading-snug">
            <Link href={href} className="hover:text-red hover:underline">{stock.vehicleTitle}</Link>
          </h3>
          <p className="mt-0.5 text-sm text-steel">Stock {stock.stockNumber}{stock.mileageKm != null ? `, ${formatUnit(stock.mileageKm, "km")}` : ""}</p>
        </div>
        <p className="mt-auto text-xl font-semibold tabular-nums">{formatStockPrice(stock.salePrice)}</p>
        <div className="grid grid-cols-2 gap-2">
          <Link href={href} className="btn btn-line btn-sm">Details</Link>
          <button type="button" className="btn btn-red btn-sm" onClick={() => onAsk(stock)}>Ask about it</button>
        </div>
      </div>
    </article>
  );
}
