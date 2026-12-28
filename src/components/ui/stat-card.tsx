import Link from "next/link";

/** One headline figure. With `href` the whole card is a link. */
export function StatCard({ title, value, note, href }: { title: string; value: string; note?: string; href?: string }) {
  const content = (
    <>
      <span className="text-steel">{title}</span>
      <strong className="display text-xl tabular-nums leading-8 sm:text-[1.7rem] sm:leading-9">{value}</strong>
      {note ? <span className="text-sm text-steel">{note}</span> : null}
    </>
  );
  const className = "panel grid content-start gap-1 p-3.5 sm:p-4 sm:px-5";
  return href ? <Link href={href} className={`${className} hover:border-ink`}>{content}</Link> : <div className={className}>{content}</div>;
}
