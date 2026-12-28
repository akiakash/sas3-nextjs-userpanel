'use client';

import type { AuctionFilters } from '@/lib/auction-api';
import { formatDay } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
  MILEAGE_BUCKETS,
  formatMakeLabel,
  sanitizeFilterTransmissions,
  sanitizeFilterYears,
  sortAuctionRates,
} from '../auction-utils';
import { toggleValue, type AuctionSelection, type ListKey } from '../selection';
import { CheckList, FilterSection, RangeSelect } from './FilterGroup';

const number = (value: number) => value.toLocaleString('en-US');

function OneSelect({ label, value, options, onChange }: {
  label: string;
  value: string | undefined;
  options: string[];
  onChange: (values: string[]) => void;
}) {
  return (
    <label className="field !text-sm">
      {label}
      <select className="control !h-10 !text-sm" value={value ?? ''} onChange={(event) => onChange(event.target.value ? [event.target.value] : [])}>
        <option value="">Any</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

export function AuctionFilterPanel({ filters, selection, modelCounts, onChange }: {
  filters: AuctionFilters;
  selection: AuctionSelection;
  modelCounts: Record<string, number>;
  onChange: (patch: Partial<AuctionSelection>) => void;
}) {
  const make = selection.makes[0];
  const toggle = (key: ListKey) => (value: string) => onChange({ [key]: toggleValue(selection[key], value) });
  const grades = sortAuctionRates(filters.rates);
  const years = sanitizeFilterYears(filters.years).map(Number);
  const moreCount = [
    selection.yearFrom ?? selection.yearTo,
    selection.mileageFrom ?? selection.mileageTo,
    selection.displacementFrom ?? selection.displacementTo,
    selection.transmissions[0],
    selection.colors[0],
    selection.results[0],
  ].filter((value) => value !== undefined).length;

  return (
    <>
      <FilterSection title="Auction day" selected={selection.dates.length} open>
        <div className="grid grid-cols-2 gap-2">
          {filters.dates.map((date) => {
            const active = selection.dates.includes(date);
            return (
              <button
                key={date}
                type="button"
                aria-pressed={active}
                onClick={() => toggle('dates')(date)}
                className={cn('h-10 rounded-sm border border-chrome text-sm font-medium hover:border-ink', active && 'border-ink bg-ink text-white')}
              >
                {formatDay(date)}
              </button>
            );
          })}
        </div>
      </FilterSection>
      <FilterSection title="Make and model" selected={selection.makes.length + selection.models.length} open>
        <label className="field !text-sm">
          Make
          <select
            className="control !h-10 !text-sm"
            value={make ?? ''}
            // Another make has other models, grades and so on, so those choices start again.
            onChange={(event) => onChange({
              makes: event.target.value ? [event.target.value] : [],
              models: [], rates: [], colors: [], grades: [], transmissions: [], results: [], chassisModels: [],
              yearFrom: undefined, yearTo: undefined, displacementFrom: undefined, displacementTo: undefined,
            })}
          >
            <option value="">All makes</option>
            {filters.makes.map((option) => <option key={option} value={option}>{formatMakeLabel(option)}</option>)}
          </select>
        </label>
        {make ? (
          <div className="mt-4">
            <p className="mb-1.5 text-sm font-semibold">Model</p>
            <CheckList key={make} name="a model" options={filters.models} selected={selection.models} onToggle={toggle('models')} counts={modelCounts} empty="No models" />
          </div>
        ) : null}
      </FilterSection>
      <FilterSection title="Auction grade" selected={selection.rates.length} open>
        {grades.length === 0 ? <p className="text-sm text-steel">No grades for this choice</p> : (
          <div className="flex flex-wrap gap-1.5">
            {grades.map((grade) => {
              const active = selection.rates.includes(grade);
              return (
                <button key={grade} type="button" aria-pressed={active} onClick={() => toggle('rates')(grade)} className={cn('h-9 min-w-10 rounded-sm border border-chrome px-2 text-sm font-semibold hover:border-red', active && 'border-red bg-red text-white')}>
                  {grade}
                </button>
              );
            })}
          </div>
        )}
      </FilterSection>
      <FilterSection title="Year, mileage and more" selected={moreCount}>
        <div className="grid gap-4">
          <RangeSelect label="Year" from={selection.yearFrom} to={selection.yearTo} options={years} format={String} onChange={({ from, to }) => onChange({ yearFrom: from, yearTo: to })} />
          <RangeSelect label="Mileage in km" from={selection.mileageFrom} to={selection.mileageTo} options={[...MILEAGE_BUCKETS]} format={number} onChange={({ from, to }) => onChange({ mileageFrom: from, mileageTo: to })} />
          <RangeSelect label="Engine in cc" from={selection.displacementFrom} to={selection.displacementTo} options={[...filters.displacements].sort((a, b) => a - b)} format={number} onChange={({ from, to }) => onChange({ displacementFrom: from, displacementTo: to })} />
          <OneSelect label="Gearbox" value={selection.transmissions[0]} options={sanitizeFilterTransmissions(filters.transmissions)} onChange={(transmissions) => onChange({ transmissions })} />
          <OneSelect label="Colour" value={selection.colors[0]} options={filters.colors} onChange={(colors) => onChange({ colors })} />
          <OneSelect label="Result" value={selection.results[0]} options={filters.results} onChange={(results) => onChange({ results })} />
        </div>
      </FilterSection>
      <FilterSection title="Chassis code" selected={selection.chassisModels.length}>
        <CheckList key={make ?? 'all'} name="a chassis code" options={make ? filters.modelTypes : []} selected={selection.chassisModels} onToggle={toggle('chassisModels')} empty={make ? 'No chassis codes for this choice' : 'Choose a make first'} />
      </FilterSection>
      <FilterSection title="Auction house" selected={selection.auctions.length}>
        <CheckList name="an auction house" options={filters.auctions} selected={selection.auctions} onToggle={toggle('auctions')} empty="No auction houses" />
      </FilterSection>
    </>
  );
}
