import { useEffect, useMemo, useState } from 'react';
import { X, Pencil, Save, Loader2, AlertCircle } from 'lucide-react';
import {
  DROPDOWNS,
  SheetRow,
  SheetTabConfig,
  isMonoColumn,
} from '../lib/sheets';

interface RecordDrawerProps {
  open: boolean;
  mode: 'view' | 'edit' | 'create';
  tab: SheetTabConfig;
  headers: string[];
  row: SheetRow | null;
  saving: boolean;
  saveError: string | null;
  onClose: () => void;
  onSwitchToEdit: () => void;
  onSubmit: (values: string[]) => void;
}

export function RecordDrawer({
  open,
  mode,
  tab,
  headers,
  row,
  saving,
  saveError,
  onClose,
  onSwitchToEdit,
  onSubmit,
}: RecordDrawerProps) {
  const [values, setValues] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    if (row && (mode === 'edit' || mode === 'view')) {
      setValues(headers.map((_, idx) => row.cells[idx] ?? ''));
    } else {
      setValues(headers.map(() => ''));
    }
  }, [open, mode, row, headers]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, saving, onClose]);

  const groupedFields = useMemo(() => {
    const headerIndex = new Map<string, number>();
    headers.forEach((h, i) => headerIndex.set(h, i));

    const assigned = new Set<number>();
    const sections: { title: string; fields: { header: string; index: number }[] }[] = [];

    for (const group of tab.fieldGroups) {
      const fields: { header: string; index: number }[] = [];
      for (const col of group.columns) {
        const idx = headerIndex.get(col);
        if (idx !== undefined && !assigned.has(idx)) {
          assigned.add(idx);
          fields.push({ header: col, index: idx });
        }
      }
      if (fields.length > 0) {
        sections.push({ title: group.title, fields });
      }
    }

    const leftovers: { header: string; index: number }[] = [];
    headers.forEach((h, idx) => {
      if (!assigned.has(idx)) {
        leftovers.push({ header: h, index: idx });
      }
    });
    if (leftovers.length > 0) {
      sections.push({ title: 'Additional Fields', fields: leftovers });
    }

    return sections;
  }, [headers, tab.fieldGroups]);

  if (!open) return null;

  const isEditing = mode === 'edit' || mode === 'create';
  const title =
    mode === 'create'
      ? `New ${tab.short} Record`
      : mode === 'edit'
      ? `Edit Row ${row?.rowNumber ?? ''}`
      : `Record Details · Row ${row?.rowNumber ?? ''}`;

  const primarySubtitle =
    row && mode !== 'create'
      ? [row.cells[0], row.cells[2] || row.cells[1]].filter(Boolean).join(' · ')
      : tab.id;

  const handleFieldChange = (index: number, nextVal: string) => {
    setValues((prev) => {
      const copy = [...prev];
      copy[index] = nextVal;
      return copy;
    });
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="w-full max-w-2xl h-full flex flex-col bg-white dark:bg-[#111820] border-l border-slate-200 dark:border-slate-800 shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="min-w-0">
            <h2
              id="drawer-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
            >
              {title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {primarySubtitle}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {mode === 'view' && !tab.readOnly && (
              <button
                type="button"
                onClick={onSwitchToEdit}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#18222D] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit Record
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              aria-label="Close panel"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-7">
          {saveError && (
            <div className="flex items-start gap-2.5 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-3.5 text-sm text-rose-800 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{saveError}</span>
            </div>
          )}

          {groupedFields.map((section) => (
            <section key={section.title}>
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 pb-2 mb-3.5 border-b border-slate-200 dark:border-slate-800">
                {section.title}
              </h3>

              {isEditing ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {section.fields.map(({ header, index }) => {
                    const dropdownOptions = DROPDOWNS[header];
                    const val = values[index] ?? '';
                    const mono = isMonoColumn(header);
                    const isWide =
                      header === 'Item Description' ||
                      header === 'Item Name' ||
                      header === 'Remarks' ||
                      header === 'Supplied Category / Scope';

                    return (
                      <div key={header} className={isWide ? 'sm:col-span-2' : ''}>
                        <label
                          htmlFor={`field-${index}`}
                          className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                        >
                          {header}
                        </label>
                        {dropdownOptions ? (
                          <select
                            id={`field-${index}`}
                            value={val}
                            onChange={(e) => handleFieldChange(index, e.target.value)}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B6E6E] dark:focus:ring-teal-500"
                          >
                            <option value="">Select option...</option>
                            {dropdownOptions.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                            {val && !dropdownOptions.includes(val) && (
                              <option value={val}>{val}</option>
                            )}
                          </select>
                        ) : (
                          <input
                            id={`field-${index}`}
                            type="text"
                            value={val}
                            onChange={(e) => handleFieldChange(index, e.target.value)}
                            className={`w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0B6E6E] dark:focus:ring-teal-500 ${
                              mono ? 'font-mono tabular-nums' : ''
                            }`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5">
                  {section.fields.map(({ header, index }) => {
                    const val = values[index]?.trim() || '';
                    const mono = isMonoColumn(header);
                    const isWide =
                      header === 'Item Description' ||
                      header === 'Item Name' ||
                      header === 'Remarks' ||
                      header === 'Line Key' ||
                      header === 'Weak Key';

                    return (
                      <div key={header} className={isWide ? 'sm:col-span-2' : ''}>
                        <dt className="text-xs text-slate-500 dark:text-slate-400">
                          {header}
                        </dt>
                        <dd
                          className={`mt-0.5 text-sm break-words ${
                            val
                              ? 'text-slate-900 dark:text-slate-100 font-medium'
                              : 'text-slate-400 dark:text-slate-600'
                          } ${mono ? 'font-mono tabular-nums' : ''}`}
                        >
                          {val || '—'}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              )}
            </section>
          ))}
        </div>

        {/* Drawer Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D131A] shrink-0">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {tab.readOnly
              ? 'Read-only automated summary sheet'
              : `Syncs directly to ${tab.id}`}
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111820] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isEditing ? 'Cancel' : 'Close'}
            </button>
            {isEditing && (
              <button
                type="button"
                disabled={saving}
                onClick={() => onSubmit(values)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#0B6E6E] hover:bg-[#095959] dark:bg-teal-600 dark:hover:bg-teal-500 text-white disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save to Sheet
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
