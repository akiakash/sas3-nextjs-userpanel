"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import SendForBidModal from "@/components/customer/SendForBidModal";
import { EmptyState, LoadError, LoadingBlocks } from "@/components/ui/states";
import { PageTitle } from "@/components/ui/page-title";
import { LotCard } from "@/features/auction/components/LotCard";
import { useLoad } from "@/hooks/use-load";
import { ApiError } from "@/lib/api-client";
import type { AuctionLot } from "@/lib/auction-api";
import { listCustomerWishlist, removeWishlistItem, type CustomerWishlistItem } from "@/lib/customer-wishlist-api";

const GRID = "grid gap-5 sm:grid-cols-2 xl:grid-cols-3";

function toAuctionLot(item: CustomerWishlistItem): AuctionLot {
  return {
    lotId: item.lotId,
    bid: item.bid ?? "",
    auctRef: item.auctRef ?? "",
    lotDate: item.lotDate ?? "",
    auctionName: item.auctionName ?? "",
    company: item.company ?? "",
    modelNameEn: item.modelNameEn ?? "",
    modelTypeEn: item.modelTypeEn ?? "",
    gradeEn: item.gradeEn ?? "",
    colorEn: item.colorEn ?? "",
    scoresEn: item.scoresEn ?? "",
    modelYearEn: item.modelYearEn ?? "",
    mileage: item.mileage ?? "",
    displacement: item.displacement ?? "",
    transmissionEn: item.transmissionEn ?? "",
    equipmentEn: item.equipmentEn ?? undefined,
    startPrice: item.startPrice ?? "",
    endPrice: item.endPrice ?? "",
    averagePrice: "",
    resultEn: item.resultEn ?? undefined,
    imageUrls: item.imageUrls ?? [],
  };
}

export default function WishlistPage() {
  const items = useLoad(listCustomerWishlist);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [offerLot, setOfferLot] = useState<AuctionLot | null>(null);

  async function remove(item: CustomerWishlistItem) {
    setRemovingId(item.id);
    try {
      await removeWishlistItem(item.id);
      items.setData((current) => current.filter((other) => other.id !== item.id));
      toast.success("Removed from saved lots");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "The lot was not removed. Try again.");
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <>
      <PageTitle title="Saved lots" text="Lots you marked to look at again. Send your offer before the auction day." />
      {items.error ? <LoadError what="Your saved lots" message={items.error} onRetry={items.reload} /> : null}
      {items.loading ? <LoadingBlocks count={3} wrapper={GRID} className="h-[420px]" /> : null}
      {items.data?.length === 0 ? (
        <EmptyState title="No saved lots" text="Press Save on an auction lot to keep it here.">
          <Link href="/vehicles/auction" className="btn btn-red">Search auctions</Link>
        </EmptyState>
      ) : null}
      {items.data?.length ? (
        <div className={GRID}>
          {items.data.map((item) => {
            const lot = toAuctionLot(item);
            return (
              <LotCard key={item.id} lot={lot}>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" className="btn btn-line btn-sm" disabled={removingId === item.id} onClick={() => void remove(item)}>{removingId === item.id ? "Removing…" : "Remove"}</button>
                  <button type="button" className="btn btn-red btn-sm" onClick={() => setOfferLot(lot)}>Send offer</button>
                </div>
              </LotCard>
            );
          })}
        </div>
      ) : null}
      <SendForBidModal lot={offerLot} onClose={() => setOfferLot(null)} />
    </>
  );
}
