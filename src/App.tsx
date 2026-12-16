import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  PackageCheck,
  Boxes,
  ArrowUpRight,
  Building2,
  BarChart3,
  Search,
  ScanLine,
  RefreshCw,
  Plus,
  Download,
  Sun,
  Moon,
  Lock,
  Unlock,
  X,
  AlertCircle,
  CheckCircle2,
  Columns3,
  FileText,
} from 'lucide-react';
import {
  SHEET_TABS,
  SheetData,
  SheetKey,
  SheetRow,
  computeSheetKpis,
  exportRowsToCsv,
  fetchSheetData,
  parseCurrencyNumber,
  saveSheetRecord,
  isNumericColumn,
} from './lib/sheets';
import { DataGrid, SortState } from './components/DataGrid';
import { RecordDrawer } from './components/RecordDrawer';
import { ScannerModal } from './components/ScannerModal';
import { PasscodeModal } from './components/PasscodeModal';
import { ServiceDocumentView } from './components/ServiceDocumentView';

const TAB_ICONS: Record<SheetKey, typeof PackageCheck> = {
  'Inward Register': PackageCheck,
  'Master Inventory': Boxes,
  'Outward Issue Log': ArrowUpRight,
  'Approved Vendor List (AVL)': Building2,
  'Stock Summary & ROP': BarChart3,
};

const PAGE_SIZE = 50;

function readInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem('smd-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function readStoredPasscode(): string {
  try {
    return sessionStorage.getItem('pc') || '';
  } catch {
    return '';
  }
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(readInitialTheme);
  const [activeView, setActiveView] = useState<'register' | 'document'>('register');
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [sheetCache, setSheetCache] = useState<Partial<Record<SheetKey, SheetData>>>({});
  const [loadingSheet, setLoadingSheet] = useState<SheetKey | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Filters, search, columns, sort, pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [primaryFilter, setPrimaryFilter] = useState('');
  const [secondaryFilter, setSecondaryFilter] = useState('');
  const [columnMode, setColumnMode] = useState<'key' | 'all'>('key');
  const [sort, setSort] = useState<SortState>({ columnIndex: null, direction: 'asc' });
  const [page, setPage] = useState(1);

  // Modals & Drawers
  const [scannerOpen, setScannerOpen] = useState(false);
  const [drawerState, setDrawerState] = useState<{
    open: boolean;
    mode: 'view' | 'edit' | 'create';
    row: SheetRow | null;
  }>({ open: false, mode: 'view', row: null });

  // Saving & Passcode
  const [passcode, setPasscode] = useState<string>(readStoredPasscode);
  const [passcodeModalOpen, setPasscodeModalOpen] = useState(false);
  const [passcodeError, setPasscodeError] = useState<string | null>(null);
  const [pendingSaveValues, setPendingSaveValues] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const activeTab = SHEET_TABS[activeTabIndex];
  const activeData = sheetCache[activeTab.id];

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('smd-theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const loadTab = useCallback(async (tabIdx: number) => {
    const tab = SHEET_TABS[tabIdx];
    setLoadingSheet(tab.id);
    setLoadError(null);
    try {
      const data = await fetchSheetData(tab);
      setSheetCache((prev) => ({ ...prev, [tab.id]: data }));
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? `Could not load ${tab.id}: ${err.message}`
          : `Could not load ${tab.id}.`
      );
    } finally {
      setLoadingSheet((curr) => (curr === tab.id ? null : curr));
    }
  }, []);

  // Load active tab if not cached
  useEffect(() => {
    if (!sheetCache[activeTab.id]) {
      loadTab(activeTabIndex);
    }
  }, [activeTab.id, activeTabIndex, sheetCache, loadTab]);

  const handleSelectTab = (index: number) => {
    setActiveView('register');
    if (index === activeTabIndex && activeView === 'register') return;
    setActiveTabIndex(index);
    setSearchQuery('');
    setPrimaryFilter('');
    setSecondaryFilter('');
    setSort({ columnIndex: null, direction: 'asc' });
    setPage(1);
    setLoadError(null);
  };

  // Available secondary categories (e.g., Category in Master Inventory / ROP)
  const secondaryOptions = useMemo(() => {
    if (!activeData || !activeTab.secondaryFilterColumn) return [];
    const colIdx = activeData.headers.indexOf(activeTab.secondaryFilterColumn);
    if (colIdx < 0) return [];
    const unique = new Set<string>();
    for (const row of activeData.rows) {
      const val = row.cells[colIdx]?.trim();
      if (val && val !== '-') unique.add(val);
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [activeData, activeTab.secondaryFilterColumn]);

  // Visible columns (Key vs All)
  const visibleColumnIndices = useMemo(() => {
    if (!activeData) return [];
    if (columnMode === 'all') {
      return activeData.headers.map((_, idx) => idx);
    }
    const indices = activeTab.keyColumns
      .map((name) => activeData.headers.indexOf(name))
      .filter((idx) => idx >= 0);
    if (indices.length > 0) return indices;
    return activeData.headers.slice(0, 8).map((_, idx) => idx);
  }, [activeData, activeTab.keyColumns, columnMode]);

  // Filtered and sorted rows
  const filteredRows = useMemo(() => {
    if (!activeData) return [];
    const q = searchQuery.trim().toLowerCase();
    const primaryColIdx = activeTab.filterColumn
      ? activeData.headers.indexOf(activeTab.filterColumn)
      : -1;
    const secondaryColIdx = activeTab.secondaryFilterColumn
      ? activeData.headers.indexOf(activeTab.secondaryFilterColumn)
      : -1;

    let list = activeData.rows.filter((row) => {
      if (primaryFilter && primaryColIdx >= 0) {
        const cellVal = (row.cells[primaryColIdx] || '').trim();
        if (cellVal.toLowerCase() !== primaryFilter.toLowerCase()) return false;
      }
      if (secondaryFilter && secondaryColIdx >= 0) {
        const cellVal = (row.cells[secondaryColIdx] || '').trim();
        if (cellVal !== secondaryFilter) return false;
      }
      if (q) {
        const hay = row.cells.join('\u0001').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort.columnIndex !== null && sort.columnIndex < activeData.headers.length) {
      const colIdx = sort.columnIndex;
      const header = activeData.headers[colIdx];
      const numeric = isNumericColumn(header);
      const dir = sort.direction === 'asc' ? 1 : -1;

      list = [...list].sort((a, b) => {
        const av = (a.cells[colIdx] || '').trim();
        const bv = (b.cells[colIdx] || '').trim();
        if (!av && !bv) return 0;
        if (!av) return 1;
        if (!bv) return -1;
        if (numeric) {
          return (parseCurrencyNumber(av) - parseCurrencyNumber(bv)) * dir;
        }
        return av.localeCompare(bv, undefined, { numeric: true, sensitivity: 'base' }) * dir;
      });
    }

    return list;
  }, [activeData, activeTab, searchQuery, primaryFilter, secondaryFilter, sort]);

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredRows.slice(start, start + PAGE_SIZE);
  }, [filteredRows, page]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [searchQuery, primaryFilter, secondaryFilter, activeTabIndex]);

  const kpis = useMemo(
    () => computeSheetKpis(activeTab, activeData, filteredRows),
    [activeTab, activeData, filteredRows]
  );

  const handleToggleSort = (colIdx: number) => {
    setSort((prev) => {
      if (prev.columnIndex === colIdx) {
        return {
          columnIndex: colIdx,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
        };
      }
      return { columnIndex: colIdx, direction: 'asc' };
    });
  };

  const executeSave = async (values: string[], codeToUse: string) => {
    if (!values.some((v) => v.trim() !== '')) {
      setSaveError('Enter at least one field value before saving.');
      return;
    }
    setSaving(true);
    setSaveError(null);
    setPasscodeError(null);

    try {
      const rowNumber =
        drawerState.mode === 'edit' && drawerState.row
          ? drawerState.row.rowNumber
          : null;

      await saveSheetRecord({
        sheet: activeTab.id,
        rowNumber,
        values,
        passcode: codeToUse,
      });

      setPasscode(codeToUse);
      try {
        sessionStorage.setItem('pc', codeToUse);
      } catch {
        // ignore
      }

      setPendingSaveValues(null);
      setPasscodeModalOpen(false);
      setDrawerState({ open: false, mode: 'view', row: null });
      await loadTab(activeTabIndex);
      setToast(
        rowNumber !== null
          ? `Updated row ${rowNumber} in ${activeTab.id}.`
          : `Added new record to ${activeTab.id}.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Save failed.';
      if (/passcode/i.test(msg)) {
        setPasscode('');
        try {
          sessionStorage.removeItem('pc');
        } catch {
          // ignore
        }
        setPendingSaveValues(values);
        setPasscodeError(msg);
        setPasscodeModalOpen(true);
      } else {
        setSaveError(msg);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDrawerSubmit = (values: string[]) => {
    if (!values.some((v) => v.trim() !== '')) {
      setSaveError('Enter at least one field value before saving.');
      return;
    }
    if (!passcode) {
      setPendingSaveValues(values);
      setPasscodeError(null);
      setPasscodeModalOpen(true);
      return;
    }
    executeSave(values, passcode);
  };

  const handlePasscodeConfirm = (enteredCode: string) => {
    setPasscodeModalOpen(false);
    if (pendingSaveValues) {
      executeSave(pendingSaveValues, enteredCode);
    } else {
      setPasscode(enteredCode);
      try {
        sessionStorage.setItem('pc', enteredCode);
      } catch {
        // ignore
      }
      setToast('Editing passcode unlocked for this session.');
    }
  };

  const handleClearPasscode = () => {
    setPasscode('');
    try {
      sessionStorage.removeItem('pc');
    } catch {
      // ignore
    }
    setToast('Session passcode cleared.');
  };

  const handleOpenCreate = () => {
    if (activeTab.readOnly || !activeData) return;
    setSaveError(null);
    setDrawerState({ open: true, mode: 'create', row: null });
  };

  const handleScanDecoded = useCallback((decodedText: string) => {
    setSearchQuery(decodedText);
    setToast(`Scanned code: ${decodedText}`);
  }, []);

  const isLoadingActive = loadingSheet === activeTab.id;
  const hasActiveFilters = Boolean(searchQuery.trim() || primaryFilter || secondaryFilter);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 print:block print:bg-white">
      {/* Desktop Sidebar */}
      <aside className="print:hidden hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] z-20">
        <div className="h-14 px-5 flex items-center border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[#0B6E6E] dark:bg-teal-600 text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
              SM
            </div>
            <span className="font-display font-bold text-[15px] tracking-tight text-slate-900 dark:text-white truncate">
              Sastha Medistek
            </span>
          </div>
        </div>

        <nav aria-label="Registers" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="px-2.5 pb-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            ISO 13485 Registers
          </p>
          {SHEET_TABS.map((tab, idx) => {
            const Icon = TAB_ICONS[tab.id];
            const isActive = activeView === 'register' && idx === activeTabIndex;
            const cachedCount = sheetCache[tab.id]?.rows.length;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(idx)}
                className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0B6E6E]/10 dark:bg-teal-500/15 text-[#0B6E6E] dark:text-teal-300'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.id}</span>
                </span>
                {cachedCount !== undefined && (
                  <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                    {cachedCount}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800">
            <p className="px-2.5 pb-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Documents &amp; Forms
            </p>
            <button
              type="button"
              onClick={() => setActiveView('document')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeView === 'document'
                  ? 'bg-[#0B6E6E]/10 dark:bg-teal-500/15 text-[#0B6E6E] dark:text-teal-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span className="truncate">Service &amp; Install Doc</span>
            </button>
          </div>
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 shrink-0">
          <button
            type="button"
            onClick={() =>
              passcode
                ? handleClearPasscode()
                : (setPendingSaveValues(null), setPasscodeError(null), setPasscodeModalOpen(true))
            }
            className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {passcode ? (
                <Unlock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-slate-400" />
              )}
              <span>{passcode ? 'Passcode Unlocked' : 'Unlock Editing'}</span>
            </span>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              {passcode ? 'Lock' : 'Set'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-slate-500" />
              )}
              <span>{theme === 'dark' ? 'Light Appearance' : 'Dark Appearance'}</span>
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-64 pb-20 md:pb-8 print:pl-0 print:pb-0">
        {/* Top Bar (Desktop + Mobile) */}
        <header className="print:hidden sticky top-0 z-20 h-[52px] md:h-14 px-4 md:px-6 flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#111820]/95 backdrop-blur-sm">
          {/* Left: Breadcrumb / Mobile Title */}
          <div className="flex items-center gap-2 min-w-0">
            <span className="hidden md:inline text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {activeView === 'document' ? 'Documents' : 'Registers'}
            </span>
            <span className="hidden md:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
              /
            </span>
            <h1 className="font-display text-sm md:text-[15px] font-semibold text-slate-900 dark:text-white truncate">
              {activeView === 'document'
                ? 'Service & Installation Register'
                : activeTab.id}
            </h1>
          </div>

          {/* Right: Concise Primary Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle appearance"
              className="md:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {activeView === 'register' && (
              <>
                <button
                  type="button"
                  onClick={() => setScannerOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#18222D] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ScanLine className="w-3.5 h-3.5" />
                  Scan Code
                </button>

                {!activeTab.readOnly && (
                  <button
                    type="button"
                    onClick={handleOpenCreate}
                    disabled={!activeData}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 md:py-1.5 text-xs font-medium rounded-lg bg-[#0B6E6E] hover:bg-[#095959] dark:bg-teal-600 dark:hover:bg-teal-500 text-white disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Record</span>
                  </button>
                )}
              </>
            )}
          </div>
        </header>

        {/* Main Workspace Viewport */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-6 py-5 space-y-5 print:p-0 print:max-w-none">
          {activeView === 'document' ? (
            <ServiceDocumentView masterInventory={sheetCache['Master Inventory']} />
          ) : (
            <>
          {/* Section Subtitle & Last Synced Info */}
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {activeTab.description}
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Live Google Sheets Sync</span>
              {activeData && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    Updated {new Date(activeData.loadedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* KPI Summary Strip (Single Elevation, Hairline Divided) */}
          <section
            aria-label="Register summary"
            className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111820] divide-y lg:divide-y-0 divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden"
          >
            {kpis.map((metric) => {
              const valueTone =
                metric.tone === 'positive'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : metric.tone === 'warning'
                  ? 'text-amber-700 dark:text-amber-400'
                  : metric.tone === 'danger'
                  ? 'text-rose-700 dark:text-rose-400'
                  : 'text-slate-900 dark:text-white';

              return (
                <div key={metric.label} className="px-4 py-3.5 sm:px-5 sm:py-4">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                    {metric.label}
                  </p>
                  <p
                    className={`mt-1 text-xl sm:text-2xl font-display font-bold font-mono tabular-nums truncate ${valueTone}`}
                  >
                    {metric.value}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                    {metric.subtext}
                  </p>
                </div>
              );
            })}
          </section>

          {/* Error Banner */}
          {loadError && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-sm text-rose-800 dark:text-rose-300">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loadError}</span>
              </div>
              <button
                type="button"
                onClick={() => loadTab(activeTabIndex)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-rose-300 dark:border-rose-800 bg-white dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors cursor-pointer"
              >
                Retry Sync
              </button>
            </div>
          )}

          {/* Toast Feedback */}
          {toast && (
            <div
              role="status"
              className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-2.5 text-sm text-emerald-900 dark:text-emerald-300"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{toast}</span>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss message"
                className="p-1 text-emerald-700 dark:text-emerald-400 hover:opacity-75 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Filter & Action Toolbar */}
          <section className="space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
              {/* Search + Mobile Scan */}
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={`Search ${activeTab.short} by code, item, vendor, invoice, or location...`}
                    aria-label="Search register"
                    className="w-full pl-9 pr-9 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111820] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0B6E6E] dark:focus:ring-teal-500"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setScannerOpen(true)}
                  aria-label="Scan barcode"
                  className="sm:hidden min-h-[40px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111820] text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
                >
                  <ScanLine className="w-4 h-4" />
                </button>
              </div>

              {/* Secondary Controls: Category Select, Columns Toggle, Export, Refresh */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {secondaryOptions.length > 0 && (
                  <select
                    value={secondaryFilter}
                    onChange={(e) => setSecondaryFilter(e.target.value)}
                    aria-label={`Filter by ${activeTab.secondaryFilterColumn}`}
                    className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111820] text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0B6E6E] dark:focus:ring-teal-500 max-w-[200px]"
                  >
                    <option value="">All Categories</option>
                    {secondaryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                )}

                <div
                  role="group"
                  aria-label="Column density"
                  className="hidden md:inline-flex items-center p-0.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#0D131A]"
                >
                  <button
                    type="button"
                    onClick={() => setColumnMode('key')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      columnMode === 'key'
                        ? 'bg-white dark:bg-[#1B2430] text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <Columns3 className="w-3.5 h-3.5" />
                    Key Columns
                  </button>
                  <button
                    type="button"
                    onClick={() => setColumnMode('all')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      columnMode === 'all'
                        ? 'bg-white dark:bg-[#1B2430] text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    All ({activeData?.headers.length ?? '—'})
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!activeData || filteredRows.length === 0}
                  onClick={() =>
                    activeData &&
                    exportRowsToCsv(activeTab.id, activeData.headers, filteredRows)
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111820] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>

                <button
                  type="button"
                  disabled={isLoadingActive}
                  onClick={() => loadTab(activeTabIndex)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111820] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingActive ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>
            </div>

            {/* Interactive Segmented Filter Tabs */}
            {activeTab.filterOptions && activeTab.filterOptions.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <div className="inline-flex items-center p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/90 dark:bg-[#0D131A]">
                  {activeTab.filterOptions.map((opt) => {
                    const active = primaryFilter === opt.value;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setPrimaryFilter(opt.value)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-white dark:bg-[#1B2430] text-slate-900 dark:text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setPrimaryFilter('');
                      setSecondaryFilter('');
                    }}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </section>

          {/* High-Density Data Grid / Mobile List */}
          <DataGrid
            tab={activeTab}
            headers={activeData?.headers ?? []}
            visibleColumnIndices={visibleColumnIndices}
            rows={paginatedRows}
            totalFilteredCount={filteredRows.length}
            page={page}
            pageSize={PAGE_SIZE}
            loading={isLoadingActive}
            sort={sort}
            hasActiveFilters={hasActiveFilters}
            onToggleSort={handleToggleSort}
            onInspectRow={(row) => {
              setSaveError(null);
              setDrawerState({ open: true, mode: 'view', row });
            }}
            onEditRow={(row) => {
              setSaveError(null);
              setDrawerState({ open: true, mode: 'edit', row });
            }}
            onPageChange={setPage}
            onClearFilters={() => {
              setSearchQuery('');
              setPrimaryFilter('');
              setSecondaryFilter('');
            }}
            onCreateNew={handleOpenCreate}
          />
            </>
          )}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar (<= 15% aggregate sticky height with top bar) */}
      <nav
        aria-label="Mobile register navigation"
        className="print:hidden md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#111820]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-6 h-[56px]">
          {SHEET_TABS.map((tab, idx) => {
            const Icon = TAB_ICONS[tab.id];
            const isActive = activeView === 'register' && idx === activeTabIndex;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(idx)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#0B6E6E] dark:text-teal-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="truncate max-w-full px-1">{tab.short}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setActiveView('document')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
              activeView === 'document'
                ? 'text-[#0B6E6E] dark:text-teal-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <FileText className="w-[18px] h-[18px]" />
            <span className="truncate max-w-full px-1">Doc</span>
          </button>
        </div>
      </nav>

      {/* Slide-Over Record Inspector & Editor */}
      <RecordDrawer
        open={drawerState.open}
        mode={drawerState.mode}
        tab={activeTab}
        headers={activeData?.headers ?? []}
        row={drawerState.row}
        saving={saving}
        saveError={saveError}
        onClose={() => !saving && setDrawerState((prev) => ({ ...prev, open: false }))}
        onSwitchToEdit={() => setDrawerState((prev) => ({ ...prev, mode: 'edit' }))}
        onSubmit={handleDrawerSubmit}
      />

      {/* Live Barcode / QR Scanner */}
      <ScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScan={handleScanDecoded}
      />

      {/* In-App Editing Passcode Modal */}
      <PasscodeModal
        open={passcodeModalOpen}
        errorMessage={passcodeError}
        onCancel={() => {
          setPasscodeModalOpen(false);
          setPendingSaveValues(null);
        }}
        onConfirm={handlePasscodeConfirm}
      />
    </div>
  );
}
