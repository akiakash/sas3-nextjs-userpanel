"use client";

import { useState } from "react";
import { CarFront, Expand } from "lucide-react";
import { AuctionPhotoLightbox } from "@/features/auction/components/AuctionPhotoLightbox";
import { cn } from "@/lib/utils";

/** Large photo with small ones under it. The large photo opens the full-screen viewer. */
export default function PhotoGallery({ urls, alt }: { urls: string[]; alt: string }) {
  const photos = urls.filter((url) => typeof url === "string" && url.trim());
  const [index, setIndex] = useState(photos.length > 1 ? 1 : 0);
  const [open, setOpen] = useState(false);

  if (photos.length === 0) {
    return (
      <div className="grid aspect-[4/3] place-items-center rounded-lg bg-concrete text-steel">
        <span className="grid justify-items-center gap-2"><CarFront size={36} strokeWidth={1.5} aria-hidden />No photos yet</span>
      </div>
    );
  }
  return (
    <div>
      <button type="button" className="group relative block w-full overflow-hidden rounded-lg bg-concrete" onClick={() => setOpen(true)} aria-label={`Open photo ${index + 1} of ${photos.length}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photos[index]} alt={alt} className="aspect-[4/3] w-full object-cover" />
        <span className="absolute bottom-0 right-0 flex h-9 items-center gap-2 bg-ink/80 px-3 text-sm text-white"><Expand size={15} aria-hidden /> {index + 1} / {photos.length}</span>
      </button>
      {photos.length > 1 ? (
        <ul className="mt-2 grid grid-cols-5 gap-2 sm:grid-cols-6 lg:grid-cols-7">
          {photos.map((url, position) => (
            <li key={`${url}-${position}`}>
              <button
                type="button"
                aria-label={`Show photo ${position + 1}`}
                aria-pressed={position === index}
                onClick={() => setIndex(position)}
                className={cn("block w-full overflow-hidden rounded-sm bg-concrete outline-offset-1", position === index && "outline-2 outline-red")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {open ? <AuctionPhotoLightbox images={photos} index={index} title={alt} onClose={() => setOpen(false)} onIndexChange={setIndex} /> : null}
    </div>
  );
}
