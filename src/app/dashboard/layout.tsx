"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DashboardNavbar } from "@/components/layout/dashboard-navbar";
import { SiteShell } from "@/components/layout/site-nav";
import { LoadingBlocks } from "@/components/ui/states";
import { useAuth } from "@/contexts/auth-context";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading || isAuthenticated) return;
    router.replace(`/login?from=${encodeURIComponent(`${pathname}${window.location.search}`)}`);
  }, [isAuthenticated, isLoading, pathname, router]);

  return (
    <SiteShell>
      <div className="shell grid gap-6 py-4 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-12 lg:py-8">
        {isAuthenticated ? (
          <>
            <DashboardNavbar />
            <div className="min-w-0 pb-10">{children}</div>
          </>
        ) : <LoadingBlocks count={2} wrapper="contents" className="h-72" />}
      </div>
    </SiteShell>
  );
}
