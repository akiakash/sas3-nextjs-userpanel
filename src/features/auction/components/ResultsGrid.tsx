'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CarFront, Heart } from 'lucide-react';
import type { AuctionLot } from '@/lib/auction-api';
import { formatDay, formatUnit } from '@/lib/format';
import { cn } from '@/lib/utils';
import { formatAuctionPrice, formatAuctionResult, formatAuctionResultPrice, formatLotMileage, formatPastPrices, lotTitle } from '../auction-utils';

const TONE = { available: 'tag-go', sold: 'tag-stop', unsold: 'tag-wait', neutral: '' } as const;
const THUMBS = 3;

type RowProps = {
  lot: AuctionLot;
  saved: boolean;
  saving: boolean;
  onSave: (lotId: string) => void;
  onOffer: (lot: AuctionLot) => void;
  onPhotos: (lot: AuctionLot, index: number) => void;
};

function LotPhotos({ lot, onPhotos }: Pick<RowProps, 'lot' | 'onPhotos'>) {
  const [broken, setBroken] = useState<ReadonlySet<number>>(new Set());
  const shown = lot.imageUrls.slice(0, THUMBS).map((url, index) => ({ url, index })).filter((photo) => !broken.has(photo.index));
  if (shown.length === 0) {
    return <div className="grid aspect-[4/3] place-items-center rounded-sm bg-concrete text-steel"><CarFront size={28} strokeWidth={1.5} aria-label="No photo yet" /></div>;
  }
  // The second photo is usually the whole car, the first the auction sheet.
  const main = shown[1] ?? shown[0];
  const small = shown.filter((photo) => photo !== main);
  const photo = ({ url, index }: { url: string; index: number }, className: string) => (
    <button key={index} type="button" className={cn('overflow-hidden rounded-sm bg-concrete', className)} onClick={() => onPhotos(lot, index)} aria-label={`Open photo ${index + 1} of lot ${lot.bid}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="" loading="lazy" className="h-full w-full object-cover hover:opacity-90" onError={() => setBroken((current) => new Set(current).add(index))} />
    </button>
  );
  return (
    <div className="grid grid-cols-2 gap-1">
      {photo(main, 'col-span-2 aspect-[4/3]')}
      {small.map((item) => photo(item, 'aspect-[3/2] max-sm:hidden'))}
    </div>
  );
}

function LotRow({ lot, saved, saving, onSave, onOffer, onPhotos }: RowProps) {
  const title = lotTitle(lot);
  const href = `/vehicles/auction/${encodeURIComponent(lot.lotId)}`;
  const result = formatAuctionResult(lot);
  const past = formatPastPrices(lot.averagePrice);
  return (
    <li className="panel grid gap-4 p-4 sm:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[216px_minmax(0,1fr)_196px] xl:gap-5">
      <LotPhotos lot={lot} onPhotos={onPhotos} />
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-steel">
              <span className="plate">Lot {lot.bid || '—'}</span>
              {[lot.auctionName, formatDay(lot.lotDate)].filter(Boolean).join(', ')}
            </p>
            <h2 className="mt-2 text-lg font-semibold leading-snug"><Link href={href} className="hover:text-red hover:underline">{title}</Link></h2>
          </div>
          {lot.scoresEn ? <span className="grade" title="Auction grade">{lot.scoresEn}</span> : null}
        </div>
        <dl className="sheet mt-auto grid-cols-2 md:grid-cols-3">
          <div><dt>Mileage</dt><dd>{formatLotMileage(lot.mileage)}</dd></div>
          <div><dt>Engine</dt><dd>{formatUnit(lot.displacement, 'cc')}</dd></div>
          <div><dt>Gearbox</dt><dd>{lot.transmissionEn || '—'}</dd></div>
          <div><dt>Chassis</dt><dd>{lot.modelTypeEn || '—'}</dd></div>
          <div><dt>Model grade</dt><dd>{lot.gradeEn || '—'}</dd></div>
          <div><dt>Colour</dt><dd>{lot.colorEn || '—'}</dd></div>
        </dl>
        {lot.equipmentEn ? <p className="line-clamp-1 text-sm text-steel" title={lot.equipmentEn}>Equipment: {lot.equipmentEn}</p> : null}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4 sm:col-span-2 xl:col-span-1 xl:flex-col xl:items-stretch xl:border-l xl:pl-5">
        <div>
          <span className={cn('tag', TONE[result.tone])}>{result.label}</span>
          <p className="mt-3 text-sm text-steel">Start price</p>
          <p className="text-xl font-semibold tabular-nums">{formatAuctionPrice(lot.startPrice, { allowZero: true })}</p>
          {result.tone !== 'available' ? <p className="mt-1 text-sm text-steel">Result {formatAuctionResultPrice(lot.endPrice, result.tone)}</p> : null}
          {past ? <p className="mt-1 text-sm text-steel" title={`Past prices ${past.range}`}>Usually sells for {past.average}</p> : null}
        </div>
        <div className="flex flex-1 justify-end gap-2 xl:grid xl:flex-none xl:justify-stretch">
          <button type="button" className="btn btn-red btn-sm" onClick={() => onOffer(lot)}>Send offer</button>
          <button type="button" className="btn btn-line btn-sm" aria-pressed={saved} disabled={saving} onClick={() => onSave(lot.lotId)}>
            <Heart size={15} className={cn(saved && 'fill-red text-red')} aria-hidden /> {saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
    </li>
  );
}

export function LotResults({ lots, refreshing, ...actions }: Omit<RowProps, 'lot' | 'saved' | 'saving'> & {
  lots: AuctionLot[];
  refreshing: boolean;
  savedIds: ReadonlySet<string>;
  savingId: string | null;
}) {
  const { savedIds, savingId, ...rowActions } = actions;
  return (
    <ul className={cn('grid gap-4', refreshing && 'opacity-60')} aria-busy={refreshing}>
      {lots.map((lot) => <LotRow key={lot.lotId} lot={lot} saved={savedIds.has(lot.lotId)} saving={savingId === lot.lotId} {...rowActions} />)}
    </ul>
  );
}

export function Pager({ page, pages, disabled, onChange }: { page: number; pages: number; disabled: boolean; onChange: (page: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-4">
      <button type="button" className="btn btn-line btn-sm" disabled={disabled || page === 0} onClick={() => onChange(page - 1)}>Previous</button>
      <span className="tabular-nums">Page {(page + 1).toLocaleString('en-US')} of {pages.toLocaleString('en-US')}</span>
      <button type="button" className="btn btn-line btn-sm" disabled={disabled || page + 1 >= pages} onClick={() => onChange(page + 1)}>Next</button>
    </nav>
  );
}
