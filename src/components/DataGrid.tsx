import { ArrowUpDown, ArrowUp, ArrowDown, Pencil, ChevronRight, Plus, FileSpreadsheet } from 'lucide-react';
import {
  SheetRow,
  SheetTabConfig,
  isMonoColumn,
  isNumericColumn,
} from '../lib/sheets';

export interface SortState {
  columnIndex: number | null;
  direction: 'asc' | 'desc';
}

interface DataGridProps {
  tab: SheetTabConfig;
  headers: string[];
  visibleColumnIndices: number[];
  rows: SheetRow[];
  totalFilteredCount: number;
  page: number;
  pageSize: number;
  loading: boolean;
  sort: SortState;
  hasActiveFilters: boolean;
  onToggleSort: (colIndex: number) => void;
  onInspectRow: (row: SheetRow) => void;
  onEditRow: (row: SheetRow) => void;
  onPageChange: (nextPage: number) => void;
  onClearFilters: () => void;
  onCreateNew: () => void;
}

function getSemanticCellClass(header: string, value: string): string {
  const v = value.trim().toUpperCase();
  if (!v || v === '-') return 'text-slate-400 dark:text-slate-600';

  if (header === 'Reorder Status') {
    if (v === 'OK') return 'text-emerald-700 dark:text-emerald-400 font-medium';
    if (v.includes('OUT OF STOCK')) return 'text-rose-700 dark:text-rose-400 font-semibold';
    if (v.includes('LOW STOCK')) return 'text-amber-700 dark:text-amber-400 font-medium';
  }

  if (header === 'Stock Status') {
    if (v === 'IN') return 'text-emerald-700 dark:text-emerald-400 font-medium';
    if (v === 'OUT') return 'text-amber-700 dark:text-amber-400 font-medium';
  }

  if (header === 'AVL Status' || header === 'IQC Status' || header === 'QA Release Status') {
    if (v === 'APPROVED' || v === 'RELEASED') {
      return 'text-emerald-700 dark:text-emerald-400 font-medium';
    }
    if (v.includes('PENDING') || v === 'CONDITIONAL' || v === 'QUARANTINE') {
      return 'text-amber-700 dark:text-amber-400 font-medium';
    }
    if (v.includes('REJECTED') || v === 'SUSPENDED') {
      return 'text-rose-700 dark:text-rose-400 font-semibold';
    }
  }

  if (header === 'Variance vs ROP') {
    const num = parseFloat(value);
    if (Number.isFinite(num)) {
      if (num < 0) return 'text-rose-700 dark:text-rose-400 font-semibold';
      if (num === 0) return 'text-amber-700 dark:text-amber-400 font-medium';
      return 'text-emerald-700 dark:text-emerald-400 font-medium';
    }
  }

  if (header === 'QA Released Verified' || header === 'AVL Verified' || header === 'COA / MTC Verified') {
    if (v === 'YES') return 'text-emerald-700 dark:text-emerald-400 font-medium';
    if (v === 'NO') return 'text-rose-700 dark:text-rose-400 font-medium';
  }

  return 'text-slate-800 dark:text-slate-200';
}

export function DataGrid({
  tab,
  headers,
  visibleColumnIndices,
  rows,
  totalFilteredCount,
  page,
  pageSize,
  loading,
  sort,
  hasActiveFilters,
  onToggleSort,
  onInspectRow,
  onEditRow,
  onPageChange,
  onClearFilters,
  onCreateNew,
}: DataGridProps) {
  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / pageSize));
  const startItem = totalFilteredCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(totalFilteredCount, page * pageSize);

  if (loading && rows.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] overflow-hidden">
        <div className="hidden md:block">
          <div className="h-10 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D131A]" />
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-10 px-4 flex items-center gap-6">
                <div className="h-3.5 w-24 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                <div className="h-3.5 w-48 rounded bg-slate-200/70 dark:bg-slate-800/80 animate-pulse" />
                <div className="h-3.5 w-32 rounded bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
                <div className="h-3.5 w-20 rounded bg-slate-200/60 dark:bg-slate-800/60 animate-pulse ml-auto" />
              </div>
            ))}
          </div>
        </div>
        <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800/80">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="p-4 space-y-2.5">
              <div className="h-4 w-2/3 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
              <div className="h-3 w-1/2 rounded bg-slate-200/60 dark:bg-slate-800/70 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!loading && totalFilteredCount === 0) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] px-6 py-14 text-center">
        <div className="mx-auto w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D131A] flex items-center justify-center text-slate-400 dark:text-slate-500 mb-3.5">
          <FileSpreadsheet className="w-5 h-5" />
        </div>
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {hasActiveFilters
            ? 'No matching records found'
            : `No entries in ${tab.id} yet`}
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          {hasActiveFilters
            ? 'Try adjusting your search keywords, barcode scan, or active status filters.'
            : tab.readOnly
            ? 'Summary entries appear automatically once inventory items are tracked.'
            : `Create the first record in ${tab.id} to sync directly with your ISO 13485 Google Sheet.`}
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onClearFilters}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#18222D] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          ) : (
            !tab.readOnly && (
              <button
                type="button"
                onClick={onCreateNew}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-[#0B6E6E] hover:bg-[#095959] dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Log First Entry
              </button>
            )
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] overflow-hidden">
      {/* Desktop High-Density Table */}
      <div className="hidden md:block overflow-x-auto max-h-[calc(100vh-330px)] min-h-[320px]">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-[#0D131A] border-b border-slate-200 dark:border-slate-800">
            <tr>
              {visibleColumnIndices.map((colIdx) => {
                const header = headers[colIdx];
                const numeric = isNumericColumn(header);
                const isSorted = sort.columnIndex === colIdx;
                return (
                  <th
                    key={colIdx}
                    scope="col"
                    className={`px-3.5 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap select-none ${
                      numeric ? 'text-right' : 'text-left'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleSort(colIdx)}
                      className={`inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer ${
                        numeric ? 'flex-row-reverse' : ''
                      }`}
                    >
                      <span>{header}</span>
                      {isSorted ? (
                        sort.direction === 'asc' ? (
                          <ArrowUp className="w-3.5 h-3.5 text-[#0B6E6E] dark:text-teal-400" />
                        ) : (
                          <ArrowDown className="w-3.5 h-3.5 text-[#0B6E6E] dark:text-teal-400" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-400 dark:text-slate-600 opacity-70" />
                      )}
                    </button>
                  </th>
                );
              })}
              <th
                scope="col"
                className="sticky right-0 bg-slate-50 dark:bg-[#0D131A] px-3.5 py-2.5 text-right text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap border-l border-slate-200/70 dark:border-slate-800"
              >
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {rows.map((row) => (
              <tr
                key={row.rowNumber}
                onClick={() => onInspectRow(row)}
                className="group hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
              >
                {visibleColumnIndices.map((colIdx) => {
                  const header = headers[colIdx];
                  const val = row.cells[colIdx] ?? '';
                  const numeric = isNumericColumn(header);
                  const mono = isMonoColumn(header);
                  const semantic = getSemanticCellClass(header, val);

                  return (
                    <td
                      key={colIdx}
                      title={val}
                      className={`px-3.5 py-2.5 max-w-[260px] truncate whitespace-nowrap ${
                        numeric ? 'text-right' : 'text-left'
                      } ${mono ? 'font-mono tabular-nums text-[12.5px]' : ''} ${semantic}`}
                    >
                      {val.trim() || '—'}
                    </td>
                  );
                })}
                <td
                  className="sticky right-0 bg-white dark:bg-[#111820] group-hover:bg-slate-50 dark:group-hover:bg-[#17202A] px-3.5 py-2 text-right whitespace-nowrap border-l border-slate-100 dark:border-slate-800/80"
                  onClick={(e) => e.stopPropagation()}
                >
                  {!tab.readOnly ? (
                    <button
                      type="button"
                      onClick={() => onEditRow(row)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onInspectRow(row)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 transition-colors cursor-pointer"
                    >
                      View
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Touch-First List */}
      <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800/80">
        {rows.map((row) => {
          const primaryCode = row.cells[visibleColumnIndices[0]] || `Row ${row.rowNumber}`;
          const primaryTitle =
            row.cells[visibleColumnIndices[1]] ||
            row.cells[visibleColumnIndices[2]] ||
            primaryCode;
          const detailIndices = visibleColumnIndices.slice(2, 6);

          return (
            <div
              key={row.rowNumber}
              onClick={() => onInspectRow(row)}
              className="p-4 active:bg-slate-50 dark:active:bg-slate-800/50 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    <span className="truncate">{primaryCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>Row {row.rowNumber}</span>
                  </div>
                  <h4 className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2">
                    {primaryTitle}
                  </h4>
                </div>
                {!tab.readOnly && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditRow(row);
                    }}
                    className="min-h-[40px] px-3 inline-flex items-center gap-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#18222D] shrink-0 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                )}
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                {detailIndices.map((idx) => {
                  const h = headers[idx];
                  const val = row.cells[idx]?.trim();
                  if (!val) return null;
                  const mono = isMonoColumn(h);
                  const semantic = getSemanticCellClass(h, val);
                  return (
                    <div key={idx} className="min-w-0">
                      <dt className="text-slate-500 dark:text-slate-400 truncate">{h}</dt>
                      <dd
                        className={`mt-0.5 truncate ${
                          mono ? 'font-mono tabular-nums' : ''
                        } ${semantic}`}
                      >
                        {val}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          );
        })}
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D131A] text-xs text-slate-600 dark:text-slate-400">
        <span className="font-mono tabular-nums">
          Showing {startItem}–{endItem} of {totalFilteredCount} record{totalFilteredCount === 1 ? '' : 's'}
        </span>
        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111820] text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Previous
            </button>
            <span className="px-2 font-mono tabular-nums text-slate-700 dark:text-slate-300">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111820] text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
