import type { ReactNode } from "react";
import { SiteShell } from "@/components/layout/site-nav";

export function AuctionChrome({ children }: { children: ReactNode }) {
  return (
    <SiteShell>
      <div className="shell py-8">{children}</div>
    </SiteShell>
  );
}
