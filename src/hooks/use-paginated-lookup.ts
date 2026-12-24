"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  fetchLookupItem,
  fetchPaginatedLookup,
  type LookupRecord,
} from "@/lib/paginated-lookup";

export interface UsePaginatedLookupOptions {
  route: string;
  enabled?: boolean;
  perPage?: number;
  extraParams?: Record<string, string | number | boolean | undefined>;
  selectedId?: string | number | null;
  selectedRoute?: (id: string) => string;
}

export function usePaginatedLookup({
  route,
  enabled = true,
  perPage = 50,
  extraParams,
  selectedId,
  selectedRoute,
}: UsePaginatedLookupOptions) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<LookupRecord[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [selectedItem, setSelectedItem] = useState<LookupRecord | null>(null);
  const requestIdRef = useRef(0);
  const extraParamsRef = useRef(extraParams);
  extraParamsRef.current = extraParams;
  const extraKey = JSON.stringify(extraParams ?? {});

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(search.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadPage = useCallback(
    async (nextPage: number, append: boolean) => {
      if (!enabled) return;

      const requestId = ++requestIdRef.current;
      if (append) setIsLoadingMore(true);
      else setIsLoading(true);
      setError(false);

      try {
        const params: Record<string, string | number | boolean | undefined> = {
          page: nextPage,
          per_page: perPage,
          search: query || undefined,
          ...extraParamsRef.current,
        };
        const result = await fetchPaginatedLookup(route, params);
        if (requestId !== requestIdRef.current) return;

        setItems((previous) => {
          const merged = append ? [...previous, ...result.items] : result.items;
          const seen = new Set<string>();
          return merged.filter((item) => {
            const id = String(item.id ?? item.client_id ?? item.site_id ?? item.guard_id ?? "");
            if (!id || seen.has(id)) return false;
            seen.add(id);
            return true;
          });
        });
        setPage(result.currentPage || nextPage);
        setLastPage(
          append && result.items.length === 0
            ? nextPage
            : result.lastPage
        );
        setTotal(result.total);
      } catch {
        if (requestId !== requestIdRef.current) return;
        setError(true);
        if (!append) setItems([]);
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [enabled, extraKey, perPage, query, route]
  );

  useEffect(() => {
    setItems([]);
    setPage(1);
    setLastPage(1);
    setTotal(0);
    void loadPage(1, false);
  }, [loadPage]);

  useEffect(() => {
    const id = selectedId == null || selectedId === "" || selectedId === 0 || selectedId === "all"
      ? ""
      : String(selectedId);
    if (!id) {
      setSelectedItem(null);
      return;
    }

    const existing = items.find((item) => String(item.id) === id);
    if (existing) {
      setSelectedItem(existing);
      return;
    }

    if (!selectedRoute) return;

    const abort = new AbortController();
    void fetchLookupItem(selectedRoute(id), abort.signal)
      .then((item) => {
        if (item) setSelectedItem(item);
      })
      .catch(() => undefined);

    return () => abort.abort();
  }, [items, selectedId, selectedRoute]);

  const loadMore = useCallback(() => {
    if (isLoading || isLoadingMore || page >= lastPage) return;
    void loadPage(page + 1, true);
  }, [isLoading, isLoadingMore, lastPage, loadPage, page]);

  const resetSearch = useCallback(() => {
    setSearch("");
    setQuery("");
  }, []);

  return useMemo(
    () => ({
      items,
      selectedItem,
      search,
      setSearch,
      resetSearch,
      isLoading,
      isLoadingMore,
      error,
      hasMore: page < lastPage,
      total,
      loadMore,
      reload: () => loadPage(1, false),
    }),
    [
      error,
      isLoading,
      isLoadingMore,
      items,
      lastPage,
      loadMore,
      loadPage,
      page,
      resetSearch,
      search,
      selectedItem,
      total,
    ]
  );
}
