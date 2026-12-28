"use client";

import { useState } from "react";
import { CarFront } from "lucide-react";
import { orderStage, STAGE_TOTAL } from "@/lib/order-stage";
import type { PortalOrder } from "@/lib/portal-api";
import { cn } from "@/lib/utils";

export function OrderPhoto({ order, className }: { order: PortalOrder; className?: string }) {
  const [failed, setFailed] = useState(false);
  // The second photo is usually the whole car.
  const url = order.photos[1] ?? order.photos[0];
  if (!url || failed) {
    return <span className={cn("grid shrink-0 place-items-center rounded-sm bg-concrete text-steel", className)}><CarFront size={22} strokeWidth={1.5} aria-hidden /></span>;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="" loading="lazy" className={cn("shrink-0 rounded-sm bg-concrete object-cover", className)} onError={() => setFailed(true)} />;
}

export function orderName(order: PortalOrder): string {
  return [order.manufactureYear, order.makeModel].filter(Boolean).join(" ") || `Order ${order.stockNumber}`;
}

/** Where the car is now: the stage in words and a bar with one part for each stage. */
export function OrderProgress({ status, className }: { status: string | null; className?: string }) {
  const stage = orderStage(status);
  if (stage.step === null) {
    return <span className={className}><span className={cn("tag", stage.tone === "stop" && "tag-stop")}>{stage.label}</span></span>;
  }
  const done = stage.tone === "go";
  return (
    <div className={cn("min-w-0", className)}>
      <p className="flex items-baseline justify-between gap-3">
        <span className={cn("font-semibold", done && "text-go")}>{stage.label}</span>
        <span className="whitespace-nowrap text-sm text-steel">{done ? "" : `Step ${stage.step} of ${STAGE_TOTAL}`}</span>
      </p>
      <div className="mt-1.5 flex gap-[3px]" aria-hidden>
        {Array.from({ length: STAGE_TOTAL }, (_, index) => (
          <span key={index} className={cn("h-1.5 flex-1 rounded-[1px]", index < (stage.step ?? 0) ? (done ? "bg-go" : "bg-red") : "bg-line")} />
        ))}
      </div>
    </div>
  );
}
