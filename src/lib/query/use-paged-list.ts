"use client";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api/client";

export type PageMeta = Readonly<{ page: number; pageSize: number; total: number; totalPages: number }>;
export type PagedParams = Readonly<Record<string, string | number | undefined>>;
export type PagedResult<T> = Readonly<{ rows: T[]; meta: PageMeta; summary?: unknown }>;

export const DEFAULT_PAGE_SIZE = 20;

/**
 * Loads one page of a list endpoint (`?page=&pageSize=`). The query key starts with `queryKeyRoot`, so the
 * existing mutations that invalidate that root also refresh the paged lists.
 */
export function usePagedList<T>(resource: string, queryKeyRoot: string, params: PagedParams, enabled = true) {
  return useQuery<PagedResult<T>>({
    queryKey: [queryKeyRoot, "page", params],
    queryFn: async () => {
      const res = await apiClient.get<T[]>(`/${resource}`, params);
      const rows = Array.isArray(res.data) ? res.data : [];
      const meta = (res.meta as PageMeta | undefined) ?? { page: 1, pageSize: rows.length, total: rows.length, totalPages: 1 };
      return { rows, meta, summary: res.summary };
    },
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** Page index (0-based, as DataTable uses) and a search term that reaches the server 300 ms after typing stops. */
export function useServerTableState(pageSize = DEFAULT_PAGE_SIZE) {
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearchValue] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const setSearch = (value: string) => {
    setSearchValue(value);
    setPageIndex(0);
  };

  return {
    pageIndex,
    setPageIndex,
    pageSize,
    search,
    setSearch,
    params: { page: pageIndex + 1, pageSize, search: debouncedSearch || undefined },
  };
}

/** Converts a local YYYY-MM-DD range (inclusive) into the ISO `from` / `to` (exclusive) bounds the API expects. */
export function toIsoDateRange(range: Readonly<{ from: string; to: string }>): { from?: string; to?: string } {
  const startOfDay = (key: string, addDays = 0) => {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d + addDays).toISOString();
  };
  return {
    from: range.from ? startOfDay(range.from) : undefined,
    to: range.to ? startOfDay(range.to, 1) : undefined,
  };
}

/** Total row count for a list endpoint, read from the paging metadata of a one-row page. */
export function useListCount(resource: string, queryKeyRoot: string, filters: PagedParams = {}, enabled = true) {
  const query = usePagedList<unknown>(resource, queryKeyRoot, { ...filters, page: 1, pageSize: 1 }, enabled);
  return { ...query, count: query.data?.meta.total ?? 0 };
}

/** The newest `limit` rows of a list endpoint. */
export function useRecentRows<T>(resource: string, queryKeyRoot: string, limit: number, filters: PagedParams = {}, enabled = true) {
  const query = usePagedList<T>(resource, queryKeyRoot, { ...filters, page: 1, pageSize: limit }, enabled);
  return { ...query, rows: query.data?.rows ?? [] };
}
