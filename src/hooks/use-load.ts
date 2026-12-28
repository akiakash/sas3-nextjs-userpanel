"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type LoadState<T> = { data: T | undefined; error: string | null; loading: boolean };

/** Loads data when the page opens, and again when `load` changes. Pass a stable function. */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<LoadState<T>>({ data: undefined, error: null, loading: true });
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const request = ++latest.current;
    setState((current) => ({ ...current, error: null, loading: true }));
    try {
      const data = await load();
      if (request === latest.current) setState({ data, error: null, loading: false });
    } catch (error) {
      if (request !== latest.current) return;
      const message = error instanceof Error && error.message !== "Failed to fetch"
        ? error.message
        : "Check your internet connection.";
      setState((current) => ({ ...current, error: message, loading: false }));
    }
  }, [load]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading starts with the page
    void reload();
    return () => { latest.current += 1; };
  }, [reload]);

  const setData = useCallback((change: (data: T) => T) => {
    setState((current) => (current.data === undefined ? current : { ...current, data: change(current.data) }));
  }, []);

  return { ...state, reload, setData };
}
