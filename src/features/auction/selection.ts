import type { AuctionFilters, SearchParams } from '@/lib/auction-api';
import { formatDay } from '@/lib/format';
import { LOT_MILEAGE_UNIT, formatMakeLabel, sanitizeFilterYears } from './auction-utils';

export interface AuctionSelection {
  dates: string[];
  makes: string[];
  models: string[];
  auctions: string[];
  rates: string[];
  colors: string[];
  grades: string[];
  transmissions: string[];
  results: string[];
  chassisModels: string[];
  lotNo: string;
  yearFrom?: number;
  yearTo?: number;
  mileageFrom?: number;
  mileageTo?: number;
  displacementFrom?: number;
  displacementTo?: number;
}

export type ListKey = 'dates' | 'makes' | 'models' | 'auctions' | 'rates' | 'colors' | 'grades' | 'transmissions' | 'results' | 'chassisModels';

export const EMPTY_SELECTION: AuctionSelection = {
  dates: [], makes: [], models: [], auctions: [], rates: [], colors: [],
  grades: [], transmissions: [], results: [], chassisModels: [], lotNo: '',
};

export function toggleValue(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

const list = (values: string[]) => (values.length ? values : undefined);

export function toSearchParams(selection: AuctionSelection, page: number, perPage: number): SearchParams {
  return {
    auction_date: list(selection.dates),
    marka_name: list(selection.makes),
    model_name: list(selection.models),
    auction: list(selection.auctions),
    model_type: list(selection.chassisModels),
    rate: list(selection.rates),
    color: list(selection.colors),
    grade: list(selection.grades),
    result: list(selection.results),
    transmission: list(selection.transmissions),
    year_from: selection.yearFrom,
    year_to: selection.yearTo,
    mileage_from: selection.mileageFrom === undefined ? undefined : selection.mileageFrom / LOT_MILEAGE_UNIT,
    mileage_to: selection.mileageTo === undefined ? undefined : selection.mileageTo / LOT_MILEAGE_UNIT,
    displacement_from: selection.displacementFrom,
    displacement_to: selection.displacementTo,
    lot_no: selection.lotNo.trim() || undefined,
    sort: 'lot_date',
    seq: 'DESC',
    page,
    per_page: perPage,
  };
}

const plain = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

/** What a link such as ?make=Toyota&date=2026-12-29 asks for, in the spelling of the auction data. */
export function selectionFromLink(params: URLSearchParams, filters: AuctionFilters): AuctionSelection {
  const makes = params.getAll('make').flatMap((value) => filters.makes.find((make) => plain(make) === plain(value)) ?? []).slice(0, 1);
  const models = makes.length ? params.getAll('model') : [];
  const dates = params.getAll('date').filter((date) => filters.dates.includes(date));
  const lotNo = params.get('lot') ?? '';
  // With nothing asked for, the page starts with the next auction day.
  if (!makes.length && !dates.length && !lotNo) dates.push(...filters.dates.slice(0, 1));
  return { ...EMPTY_SELECTION, makes, models, dates, lotNo };
}

export function linkFor(selection: AuctionSelection): string {
  const params = new URLSearchParams();
  selection.makes.forEach((make) => params.append('make', make));
  selection.models.forEach((model) => params.append('model', model));
  selection.dates.forEach((date) => params.append('date', date));
  if (selection.lotNo.trim()) params.set('lot', selection.lotNo.trim());
  return params.toString();
}

/** Removes choices that the narrowed filters no longer offer. Returns the same object when nothing changes. */
export function pruneSelection(selection: AuctionSelection, filters: AuctionFilters): AuctionSelection {
  const years = new Set(sanitizeFilterYears(filters.years).map(Number));
  const engines = new Set(filters.displacements);
  const keep = (value: number | undefined, allowed: Set<number>) => (value !== undefined && allowed.has(value) ? value : undefined);
  const next: AuctionSelection = {
    ...selection,
    models: selection.models.filter((value) => filters.models.includes(value)),
    rates: selection.rates.filter((value) => filters.rates.includes(value)),
    colors: selection.colors.filter((value) => filters.colors.includes(value)),
    grades: selection.grades.filter((value) => filters.grades.includes(value)),
    transmissions: selection.transmissions.filter((value) => filters.transmissions.includes(value)),
    results: selection.results.filter((value) => filters.results.includes(value)),
    chassisModels: selection.chassisModels.filter((value) => filters.modelTypes.includes(value)),
    yearFrom: keep(selection.yearFrom, years),
    yearTo: keep(selection.yearTo, years),
    displacementFrom: keep(selection.displacementFrom, engines),
    displacementTo: keep(selection.displacementTo, engines),
  };
  return JSON.stringify(next) === JSON.stringify(selection) ? selection : next;
}

export type Chip = { label: string; remove: Partial<AuctionSelection> };

function rangeLabel(from: number | undefined, to: number | undefined, unit: string): string {
  const show = (value: number) => (unit ? value.toLocaleString('en-US') : String(value));
  const text = from !== undefined && to !== undefined ? `${show(from)} to ${show(to)}` : from !== undefined ? `From ${show(from)}` : `Up to ${show(to ?? 0)}`;
  return unit ? `${text} ${unit}` : text;
}

/** One chip for each choice, so the customer can see and remove it above the results. */
export function selectionChips(selection: AuctionSelection): Chip[] {
  const lists: Array<[ListKey, (value: string) => string]> = [
    ['dates', formatDay], ['makes', formatMakeLabel], ['models', String], ['rates', (value) => `Grade ${value}`],
    ['transmissions', String], ['colors', String], ['results', String], ['chassisModels', String], ['auctions', String],
  ];
  const chips: Chip[] = lists.flatMap(([key, label]) => selection[key].map((value) => ({
    label: label(value),
    // Models belong to the make, so they go with it.
    remove: { [key]: selection[key].filter((item) => item !== value), ...(key === 'makes' ? { models: [], chassisModels: [] } : {}) },
  })));
  const { yearFrom, yearTo, mileageFrom, mileageTo, displacementFrom, displacementTo } = selection;
  if (yearFrom !== undefined || yearTo !== undefined) chips.push({ label: rangeLabel(yearFrom, yearTo, ''), remove: { yearFrom: undefined, yearTo: undefined } });
  if (mileageFrom !== undefined || mileageTo !== undefined) chips.push({ label: rangeLabel(mileageFrom, mileageTo, 'km'), remove: { mileageFrom: undefined, mileageTo: undefined } });
  if (displacementFrom !== undefined || displacementTo !== undefined) chips.push({ label: rangeLabel(displacementFrom, displacementTo, 'cc'), remove: { displacementFrom: undefined, displacementTo: undefined } });
  if (selection.lotNo.trim()) chips.push({ label: `Lot ${selection.lotNo.trim()}`, remove: { lotNo: '' } });
  return chips;
}
