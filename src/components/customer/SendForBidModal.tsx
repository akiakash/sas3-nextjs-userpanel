"use client";

import type { AuctionLot } from "@/lib/auction-api";
import { formatAuctionPrice, lotTitle, lotYen } from "@/features/auction/auction-utils";
import { formatDay } from "@/lib/format";
import { OfferDialog } from "./OfferDialog";

export default function SendForBidModal({ lot, onClose }: { lot: AuctionLot | null; onClose: () => void }) {
  if (!lot) return null;
  return (
    <OfferDialog
      key={lot.lotId}
      heading="Send an offer"
      title={lotTitle(lot)}
      facts={[
        { label: "Lot", value: lot.bid || "—" },
        { label: "Auction", value: lot.auctionName || "—" },
        { label: "Auction day", value: formatDay(lot.lotDate) },
        { label: "Start price", value: formatAuctionPrice(lot.startPrice, { allowZero: true }) },
      ]}
      suggestedOffer={lotYen(lot.startPrice)}
      target={{ lotId: lot.lotId }}
      onClose={onClose}
    />
  );
}
