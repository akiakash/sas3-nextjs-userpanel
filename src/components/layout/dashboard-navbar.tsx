"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { dashboardNavItems } from "@/components/layout/dashboard-nav-config";
import { useAuth } from "@/contexts/auth-context";
import { usePortalSummary } from "@/hooks/use-portal-summary";
import { cn } from "@/lib/utils";

/** Account menu: at the side on a computer, a row to swipe on a phone. */
export function DashboardNavbar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { summary } = usePortalSummary();

  return (
    <div className="min-w-0 lg:sticky lg:top-[108px] lg:self-start">
      <div className="mb-5 hidden px-3 lg:block">
        <p className="font-semibold leading-snug">{user?.fullName}</p>
        <p className="mt-0.5 text-sm text-steel">Customer {user?.referenceCode}</p>
      </div>
      <nav aria-label="Account" className="thin-scroll -mx-4 overflow-x-auto border-b px-4 md:-mx-8 md:px-8 lg:mx-0 lg:border-0 lg:p-0">
        <ul className="flex lg:grid lg:gap-1">
          {dashboardNavItems.map((item) => {
            const active = pathname === item.to;
            const badge = item.badgeKey ? summary[item.badgeKey] : undefined;
            return (
              <li key={item.to}>
                <Link
                  href={item.to}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 whitespace-nowrap border-b-[3px] border-transparent px-3 py-3 font-medium lg:border-b-0 lg:border-l-[3px] lg:py-2.5",
                    active ? "border-red text-red lg:bg-concrete lg:text-ink" : "hover:text-red",
                  )}
                >
                  <item.icon size={18} strokeWidth={1.8} className="hidden lg:block" aria-hidden />
                  {item.label}
                  {badge ? <span className="text-sm tabular-nums text-steel lg:ml-auto">{badge}</span> : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
