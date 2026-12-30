"use client";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

const buttonClass =
  "inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-[color:var(--line)] text-[color:var(--muted)] hover:bg-[color:var(--surface-2)] disabled:opacity-40 disabled:cursor-not-allowed";

/** Page controls for server-paged lists that are not rendered through DataTable. `pageIndex` is 0-based. */
export function SimplePager({
  pageIndex,
  pageSize,
  total,
  onPageChange,
}: Readonly<{ pageIndex: number; pageSize: number; total: number; onPageChange: (pageIndex: number) => void }>) {
  if (total <= 0) return null;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
      <div className="text-xs text-[color:var(--muted)]">
        Showing <b>{pageIndex * pageSize + 1}</b>–<b>{Math.min((pageIndex + 1) * pageSize, total)}</b> of <b>{total}</b>
      </div>
      <div className="flex items-center gap-1">
        <button type="button" onClick={() => onPageChange(0)} disabled={pageIndex === 0} className={buttonClass} aria-label="First page">
          <ChevronsLeft size={15} />
        </button>
        <button type="button" onClick={() => onPageChange(Math.max(0, pageIndex - 1))} disabled={pageIndex === 0} className={buttonClass} aria-label="Previous page">
          <ChevronLeft size={15} />
        </button>
        <span className="mx-2 text-xs font-medium text-[color:var(--foreground)]">
          Page {pageIndex + 1} of {totalPages}
        </span>
        <button type="button" onClick={() => onPageChange(Math.min(totalPages - 1, pageIndex + 1))} disabled={pageIndex >= totalPages - 1} className={buttonClass} aria-label="Next page">
          <ChevronRight size={15} />
        </button>
        <button type="button" onClick={() => onPageChange(totalPages - 1)} disabled={pageIndex >= totalPages - 1} className={buttonClass} aria-label="Last page">
          <ChevronsRight size={15} />
        </button>
      </div>
    </div>
  );
}
