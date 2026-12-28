"use client";

import { useState } from "react";
import { CarFront, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Card photo with buttons to look through the rest. Starts at the second photo, which is usually the car. */
export default function PhotoSlideshow({ urls, alt, className }: { urls: string[]; alt: string; className?: string }) {
  const [broken, setBroken] = useState<ReadonlySet<string>>(new Set());
  const [position, setPosition] = useState<number | null>(null);
  const photos = urls.filter((url) => typeof url === "string" && url.trim() && !broken.has(url));

  if (photos.length === 0) {
    return (
      <div className={cn("grid aspect-[4/3] place-items-center bg-concrete text-steel", className)}>
        <span className="grid justify-items-center gap-1 text-sm"><CarFront size={28} strokeWidth={1.5} aria-hidden />No photo yet</span>
      </div>
    );
  }

  const index = Math.min(position ?? (photos.length > 1 ? 1 : 0), photos.length - 1);
  const move = (step: number) => setPosition((index + step + photos.length) % photos.length);

  return (
    <div className={cn("group/photo relative aspect-[4/3] overflow-hidden bg-concrete", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photos[index]}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover"
        onError={() => setBroken((current) => new Set(current).add(photos[index]))}
      />
      {photos.length > 1 ? (
        <>
          {[{ step: -1, label: "Previous photo", side: "left-0", Icon: ChevronLeft }, { step: 1, label: "Next photo", side: "right-0", Icon: ChevronRight }].map(({ step, label, side, Icon }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              onClick={() => move(step)}
              className={cn(
                "absolute bottom-0 z-10 grid h-9 w-9 place-items-center bg-white/90 text-ink hover:bg-white",
                side,
              )}
            >
              <Icon size={18} aria-hidden />
            </button>
          ))}
          <span className="absolute bottom-0 left-1/2 grid h-7 -translate-x-1/2 place-items-center bg-ink/75 px-2.5 text-[12.5px] tabular-nums text-white">
            {index + 1} / {photos.length}
          </span>
        </>
      ) : null}
    </div>
  );
}
