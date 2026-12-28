import type { ReactNode } from "react";
import { HeroPhoto } from "@/components/home/HeroPhoto";
import { SiteShell } from "@/components/layout/site-nav";

/** Log in and register: the form beside the photo. */
export function AuthShell({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <SiteShell>
      <div className="grid lg:min-h-[calc(100svh-77px)] lg:grid-cols-[minmax(0,1.18fr)_minmax(0,1fr)]">
        <div className="flex items-center justify-center px-4 py-12 md:px-8">
          <div className="w-full max-w-[520px]">
            <h1 className="display text-4xl">{title}</h1>
            <p className="mt-3 text-steel">{text}</p>
            <div className="mt-8">{children}</div>
          </div>
        </div>
        <div className="relative hidden bg-ink lg:block">
          <HeroPhoto alt="" />
        </div>
      </div>
    </SiteShell>
  );
}
