'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import SendForBidModal from '@/components/customer/SendForBidModal';
import { EmptyState, LoadError, LoadingBlocks } from '@/components/ui/states';
import { useLoad } from '@/hooks/use-load';
import { useSavedLots } from '@/hooks/use-saved-lots';
import {
  type AuctionFilters,
  type AuctionLot,
  type SearchResult,
  getFilters,
  getModelCounts,
  mergeCascadeFilters,
  searchLots,
} from '@/lib/auction-api';
import { cn } from '@/lib/utils';
import { lotTitle } from './auction-utils';
import { AuctionPhotoLightbox } from './components/AuctionPhotoLightbox';
import { AuctionFilterPanel } from './components/MoreFiltersPanel';
import { LotResults, Pager } from './components/ResultsGrid';
import { type AuctionSelection, EMPTY_SELECTION, linkFor, pruneSelection, selectionChips, selectionFromLink, toSearchParams } from './selection';

const PER_PAGE = [20, 50, 100];
/** Several clicks on the filters in a row make one search. */
const SEARCH_DELAY_MS = 350;

const loadFilters = () => getFilters();

export default function AuctionSearchView() {
  const params = useSearchParams();
  const filters = useLoad(loadFilters);
  const heading = (
    <>
      <h1 className="display text-4xl">Auctions</h1>
      <p className="mt-3 max-w-[62ch] text-steel">Lots from the Japanese auction houses. Send us your best price and we bid for you on the day.</p>
    </>
  );

  if (filters.data) {
    const wanted = selectionFromLink(new URLSearchParams(params), filters.data);
    return <>{heading}<AuctionSearch key={filters.data.dates.join()} allFilters={filters.data} initial={wanted} /></>;
  }
  return (
    <>
      {heading}
      <div className="mt-8">
        {filters.error ? <LoadError what="The auctions" message={filters.error} onRetry={filters.reload} /> : (
          <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
            <div className="skeleton hidden h-[560px] lg:block" />
            <LoadingBlocks count={4} wrapper="grid gap-4" className="h-52" />
          </div>
        )}
      </div>
    </>
  );
}

function AuctionSearch({ allFilters, initial }: { allFilters: AuctionFilters; initial: AuctionSelection }) {
  const [selection, setSelection] = useState(initial);
  const [filters, setFilters] = useState(allFilters);
  const [modelCounts, setModelCounts] = useState<Record<string, number>>({});
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(PER_PAGE[0]);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState('');
  const [searching, setSearching] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [offerLot, setOfferLot] = useState<AuctionLot | null>(null);
  const [photos, setPhotos] = useState<{ lot: AuctionLot; index: number } | null>(null);
  const savedLots = useSavedLots();
  const latestSearch = useRef(0);
  const topRef = useRef<HTMLDivElement>(null);

  const change = useCallback((patch: Partial<AuctionSelection>) => {
    setSelection((current) => ({ ...current, ...patch }));
    setPage(0);
  }, []);

  const search = useCallback(async () => {
    const request = ++latestSearch.current;
    setSearching(true);
    setError('');
    try {
      const found = await searchLots(toSearchParams(selection, page, perPage));
      if (request === latestSearch.current) setResult(found);
    } catch (err) {
      if (request !== latestSearch.current) return;
      setError(err instanceof Error && err.message !== 'Failed to fetch' ? err.message : 'Check your internet connection.');
    } finally {
      if (request === latestSearch.current) setSearching(false);
    }
  }, [selection, page, perPage]);

  useEffect(() => {
    const timer = window.setTimeout(() => void search(), SEARCH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [search]);

  // Kept in the address, so Back from a lot returns to the same search.
  const link = linkFor(selection);
  useEffect(() => {
    window.history.replaceState(null, '', link ? `?${link}` : window.location.pathname);
  }, [link]);

  const makeKey = selection.makes.join('|');
  const modelKey = selection.models.join('|');
  useEffect(() => {
    let cancelled = false;
    const makes = makeKey ? makeKey.split('|') : [];
    const models = modelKey ? modelKey.split('|') : [];
    const narrowed = makes.length ? getFilters(makes, models) : Promise.resolve(allFilters);
    narrowed
      .then((next) => {
        if (cancelled) return;
        const merged = makes.length ? mergeCascadeFilters(allFilters, next) : allFilters;
        setFilters(merged);
        if (makes.length) setSelection((current) => pruneSelection(current, merged));
      })
      // The search still works with the wider choices.
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [allFilters, makeKey, modelKey]);

  const dateKey = selection.dates.join('|');
  const auctionKey = selection.auctions.join('|');
  const modelsOffered = makeKey ? filters.models : null;
  useEffect(() => {
    let cancelled = false;
    const load = makeKey && modelsOffered?.length
      ? getModelCounts(makeKey.split('|'), modelsOffered, { dates: dateKey ? dateKey.split('|') : [], auctions: auctionKey ? auctionKey.split('|') : [] })
      : Promise.resolve({});
    load.then((counts) => { if (!cancelled) setModelCounts(counts); }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [makeKey, modelsOffered, dateKey, auctionKey]);

  function goToPage(next: number) {
    setPage(next);
    topRef.current?.scrollIntoView();
  }

  const chips = selectionChips(selection);
  const total = result?.meta.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const totalText = result ? `${total.toLocaleString('en-US')} ${total === 1 ? 'lot' : 'lots'}` : 'Searching…';

  function clearAll() {
    setSelection(EMPTY_SELECTION);
    setPage(0);
  }

  return (
    <div className="mt-8 grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
      <aside
        aria-label="Filters"
        className={cn(
          'panel thin-scroll lg:sticky lg:top-[92px] lg:block lg:max-h-[calc(100svh-108px)] lg:overflow-y-auto',
          filtersOpen ? 'max-lg:fixed max-lg:inset-0 max-lg:z-50 max-lg:overflow-y-auto max-lg:rounded-none max-lg:pb-24' : 'hidden',
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-4 py-3 lg:hidden">
          <strong className="text-lg font-semibold">Filters</strong>
          <button type="button" className="grid h-10 w-10 place-items-center" aria-label="Close filters" onClick={() => setFiltersOpen(false)}><X size={20} aria-hidden /></button>
        </div>
        <AuctionFilterPanel filters={filters} selection={selection} modelCounts={modelCounts} onChange={change} />
        <div className="fixed inset-x-0 bottom-0 border-t bg-white p-4 lg:hidden">
          <button type="button" className="btn btn-red w-full" onClick={() => setFiltersOpen(false)}>Show {totalText}</button>
        </div>
      </aside>

      <div ref={topRef} className="min-w-0 scroll-mt-24">
        <div className="flex flex-wrap items-center gap-3">
          <p className="mr-auto text-lg font-semibold tabular-nums" role="status">{totalText}</p>
          <button type="button" className="btn btn-line btn-sm lg:hidden" onClick={() => setFiltersOpen(true)}><SlidersHorizontal size={16} aria-hidden /> Filters</button>
          <label className="relative w-40">
            <span className="sr-only">Lot number</span>
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-steel" aria-hidden />
            <input type="search" inputMode="numeric" className="control !h-9 !pl-9 !text-sm" placeholder="Lot number" value={selection.lotNo} onChange={(event) => change({ lotNo: event.target.value })} />
          </label>
          <select className="control !h-9 !w-auto !text-sm" aria-label="Lots on a page" value={perPage} onChange={(event) => { setPerPage(Number(event.target.value)); setPage(0); }}>
            {PER_PAGE.map((size) => <option key={size} value={size}>{size} on a page</option>)}
          </select>
        </div>
        {chips.length > 0 ? (
          <ul className="mt-3 flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <li key={chip.label}>
                <button type="button" className="tag gap-1.5 hover:bg-line" onClick={() => change(chip.remove)} aria-label={`Remove ${chip.label}`}>{chip.label} <X size={13} aria-hidden /></button>
              </li>
            ))}
            <li><button type="button" className="link text-sm" onClick={clearAll}>Clear all</button></li>
          </ul>
        ) : null}

        <div className="mt-5">
          {error ? <div className="mb-4"><LoadError what="The lots" message={error} onRetry={() => void search()} /></div> : null}
          {!result && searching ? <LoadingBlocks count={4} wrapper="grid gap-4" className="h-52" /> : null}
          {result && total === 0 && !searching && !error ? (
            <EmptyState title="No lots match" text="Try another auction day or remove a filter. Lots for later days are added closer to the auction.">
              <button type="button" className="btn btn-line" onClick={clearAll}>Clear all filters</button>
            </EmptyState>
          ) : null}
          {result && total > 0 ? (
            <LotResults
              lots={result.data}
              refreshing={searching}
              savedIds={savedLots.saved}
              savingId={savedLots.busyId}
              onSave={(lotId) => void savedLots.toggle(lotId)}
              onOffer={setOfferLot}
              onPhotos={(lot, index) => setPhotos({ lot, index })}
            />
          ) : null}
          <Pager page={page} pages={pages} disabled={searching} onChange={goToPage} />
        </div>
      </div>

      {photos ? (
        <AuctionPhotoLightbox
          images={photos.lot.imageUrls}
          index={photos.index}
          title={`Lot ${photos.lot.bid}: ${lotTitle(photos.lot)}`}
          onClose={() => setPhotos(null)}
          onIndexChange={(index) => setPhotos((current) => (current ? { ...current, index } : null))}
        />
      ) : null}
      <SendForBidModal lot={offerLot} onClose={() => setOfferLot(null)} />
    </div>
  );
}
