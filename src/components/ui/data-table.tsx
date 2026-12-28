import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  /** Numbers line up on the right. */
  numeric?: boolean;
  /** Text shown before the value on a phone. Leave out when the value explains itself. */
  phoneLabel?: string;
}

/** A table on a computer. On a phone every row becomes a small card, so nothing is cut off. */
export function DataTable<T>({ label, columns, rows, rowKey }: {
  label: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
}) {
  return (
    <div className="panel overflow-x-auto thin-scroll">
      <table className="w-full text-left max-md:block" aria-label={label}>
        <thead className="max-md:hidden">
          <tr className="border-b bg-concrete">
            {columns.map((column) => <th key={column.header} scope="col" className={cn("whitespace-nowrap px-4 py-3 text-sm font-semibold", column.numeric && "text-right")}>{column.header}</th>)}
          </tr>
        </thead>
        <tbody className="max-md:block">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-b last:border-b-0 max-md:grid max-md:gap-2 max-md:p-4">
              {columns.map((column) => (
                <td key={column.header} className={cn("align-middle tabular-nums max-md:flex max-md:justify-between max-md:gap-4 md:px-4 md:py-3", column.numeric && "md:whitespace-nowrap md:text-right")}>
                  {column.phoneLabel ? <span className="text-steel md:hidden">{column.phoneLabel}</span> : null}
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
