import type { ReactNode } from "react";

export function PageTitle({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <h1 className="display text-3xl lg:text-4xl">{title}</h1>
        {text ? <p className="mt-2 max-w-[64ch] text-steel">{text}</p> : null}
      </div>
      {children}
    </div>
  );
}
