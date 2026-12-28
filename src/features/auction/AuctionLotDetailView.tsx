'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Heart } from 'lucide-react';
import SendForBidModal from '@/components/customer/SendForBidModal';
import PhotoGallery from '@/components/home/StockPhotoCollage';
import { LoadError, LoadingBlocks } from '@/components/ui/states';
import { useLoad } from '@/hooks/use-load';
import { useSavedLots } from '@/hooks/use-saved-lots';
import { type AuctionLot, getLot, getUssImages } from '@/lib/auction-api';
import { formatDay, formatUnit } from '@/lib/format';
import { cn } from '@/lib/utils';
import { formatAuctionPrice, formatAuctionResult, formatAuctionResultPrice, formatLotMileage, formatPastPrices, lotTitle } from './auction-utils';

export default function AuctionLotDetailView() {
  const params = useParams<{ lotId: string }>();
  const router = useRouter();
  const lotId = decodeURIComponent(params.lotId);
  const load = useCallback(() => getLot(lotId), [lotId]);
  const { data: lot, error, loading, reload } = useLoad(load);

  // Opened from the results, Back keeps the search. Opened from a link, it goes to the search page.
  function goBack(event: React.MouseEvent) {
    if (window.history.length <= 1) return;
    event.preventDefault();
    router.back();
  }

  return (
    <>
      <Link href="/vehicles/auction" onClick={goBack} className="link inline-flex items-center gap-2"><ArrowLeft size={16} aria-hidden /> Back</Link>
      <div className="mt-5">
        {error ? <LoadError what="This lot" message={error} onRetry={reload} /> : null}
        {loading ? <LoadingBlocks count={2} wrapper="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]" className="h-[420px]" /> : null}
        {lot ? <LotDetail lot={lot} /> : null}
      </div>
    </>
  );
}

function LotDetail({ lot }: { lot: AuctionLot }) {
  const { saved, busyId, toggle } = useSavedLots();
  const [offering, setOffering] = useState(false);
  const title = lotTitle(lot);
  const isSaved = saved.has(lot.lotId);
  const result = formatAuctionResult(lot);
  const past = formatPastPrices(lot.averagePrice);
  const facts: Array<[string, string]> = [
    ['Auction', lot.auctionName],
    ['Auction day', formatDay(lot.lotDate)],
    ['Year', lot.modelYearEn],
    ['Mileage', formatLotMileage(lot.mileage)],
    ['Engine', formatUnit(lot.displacement, 'cc')],
    ['Gearbox', lot.transmissionEn],
    ['Chassis', lot.modelTypeEn],
    ['Model grade', lot.gradeEn],
    ['Colour', lot.colorEn],
    ['Auction reference', lot.auctRef],
  ];

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
      <PhotoGallery urls={lot.imageUrls} alt={title} />
      <div className="lg:sticky lg:top-[100px] lg:row-span-2">
        <div className="flex flex-wrap items-center gap-3"><span className="plate">Lot {lot.bid || '—'}</span><span className={cn('tag', result.tone === 'available' ? 'tag-go' : result.tone === 'sold' ? 'tag-stop' : 'tag-wait')}>{result.label}</span></div>
        <div className="mt-4 flex items-start justify-between gap-4">
          <h1 className="display text-3xl lg:text-4xl">{title}</h1>
          {lot.scoresEn ? <span className="grade h-14 min-w-14 text-2xl" title="Auction grade">{lot.scoresEn}</span> : null}
        </div>
        <p className="mt-5 text-steel">Start price</p>
        <p className="display text-3xl tabular-nums">{formatAuctionPrice(lot.startPrice, { allowZero: true })}</p>
        {result.tone !== 'available' ? <p className="mt-1 text-steel">Result price {formatAuctionResultPrice(lot.endPrice, result.tone)}</p> : null}
        {past ? <p className="mt-1 text-steel">Usually sells for {past.average}. Past prices were {past.range}.</p> : null}
        <div className="mt-5 grid grid-cols-[1fr_auto] gap-3">
          <button type="button" className="btn btn-red" onClick={() => setOffering(true)}>Send offer</button>
          <button type="button" className="btn btn-line" aria-pressed={isSaved} disabled={busyId !== null} onClick={() => void toggle(lot.lotId)}>
            <Heart size={17} className={cn(isSaved && 'fill-red text-red')} aria-hidden /> {isSaved ? 'Saved' : 'Save'}
          </button>
        </div>
        <dl className="sheet mt-6 grid-cols-2">
          {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value?.trim() || '—'}</dd></div>)}
          {lot.equipmentEn ? <div className="col-span-2"><dt>Equipment</dt><dd>{lot.equipmentEn}</dd></div> : null}
        </dl>
      </div>
      <AuctionSheetImages lot={lot} />
      <SendForBidModal lot={offering ? lot : null} onClose={() => setOffering(false)} />
    </div>
  );
}

/** Extra pictures of the auction sheet. They come from the auction house, so they load only when asked for. */
function AuctionSheetImages({ lot }: { lot: AuctionLot }) {
  const [images, setImages] = useState<string[] | null>(null);
  const [state, setState] = useState<'idle' | 'loading' | 'failed'>('idle');

  async function load() {
    setState('loading');
    try {
      const response = await getUssImages({ date: lot.lotDate, auctionId: lot.auctRef, lotNumber: lot.bid });
      setImages(response.imagesUrls ?? []);
      setState('idle');
    } catch {
      setState('failed');
    }
  }

  return (
    <section className="border-t pt-6">
      <h2 className="text-lg font-semibold">Auction sheet</h2>
      {images?.length ? <div className="mt-4"><PhotoGallery urls={images} alt="Auction sheet" /></div> : (
        <>
          <p className="mt-1 max-w-[60ch] text-steel">
            {images ? 'The auction house has no sheet pictures for this lot. Ask us and we will check it for you.'
              : state === 'failed' ? 'The pictures did not load. Not every auction house shares them.'
                : 'Get the original sheet pictures from the auction house. This can take up to a minute.'}
          </p>
          {images ? null : <button type="button" className="btn btn-line mt-4" disabled={state === 'loading'} onClick={() => void load()}>{state === 'loading' ? 'Getting pictures…' : state === 'failed' ? 'Try again' : 'Get sheet pictures'}</button>}
        </>
      )}
    </section>
  );
}
