import type { ReactNode } from "react";
import Header from "@/components/home/Header";
import { SiteFooter } from "@/components/layout/site-footer";
import CustomerConciergeWidget from "@/components/customer/CustomerConciergeWidget";

/** Header, page and footer. Every page of the site sits in this. */
export function SiteShell({ children, footer = true }: { children: ReactNode; footer?: boolean }) {
  return (
    <div className="flex min-h-svh flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      {footer ? <SiteFooter /> : null}
      <CustomerConciergeWidget />
    </div>
  );
}
