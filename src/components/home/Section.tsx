import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Section({ id, title, text, link, tinted, children }: {
  id?: string;
  title: string;
  text?: string;
  link?: { href: string; label: string };
  tinted?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} className={cn("scroll-mt-20 py-16 lg:py-20", tinted && "bg-concrete")}>
      <div className="shell">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div>
            <h2 className="display text-3xl lg:text-[2.4rem]">{title}</h2>
            {text ? <p className="mt-3 max-w-[62ch] text-steel">{text}</p> : null}
          </div>
          {link ? <Link href={link.href} className="btn btn-line">{link.label}</Link> : null}
        </div>
        {children}
      </div>
    </section>
  );
}
