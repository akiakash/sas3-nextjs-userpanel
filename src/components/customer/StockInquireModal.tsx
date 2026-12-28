"use client";

import type { PortalStock } from "@/lib/portal-api";
import { formatStockPrice } from "@/lib/format";
import { OfferDialog } from "./OfferDialog";

export default function StockInquireModal({ stock, onClose }: { stock: PortalStock | null; onClose: () => void }) {
  if (!stock) return null;
  const price = Number(stock.salePrice);
  return (
    <OfferDialog
      key={stock.id}
      heading="Ask about this car"
      title={stock.vehicleTitle}
      facts={[
        { label: "Stock number", value: stock.stockNumber },
        { label: "Chassis", value: stock.chassisNumber || "—" },
        { label: "Price", value: formatStockPrice(stock.salePrice) },
      ]}
      suggestedOffer={price > 0 ? Math.round(price) : null}
      target={{ orderEntryId: stock.id }}
      onClose={onClose}
    />
  );
}
