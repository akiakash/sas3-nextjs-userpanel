"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import StockInquireModal from "@/components/customer/StockInquireModal";
import PhotoGallery from "@/components/home/StockPhotoCollage";
import { LoadError, LoadingBlocks } from "@/components/ui/states";
import { useLoad } from "@/hooks/use-load";
import { formatStockPrice, formatUnit } from "@/lib/format";
import { getPortalStock, type PortalStock } from "@/lib/portal-api";

function facts(stock: PortalStock): Array<[string, string | null | undefined]> {
  const built = stock.manufactureYear
    ? [stock.manufactureMonth ? String(stock.manufactureMonth).padStart(2, "0") : null, stock.manufactureYear].filter(Boolean).join("/")
    : null;
  return [
    ["Stock number", stock.stockNumber],
    ["Built", built],
    ["Make", stock.make],
    ["Model", stock.modelName],
    ["Model code", stock.modelCode],
    ["Chassis", stock.chassisNumber],
    ["Mileage", stock.mileageKm != null ? formatUnit(stock.mileageKm, "km") : null],
    ["Colour", stock.color],
    ["Fuel", stock.fuelType],
    ["Gearbox", stock.transmission],
  ];
}

export default function StockDetailPage() {
  const { id } = useParams<{ id: string }>();
  const load = useCallback(() => getPortalStock(id), [id]);
  const { data: stock, error, loading, reload } = useLoad(load);
  const [asking, setAsking] = useState(false);

  return (
    <>
      <Link href="/vehicles/stock" className="link inline-flex items-center gap-2"><ArrowLeft size={16} aria-hidden /> Cars in stock</Link>
      <div className="mt-5">
        {error ? <LoadError what="This car" message={error} onRetry={reload} /> : null}
        {loading ? <LoadingBlocks count={2} wrapper="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]" className="h-[420px]" /> : null}
        {stock ? (
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
            <PhotoGallery urls={stock.photos} alt={stock.vehicleTitle} />
            <div className="lg:sticky lg:top-[100px]">
              <h1 className="display text-3xl lg:text-4xl">{stock.vehicleTitle}</h1>
              <p className="display mt-4 text-3xl tabular-nums">{formatStockPrice(stock.salePrice)}</p>
              <button type="button" className="btn btn-red mt-5 w-full" onClick={() => setAsking(true)}>Ask about this car</button>
              <dl className="sheet mt-6 grid-cols-2">
                {facts(stock).filter(([, value]) => value?.trim()).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>
            </div>
          </div>
        ) : null}
      </div>
      <StockInquireModal stock={asking && stock ? stock : null} onClose={() => setAsking(false)} />
    </>
  );
}
