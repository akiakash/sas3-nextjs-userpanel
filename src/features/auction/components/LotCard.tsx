"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import PhotoSlideshow from "@/components/home/PhotoSlideshow";
import type { AuctionLot } from "@/lib/auction-api";
import { formatDay } from "@/lib/format";
import { formatAuctionPrice, formatLotMileage, lotTitle } from "../auction-utils";

/** One auction lot as a small auction sheet. `children` are the actions. */
export function LotCard({ lot, children }: { lot: AuctionLot; children?: ReactNode }) {
  const title = lotTitle(lot);
  const href = `/vehicles/auction/${encodeURIComponent(lot.lotId)}`;
  return (
    <article className="panel flex flex-col overflow-hidden">
      <div className="relative">
        <PhotoSlideshow urls={lot.imageUrls} alt={title} />
        <span className="plate absolute left-0 top-0 rounded-none rounded-br-[3px]">Lot {lot.bid || "—"}</span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="line-clamp-2 font-semibold leading-snug">
              <Link href={href} className="hover:text-red hover:underline">{title}</Link>
            </h3>
            <p className="mt-0.5 text-sm text-steel">{[lot.auctionName, formatDay(lot.lotDate)].filter((part) => part && part !== "—").join(", ")}</p>
          </div>
          {lot.scoresEn ? <span className="grade" title="Auction grade">{lot.scoresEn}</span> : null}
        </div>
        <dl className="sheet mt-auto grid-cols-2">
          <div><dt>Mileage</dt><dd>{formatLotMileage(lot.mileage)}</dd></div>
          <div><dt>Gearbox</dt><dd>{lot.transmissionEn || "—"}</dd></div>
          <div className="col-span-2">
            <dt>Start price</dt>
            <dd className="!text-lg !leading-6">{formatAuctionPrice(lot.startPrice, { allowZero: true })}</dd>
          </div>
        </dl>
        {children ?? <Link href={href} className="btn btn-line btn-sm">View lot</Link>}
      </div>
    </article>
  );
}
