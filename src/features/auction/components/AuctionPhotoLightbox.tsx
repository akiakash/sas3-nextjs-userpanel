'use client';

import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cn } from '@/lib/utils';

/** Full-screen photo viewer. Arrow keys change the photo, Esc closes. */
export function AuctionPhotoLightbox({ images, index, title, onClose, onIndexChange }: {
  images: string[];
  index: number;
  title: string;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' && index > 0) onIndexChange(index - 1);
      if (event.key === 'ArrowRight' && index < images.length - 1) onIndexChange(index + 1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [images.length, index, onIndexChange]);

  const arrow = 'absolute top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-sm bg-white text-ink hover:bg-concrete';

  return (
    <DialogPrimitive.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/95" />
        <DialogPrimitive.Content aria-describedby={undefined} className="fixed inset-0 z-50 flex flex-col gap-3 p-3 text-white outline-none sm:p-5">
          <div className="flex items-center justify-between gap-4">
            <DialogPrimitive.Title className="min-w-0 truncate font-semibold">{title}</DialogPrimitive.Title>
            <div className="flex shrink-0 items-center gap-4">
              <span className="tabular-nums">{index + 1} / {images.length}</span>
              <DialogPrimitive.Close className="grid h-11 w-11 place-items-center rounded-sm bg-white text-ink hover:bg-concrete" aria-label="Close photos"><X size={20} aria-hidden /></DialogPrimitive.Close>
            </div>
          </div>
          <div className="relative min-h-0 flex-1" onClick={onClose}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[index]} alt={`${title}, photo ${index + 1}`} className="mx-auto h-full max-w-full object-contain" onClick={(event) => event.stopPropagation()} />
            {index > 0 ? <button type="button" aria-label="Previous photo" className={cn(arrow, 'left-0')} onClick={(event) => { event.stopPropagation(); onIndexChange(index - 1); }}><ChevronLeft aria-hidden /></button> : null}
            {index < images.length - 1 ? <button type="button" aria-label="Next photo" className={cn(arrow, 'right-0')} onClick={(event) => { event.stopPropagation(); onIndexChange(index + 1); }}><ChevronRight aria-hidden /></button> : null}
          </div>
          {images.length > 1 ? (
            <div className="flex shrink-0 gap-2 overflow-x-auto p-1 thin-scroll sm:mx-auto">
              {images.map((url, position) => (
                <button key={`${url}-${position}`} type="button" aria-label={`Show photo ${position + 1}`} onClick={() => onIndexChange(position)} className={cn('h-14 w-20 shrink-0 overflow-hidden rounded-sm opacity-60 hover:opacity-100', position === index && 'opacity-100 outline-2 outline-white')}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
