export function formatMoney(value: number | null | undefined, currency = "JPY"): string {
  if (value == null || !Number.isFinite(value)) return "—";
  const code = currency.trim().toUpperCase() || "JPY";
  const amount = value.toLocaleString("en-US", { maximumFractionDigits: 0 });
  return code === "JPY" ? `¥${amount}` : `${code} ${amount}`;
}

export function formatStockPrice(value: number | null | undefined): string {
  return value != null && Number(value) > 0 ? formatMoney(Number(value)) : "Ask for price";
}

function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  // A day without a time stays that day in every time zone.
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: string | null | undefined): string {
  const date = parseDate(value);
  if (!date) return value || "—";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDay(value: string | null | undefined): string {
  const date = parseDate(value);
  if (!date) return value || "—";
  return date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

export function formatDateTime(value: string | null | undefined): string {
  const date = parseDate(value);
  if (!date) return value || "—";
  return date.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function formatUnit(value: string | number | null | undefined, unit: string): string {
  if (value == null || value === "") return "—";
  const number = Number(String(value).replace(/,/g, ""));
  return Number.isFinite(number) ? `${number.toLocaleString("en-US")} ${unit}` : String(value);
}
