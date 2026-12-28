"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";

/** Sends the visitor to log in, and back to the page they were on. */
export function useLoginRedirect() {
  const router = useRouter();
  return useCallback(() => {
    const from = `${window.location.pathname}${window.location.search}`;
    router.push(`/login?from=${encodeURIComponent(from)}`);
  }, [router]);
}
