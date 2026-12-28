'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

/** Lists longer than this get their own search box. */
const SEARCH_FROM = 12;

export function FilterSection({ title, selected = 0, open = false, children }: {
  title: string;
  selected?: number;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details className="group border-t first:border-t-0" open={open}>
      <summary className="flex list-none items-center gap-2 px-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        {selected > 0 ? <span className="rounded-sm bg-red px-1.5 text-[12.5px] leading-5 text-white">{selected}</span> : null}
        <ChevronDown size={17} className="ml-auto text-steel transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="px-4 pb-4">{children}</div>
    </details>
  );
}

export function CheckList({ name, options, selected, onToggle, label = (value) => value, counts, empty }: {
  name: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
  label?: (value: string) => string;
  counts?: Record<string, number>;
  empty: string;
}) {
  const [query, setQuery] = useState('');
  if (options.length === 0) return <p className="text-sm text-steel">{empty}</p>;
  const needle = query.trim().toLowerCase();
  const shown = needle ? options.filter((option) => label(option).toLowerCase().includes(needle)) : options;
  return (
    <>
      {options.length > SEARCH_FROM ? (
        <input type="search" className="control mb-2 !h-9 !text-sm" placeholder={`Find ${name}`} aria-label={`Find ${name}`} value={query} onChange={(event) => setQuery(event.target.value)} />
      ) : null}
      <ul className="thin-scroll max-h-60 overflow-y-auto">
        {shown.map((option) => (
          <li key={option}>
            <label className="flex cursor-pointer items-center gap-2.5 rounded-sm px-1 py-1.5 text-[14.5px] hover:bg-concrete">
              <input type="checkbox" className="h-4 w-4 shrink-0 accent-red" checked={selected.includes(option)} onChange={() => onToggle(option)} />
              <span className="min-w-0 flex-1 break-words">{label(option)}</span>
              {counts?.[option] !== undefined ? <span className="text-sm tabular-nums text-steel">{counts[option].toLocaleString('en-US')}</span> : null}
            </label>
          </li>
        ))}
        {shown.length === 0 ? <li className="px-1 py-2 text-sm text-steel">Nothing found</li> : null}
      </ul>
    </>
  );
}

export function RangeSelect({ label, from, to, options, format, onChange }: {
  label: string;
  from: number | undefined;
  to: number | undefined;
  options: number[];
  format: (value: number) => string;
  onChange: (range: { from: number | undefined; to: number | undefined }) => void;
}) {
  const read = (value: string) => (value ? Number(value) : undefined);
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        <select className="control !h-10 !text-sm" aria-label={`${label} from`} value={from ?? ''} onChange={(event) => onChange({ from: read(event.target.value), to })}>
          <option value="">From</option>
          {options.map((option) => <option key={option} value={option}>{format(option)}</option>)}
        </select>
        <select className="control !h-10 !text-sm" aria-label={`${label} to`} value={to ?? ''} onChange={(event) => onChange({ from, to: read(event.target.value) })}>
          <option value="">To</option>
          {options.map((option) => <option key={option} value={option}>{format(option)}</option>)}
        </select>
      </div>
    </fieldset>
  );
}
