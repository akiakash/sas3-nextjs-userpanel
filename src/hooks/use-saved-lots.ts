"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/auth-context";
import { useLoginRedirect } from "@/hooks/use-login-redirect";
import { ApiError } from "@/lib/api-client";
import { addToWishlist, getWishlistLotIds, removeWishlistByLotId } from "@/lib/customer-wishlist-api";

/** Which lots the customer saved, and a way to save or remove one. */
export function useSavedLots() {
  const { isAuthenticated } = useAuth();
  const goToLogin = useLoginRedirect();
  const [saved, setSaved] = useState<ReadonlySet<string>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let cancelled = false;
    getWishlistLotIds()
      .then((ids) => { if (!cancelled) setSaved(new Set(ids)); })
      // The page still works without the marks on saved lots.
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [isAuthenticated]);

  const toggle = useCallback(async (lotId: string) => {
    if (!isAuthenticated) {
      goToLogin();
      return;
    }
    const remove = saved.has(lotId);
    setBusyId(lotId);
    try {
      if (remove) await removeWishlistByLotId(lotId);
      else await addToWishlist(lotId);
      setSaved((current) => {
        const next = new Set(current);
        if (remove) next.delete(lotId);
        else next.add(lotId);
        return next;
      });
      toast.success(remove ? "Removed from saved lots" : "Lot saved");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "The lot was not saved. Try again.");
    } finally {
      setBusyId(null);
    }
  }, [goToLogin, isAuthenticated, saved]);

  return { saved, busyId, toggle };
}
