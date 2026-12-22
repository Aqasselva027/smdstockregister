(() => {
  'use strict';

  const ICONS = {
    inward: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg>',
    master: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    outward: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>',
    avl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>',
    rop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    unlock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>',
    sort: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>',
    sortAsc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>',
    sortDesc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>',
    barcode: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 5v14"/><path d="M8 5v14"/><path d="M12 5v14"/><path d="M17 5v14"/><path d="M21 5v14"/></svg>',
    alerts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
  };

  const state = {
    config: null,
    theme: 'light',
    activeView: 'register',
    activeTabIndex: 0,
    cache: {},
    loadingSheet: null,
    loadError: null,
    activeSyncCount: 0,
    syncFlashActive: false,
    syncFlashTimer: null,
    lastSyncTimeText: '',
    searchQuery: '',
    primaryFilter: '',
    secondaryFilter: '',
    columnMode: 'key',
    sortCol: null,
    sortDir: 'asc',
    page: 1,
    passcode: '',
    scriptUnlocked: false,
    pendingSaveValues: null,
    pendingAction: null,
    pendingCallback: null,
    drawer: { open: false, mode: 'view', row: null, saving: false, error: null },
    toastTimer: null,
    scanner: { instance: null, active: false },
    docConfirmReset: false,
    localBills: {},
    online: typeof navigator !== 'undefined' ? navigator.onLine !== false : true,
    deferredInstallPrompt: null,
    offlineCacheCount: 0,
    outboxCount: 0,
    alerts: {
      cat: 'all',
      items: [],
      rgpReturningRows: new Set()
    },
    billEntry: {
      fileName: '',
      mimeType: '',
      base64: '',
      dataUrl: '',
      reading: false,
      saving: false,
      items: []
    },
    scanAction: {
      query: '',
      tab: 'timeline',
      ctx: null,
      saving: false
    },
    grn: {
      subTab: 'batch',
      search: '',
      filter: 'missing',
      syncing: false,
      error: null,
      toast: null,
      barcodeSource: 'master',
      barcodeFilter: 'all',
      barcodeSearch: '',
      selectedBarcodes: new Set(),
      scriptText: ''
    }
  };

  const $ = (id) => document.getElementById(id);

  function readTheme() {
    try {
      const saved = localStorage.getItem('smd-theme');
      if (saved === 'dark' || saved === 'light') return saved;
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    } catch {
      // ignore
    }
    return 'light';
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('smd-theme', theme);
    } catch {
      // ignore
    }
    const isDark = theme === 'dark';
    $('themeIconDesktop').innerHTML = isDark ? ICONS.sun : ICONS.moon;
    $('themeLabelDesktop').textContent = isDark ? 'Light Appearance' : 'Dark Appearance';
    $('themeToggleMobile').innerHTML = isDark ? ICONS.sun : ICONS.moon;
  }

  function readPasscode() {
    try {
      return sessionStorage.getItem('pc') || '';
    } catch {
      return '';
    }
  }

  const SCRIPT_TAB_SHA256 = '13b3c08ab2f4e2d7ee684ee2c4f2ffb110c594ebf4e848ec9ad518bc142060df';
  let scriptCheckToken = 0;

  async function verifyScriptTabPasscode(code) {
    if (!code || !window.crypto || !window.crypto.subtle) return false;
    try {
      const data = new TextEncoder().encode(code);
      const buf = await window.crypto.subtle.digest('SHA-256', data);
      const hex = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      return hex === SCRIPT_TAB_SHA256;
    } catch {
      return false;
    }
  }

  function applyScriptTabVisibility(unlocked) {
    state.scriptUnlocked = Boolean(unlocked);
    const btn = $('grnTabScript');
    if (btn) btn.classList.toggle('hidden', !state.scriptUnlocked);
    if (!state.scriptUnlocked && state.grn.subTab === 'script') {
      state.grn.subTab = 'batch';
      if (state.activeView === 'grn') renderGrnStudio();
    }
  }

  function syncScriptTabVisibility() {
    const token = ++scriptCheckToken;
    const code = state.passcode;
    if (!code) {
      applyScriptTabVisibility(false);
      return;
    }
    verifyScriptTabPasscode(code).then((ok) => {
      if (token !== scriptCheckToken) return;
      applyScriptTabVisibility(ok);
    });
  }

  function updatePasscodeUi() {
    const unlocked = Boolean(state.passcode);
    $('passcodeIcon').innerHTML = unlocked ? ICONS.unlock : ICONS.lock;
    $('passcodeLabel').textContent = unlocked ? 'Passcode Unlocked' : 'Unlock Editing';
    $('passcodeActionLabel').textContent = unlocked ? 'Lock' : 'Set';
    syncScriptTabVisibility();
  }

  function showToast(message) {
    const banner = $('toastBanner');
    $('toastBannerText').textContent = message;
    banner.classList.remove('hidden');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => banner.classList.add('hidden'), 4000);
  }

  function activeTab() {
    return state.config.tabs[state.activeTabIndex];
  }

  function activeData() {
    return state.cache[activeTab().id] || null;
  }

  function isNumericCol(header) {
    return state.config.numericHeaders.includes(header);
  }

  function isMonoCol(header) {
    return state.config.monoHeaders.includes(header);
  }

  function parseNumeric(raw) {
    if (!raw) return 0;
    const cleaned = String(raw).replace(/[^0-9.-]/g, '');
    const n = parseFloat(cleaned);
    return Number.isFinite(n) ? n : 0;
  }

  // =========================================================================
  // OFFLINE INDEXEDDB CACHE, OUTBOX SYNC QUEUE & PWA INSTALL
  // =========================================================================
  function openOfflineDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open('smd-offline-db', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('sheets')) {
          db.createObjectStore('sheets', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('outbox')) {
          db.createObjectStore('outbox', { keyPath: 'id', autoIncrement: true });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
    });
  }

  async function idbSaveSheet(sheetName, data) {
    try {
      const db = await openOfflineDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction('sheets', 'readwrite');
        tx.objectStore('sheets').put({
          id: sheetName,
          headers: data.headers,
          rows: data.rows,
          loadedAt: data.loadedAt,
          headerRow: data.headerRow
        });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {}
  }

  async function idbReadSheet(sheetName) {
    try {
      const db = await openOfflineDb();
      return await new Promise((resolve) => {
        const tx = db.transaction('sheets', 'readonly');
        const req = tx.objectStore('sheets').get(sheetName);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch {
      return null;
    }
  }

  async function idbListSheets() {
    try {
      const db = await openOfflineDb();
      return await new Promise((resolve) => {
        const tx = db.transaction('sheets', 'readonly');
        const req = tx.objectStore('sheets').getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      });
    } catch {
      return [];
    }
  }

  async function idbQueueOutbox(entry) {
    const db = await openOfflineDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction('outbox', 'readwrite');
      tx.objectStore('outbox').add({ ...entry, createdAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    await refreshOfflineStatusUi();
  }

  async function idbGetOutbox() {
    try {
      const db = await openOfflineDb();
      return await new Promise((resolve) => {
        const tx = db.transaction('outbox', 'readonly');
        const req = tx.objectStore('outbox').getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      });
    } catch {
      return [];
    }
  }

  async function idbDeleteOutbox(id) {
    const db = await openOfflineDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction('outbox', 'readwrite');
      tx.objectStore('outbox').delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function refreshOfflineStatusUi() {
    const [sheets, outbox] = await Promise.all([idbListSheets(), idbGetOutbox()]);
    state.offlineCacheCount = sheets.length;
    state.outboxCount = outbox.length;

    const netDot = $('sidebarNetDot');
    if (netDot) netDot.classList.toggle('offline', !state.online);
    if ($('offlineCacheLabel')) {
      $('offlineCacheLabel').textContent = state.online ? 'Offline Cache Ready' : 'Offline Mode';
    }
    if ($('offlineCacheCount')) {
      $('offlineCacheCount').textContent = sheets.length ? sheets.length + ' tabs' : 'Save';
    }
    if ($('syncOutboxTopBtn')) {
      $('syncOutboxTopBtn').classList.toggle('hidden', outbox.length === 0);
      $('syncOutboxTopLabel').textContent = 'Sync Pending (' + outbox.length + ')';
    }
    if ($('offlineModeBanner')) {
      const showBanner = !state.online || outbox.length > 0;
      $('offlineModeBanner').classList.toggle('hidden', !showBanner);
      if (!state.online) {
        $('offlineModeText').textContent =
          'Offline mode — showing cached field data.' +
          (outbox.length ? ' ' + outbox.length + ' change(s) queued to sync.' : '');
      } else if (outbox.length > 0) {
        $('offlineModeText').textContent =
          outbox.length + ' offline change(s) waiting to sync with Google Sheets.';
      }
      $('offlineRetrySyncBtn').classList.toggle('hidden', !(state.online && outbox.length > 0));
    }
    updateSyncIndicatorUi();
  }

  function updateSyncIndicatorUi() {
    const isSyncing = state.activeSyncCount > 0;
    const curData = state.config ? activeData() : null;
    const isOffline = !state.online || Boolean(curData && curData._fromOffline);
    const meta = $('syncMeta');
    const label = $('syncSourceLabel');
    const netDot = $('sidebarNetDot');

    if (netDot) {
      netDot.classList.toggle('is-syncing', isSyncing && !isOffline);
    }

    if (meta) {
      meta.classList.toggle('is-syncing', isSyncing && !isOffline);
      meta.classList.toggle('is-offline', isOffline && !isSyncing);
      meta.classList.toggle('is-updated', !isSyncing && !isOffline && state.syncFlashActive);
    }

    if (label) {
      if (isSyncing && !isOffline) {
        label.textContent = 'Syncing Google Sheets…';
      } else if (isOffline) {
        label.textContent = 'Offline IndexedDB Cache';
      } else if (state.syncFlashActive) {
        label.textContent = 'Google Sheets Updated';
      } else {
        label.textContent = 'Live Google Sheets Sync';
      }
    }
  }

  function beginLiveSync() {
    state.activeSyncCount++;
    if (state.syncFlashTimer) {
      clearTimeout(state.syncFlashTimer);
      state.syncFlashTimer = null;
    }
    state.syncFlashActive = false;
    updateSyncIndicatorUi();
  }

  function endLiveSync(didUpdate) {
    state.activeSyncCount = Math.max(0, state.activeSyncCount - 1);
    if (state.activeSyncCount === 0 && didUpdate && state.online) {
      state.syncFlashActive = true;
      if (state.syncFlashTimer) clearTimeout(state.syncFlashTimer);
      state.syncFlashTimer = setTimeout(() => {
        state.syncFlashActive = false;
        state.syncFlashTimer = null;
        updateSyncIndicatorUi();
      }, 1400);
    }
    updateSyncIndicatorUi();
  }

  async function cacheAllSheetsOffline() {
    if (!state.online) {
      showToast('Device is offline — showing ' + state.offlineCacheCount + ' cached registers.');
      return;
    }
    if ($('offlineCacheCount')) $('offlineCacheCount').textContent = 'Saving...';
    const names = [
      ...state.config.tabs.map((t) => t.id),
      ...Object.keys(state.config.extraSheets || {})
    ];
    await ensureSheetsLoaded(names, true);
    await refreshOfflineStatusUi();
    showToast('Saved ' + state.offlineCacheCount + ' registers to device for offline field use.');
  }

  async function flushOutboxQueue(codeToUse) {
    if (!state.online) {
      showToast('Still offline — queued items will sync once internet reconnects.');
      return;
    }
    const items = await idbGetOutbox();
    if (items.length === 0) {
      showToast('All offline changes are already synced.');
      return;
    }
    let synced = 0;
    for (const item of items) {
      try {
        if (item.type === 'gasPost') {
          const payload = { ...item.payload, passcode: codeToUse };
          await postGas(payload);
        } else if (item.type === 'quickIssue') {
          await executeQuickIssuePayload(item.payload, codeToUse);
        } else if (item.type === 'quickIqc') {
          await executeQuickIqcPayload(item.payload, codeToUse);
        } else if (item.type === 'billEntry') {
          await executeBillEntryPayload(item.payload, codeToUse);
        }
        await idbDeleteOutbox(item.id);
        synced++;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (/passcode/i.test(msg)) {
          state.passcode = '';
          try { sessionStorage.removeItem('pc'); } catch {}
          updatePasscodeUi();
          state.pendingCallback = (nextCode) => flushOutboxQueue(nextCode);
          openPasscodeModal(msg);
          await refreshOfflineStatusUi();
          return;
        }
        showToast('Sync paused after ' + synced + ' item(s): ' + msg);
        await refreshOfflineStatusUi();
        return;
      }
    }

    state.passcode = codeToUse;
    try { sessionStorage.setItem('pc', codeToUse); } catch {}
    updatePasscodeUi();
    await refreshOfflineStatusUi();
    state.cache = {};
    await ensureSheetsLoaded([activeTab().id, 'Inward Register', 'Master Inventory', 'Outward Issue Log', 'Service Log', 'Document Log'], true);
    renderAll();
    showToast('Synced ' + synced + ' offline change(s) to Google Sheets.');
  }

  function setupPwaInstallUi() {
    const isStandalone =
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent || '');

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      if ($('pwaInstallBtn')) {
        $('pwaInstallBtn').classList.remove('hidden');
        $('pwaInstallLabel').textContent = 'Install App';
      }
      if ($('pwaInstallTopBtn')) $('pwaInstallTopBtn').classList.remove('hidden');
    });

    window.addEventListener('appinstalled', () => {
      state.deferredInstallPrompt = null;
      if ($('pwaInstallBtn')) $('pwaInstallBtn').classList.add('hidden');
      if ($('pwaInstallTopBtn')) $('pwaInstallTopBtn').classList.add('hidden');
      showToast('SMD Stock installed on your home screen.');
    });

    if (!isStandalone && isIos && $('pwaInstallBtn')) {
      $('pwaInstallBtn').classList.remove('hidden');
      $('pwaInstallLabel').textContent = 'Add to Home Screen';
    }

    const triggerInstall = async () => {
      if (state.deferredInstallPrompt) {
        state.deferredInstallPrompt.prompt();
        await state.deferredInstallPrompt.userChoice.catch(() => {});
        state.deferredInstallPrompt = null;
        if ($('pwaInstallBtn')) $('pwaInstallBtn').classList.add('hidden');
        if ($('pwaInstallTopBtn')) $('pwaInstallTopBtn').classList.add('hidden');
      } else if (isIos) {
        $('iosInstallBackdrop').classList.remove('hidden');
      }
    };

    if ($('pwaInstallBtn')) $('pwaInstallBtn').onclick = triggerInstall;
    if ($('pwaInstallTopBtn')) $('pwaInstallTopBtn').onclick = triggerInstall;
    if ($('iosInstallCloseBtn')) $('iosInstallCloseBtn').onclick = () => $('iosInstallBackdrop').classList.add('hidden');
    if ($('iosInstallDoneBtn')) $('iosInstallDoneBtn').onclick = () => $('iosInstallBackdrop').classList.add('hidden');
  }

  function getSheetMeta(sheetName) {
    const tab = state.config.tabs.find((t) => t.id === sheetName);
    if (tab) return tab;
    const extra = state.config.extraSheets && state.config.extraSheets[sheetName];
    if (extra) return { id: sheetName, headerRow: extra.headerRow || 1 };
    return null;
  }

  function parseSheetPayload(meta, json) {
    const values = Array.isArray(json.values) ? json.values : [];
    const hRow = Number(json.headerRow) || meta.headerRow || 1;
    const headers = (values[0] || []).map((v) => String(v == null ? '' : v).trim());
    while (headers.length > 0 && !headers[headers.length - 1]) {
      headers.pop();
    }
    const rows = values
      .slice(1)
      .map((cells, idx) => ({
        rowNumber: hRow + 1 + idx,
        cells: headers.map((_, colIdx) => (cells[colIdx] == null ? '' : String(cells[colIdx])))
      }))
      .filter((row) => row.cells.some((c) => c.trim() !== '') && !/^total$/i.test((row.cells[0] || '').trim()));
    return { headers, rows, loadedAt: Date.now(), headerRow: hRow, _fromOffline: false };
  }

  async function parseGasHttpResponse(res) {
    const raw = await res.text();
    if (!res.ok) {
      let serverErr = '';
      try {
        const ej = JSON.parse(raw);
        if (ej && ej.error) serverErr = ej.error;
      } catch {
        // ignore
      }
      throw new Error(serverErr || ('HTTP ' + res.status + ' from Google Sheets endpoint'));
    }
    let json;
    try {
      json = JSON.parse(raw);
    } catch {
      const hint = /<!doctype|<html/i.test(raw)
        ? 'Google Apps Script returned an HTML page instead of JSON. Check Deploy > Manage deployments > Who has access is set to "Anyone" and update apiUrl in config.json.'
        : 'Unexpected non-JSON response from Google Sheets endpoint.';
      throw new Error(hint);
    }
    if (json && json.error) {
      throw new Error(json.error);
    }
    return json;
  }

  async function postGas(body) {
    // Primary: same-origin /api/gas proxy (prevents browser CORS / redirect Failed to fetch errors)
    try {
      const proxyRes = await fetch('/api/gas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (proxyRes.status !== 404 && proxyRes.status !== 405) {
        return await parseGasHttpResponse(proxyRes);
      }
    } catch (err) {
      if (err && err.message && !/failed to fetch|networkerror|load failed/i.test(err.message)) {
        throw err;
      }
    }
    // Fallback: direct Apps Script request
    try {
      const res = await fetch(state.config.apiUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body)
      });
      return await parseGasHttpResponse(res);
    } catch (err) {
      if (err && /failed to fetch|networkerror|load failed/i.test(err.message || '')) {
        throw new Error('Could not connect to Google Sheets. Check internet connection and verify apiUrl deployment access is set to "Anyone".');
      }
      throw err;
    }
  }

  async function loadTab(tabIdx) {
    const tab = state.config.tabs[tabIdx];
    state.loadingSheet = tab.id;
    state.loadError = null;
    let didUpdate = false;
    beginLiveSync();
    renderAll();

    try {
      if (!navigator.onLine) {
        throw new Error('Offline');
      }
      const json = await postGas({ action: 'list', sheet: tab.id });
      const parsed = parseSheetPayload(tab, json);
      state.cache[tab.id] = parsed;
      didUpdate = true;
      await idbSaveSheet(tab.id, parsed);
      if (tab.id === 'Master Inventory') {
        populateEquipmentPresets();
      }
    } catch (err) {
      const offlineSnap = await idbReadSheet(tab.id);
      if (offlineSnap && Array.isArray(offlineSnap.headers)) {
        state.cache[tab.id] = { ...offlineSnap, _fromOffline: true };
        state.loadError = null;
        if (tab.id === 'Master Inventory') {
          populateEquipmentPresets();
        }
      } else {
        state.loadError = err instanceof Error ? 'Could not load ' + tab.id + ': ' + err.message : 'Could not load ' + tab.id;
      }
    } finally {
      if (state.loadingSheet === tab.id) {
        state.loadingSheet = null;
      }
      endLiveSync(didUpdate);
      await refreshOfflineStatusUi();
      renderAll();
    }
  }

  async function ensureSheetsLoaded(sheetNames, forceReload) {
    const target = forceReload ? sheetNames : sheetNames.filter((name) => !state.cache[name]);
    if (target.length === 0) return;
    let didUpdate = false;
    beginLiveSync();
    try {
      await Promise.all(
        target.map(async (name) => {
          const meta = getSheetMeta(name);
          if (!meta) return;
          try {
            if (!navigator.onLine) throw new Error('Offline');
            const json = await postGas({ action: 'list', sheet: meta.id });
            const parsed = parseSheetPayload(meta, json);
            state.cache[meta.id] = parsed;
            didUpdate = true;
            await idbSaveSheet(meta.id, parsed);
            if (meta.id === 'Master Inventory') populateEquipmentPresets();
          } catch (err) {
            const offlineSnap = await idbReadSheet(meta.id);
            if (offlineSnap && Array.isArray(offlineSnap.headers)) {
              state.cache[meta.id] = { ...offlineSnap, _fromOffline: true };
            } else if (state.activeView === 'grn') {
              state.grn.error = 'Could not load ' + name + ': ' + (err.message || err);
            }
          }
        })
      );
    } finally {
      endLiveSync(didUpdate);
    }
    await refreshOfflineStatusUi();
  }

  function getFilteredAndSortedRows() {
    const data = activeData();
    const tab = activeTab();
    if (!data) return [];

    const q = state.searchQuery.trim().toLowerCase();
    const primaryIdx = tab.filterColumn ? data.headers.indexOf(tab.filterColumn) : -1;
    const secondaryIdx = tab.secondaryFilterColumn ? data.headers.indexOf(tab.secondaryFilterColumn) : -1;
    const grnColIdx = data.headers.indexOf('GRN No.');
    const billColIdx = data.headers.indexOf('Bill File (PDF / Image)');

    let rows = data.rows.filter((row) => {
      if (state.primaryFilter === '__MISSING_GRN__') {
        const g = grnColIdx >= 0 ? (row.cells[grnColIdx] || '').trim() : '';
        if (g && g !== '-') return false;
      } else if (state.primaryFilter === '__MISSING_BILL__') {
        const b = billColIdx >= 0 ? (row.cells[billColIdx] || '').trim() : '';
        const localB = state.localBills[row.rowNumber];
        if ((b && b !== '-') || localB) return false;
      } else if (state.primaryFilter && primaryIdx >= 0) {
        if ((row.cells[primaryIdx] || '').trim().toLowerCase() !== state.primaryFilter.toLowerCase()) {
          return false;
        }
      }
      if (state.secondaryFilter && secondaryIdx >= 0) {
        if ((row.cells[secondaryIdx] || '').trim() !== state.secondaryFilter) {
          return false;
        }
      }
      if (q) {
        if (!row.cells.join('\u0001').toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });

    if (state.sortCol !== null && state.sortCol < data.headers.length) {
      const col = state.sortCol;
      const header = data.headers[col];
      const numeric = isNumericCol(header);
      const dir = state.sortDir === 'asc' ? 1 : -1;

      rows = [...rows].sort((a, b) => {
        const av = (a.cells[col] || '').trim();
        const bv = (b.cells[col] || '').trim();
        if (!av && !bv) return 0;
        if (!av) return 1;
        if (!bv) return -1;
        if (numeric) {
          return (parseNumeric(av) - parseNumeric(bv)) * dir;
        }
        return av.localeCompare(bv, undefined, { numeric: true, sensitivity: 'base' }) * dir;
      });
    }

    return rows;
  }

  function computeKpis(tab, data, filteredRows) {
    if (!data) {
      return [
        { label: 'Total Records', value: '—', subtext: 'Syncing sheet' },
        { label: 'Visible', value: '—', subtext: 'Filtered view' },
        { label: 'Fields', value: '—', subtext: 'Columns' },
        { label: 'Status', value: '—', subtext: 'Loading' }
      ];
    }

    const col = (name) => data.headers.indexOf(name);
    const rows = data.rows;

    if (tab.id === 'Inward Register') {
      const grnIdx = col('GRN No.');
      const purposeIdx = col('Bill purpose');
      const vendorIdx = col('Vendor Name');
      const grnCount = filteredRows.filter((r) => grnIdx >= 0 && r.cells[grnIdx]?.trim() && r.cells[grnIdx].trim() !== '-').length;
      const stockCount = rows.filter((r) => purposeIdx >= 0 && r.cells[purposeIdx] === 'Stock').length;
      const uniqueVendors = new Set(filteredRows.map((r) => (vendorIdx >= 0 ? r.cells[vendorIdx]?.trim() : '')).filter(Boolean)).size;

      return [
        { label: 'Inward Entries', value: String(rows.length), subtext: filteredRows.length + ' shown' },
        { label: 'Stock Purchases', value: String(stockCount), subtext: 'Bill purpose: Stock' },
        { label: 'GRN Recorded', value: String(grnCount), subtext: 'With GRN reference', tone: grnCount > 0 ? 'positive' : '' },
        { label: 'Active Vendors', value: String(uniqueVendors), subtext: 'In current view' }
      ];
    }

    if (tab.id === 'Master Inventory') {
      const statusIdx = col('Stock Status');
      const locIdx = col('Stock Location');
      const inCount = rows.filter((r) => statusIdx >= 0 && r.cells[statusIdx].toUpperCase() === 'IN').length;
      const outCount = rows.filter((r) => statusIdx >= 0 && r.cells[statusIdx].toUpperCase() === 'OUT').length;
      const locs = new Set(rows.map((r) => (locIdx >= 0 ? r.cells[locIdx]?.trim() : '')).filter((v) => v && v !== '-')).size;

      return [
        { label: 'Serialized Assets', value: String(rows.length), subtext: filteredRows.length + ' shown' },
        { label: 'In Stock (IN)', value: String(inCount), subtext: 'Available on floor', tone: 'positive' },
        { label: 'Issued (OUT)', value: String(outCount), subtext: 'Dispatched / allocated', tone: outCount > 0 ? 'warning' : '' },
        { label: 'Storage Locations', value: String(locs), subtext: 'Distinct racks & rooms' }
      ];
    }

    if (tab.id === 'Outward Issue Log') {
      const qtyIdx = col('Qty Issued');
      const qaIdx = col('QA Released Verified');
      const totalQty = filteredRows.reduce((sum, r) => sum + parseNumeric(qtyIdx >= 0 ? r.cells[qtyIdx] : ''), 0);
      const verifiedCount = rows.filter((r) => qaIdx >= 0 && r.cells[qaIdx].toLowerCase() === 'yes').length;

      return [
        { label: 'Total Issues', value: String(rows.length), subtext: filteredRows.length + ' shown' },
        { label: 'Total Qty Issued', value: String(totalQty), subtext: 'Units in current view' },
        { label: 'QA Verified', value: String(verifiedCount), subtext: 'ISO 13485 sign-off', tone: verifiedCount > 0 ? 'positive' : '' },
        { label: 'Tracked Fields', value: String(data.headers.length), subtext: 'Traceability columns' }
      ];
    }

    if (tab.id === 'Approved Vendor List (AVL)') {
      const statusIdx = col('AVL Status');
      const locIdx = col('Location');
      const approved = rows.filter((r) => statusIdx >= 0 && r.cells[statusIdx] === 'Approved').length;
      const pending = rows.filter((r) => statusIdx >= 0 && r.cells[statusIdx] === 'Pending Review').length;
      const regions = new Set(rows.map((r) => (locIdx >= 0 ? r.cells[locIdx]?.trim() : '')).filter((v) => v && v !== '-')).size;

      return [
        { label: 'Registered Vendors', value: String(rows.length), subtext: filteredRows.length + ' shown' },
        { label: 'AVL Approved', value: String(approved), subtext: 'Audit qualified', tone: approved > 0 ? 'positive' : '' },
        { label: 'Pending Review', value: String(pending), subtext: 'Awaiting evaluation', tone: pending > 0 ? 'warning' : '' },
        { label: 'Supplier Locations', value: String(regions), subtext: 'Cities & GST states' }
      ];
    }

    // Stock Summary & ROP
    const statusIdx = col('Reorder Status');
    const okCount = rows.filter((r) => statusIdx >= 0 && r.cells[statusIdx].toUpperCase() === 'OK').length;
    const lowCount = rows.filter((r) => statusIdx >= 0 && /low stock/i.test(r.cells[statusIdx])).length;
    const outCount = rows.filter((r) => statusIdx >= 0 && /out of stock/i.test(r.cells[statusIdx])).length;

    return [
      { label: 'Tracked SKUs', value: String(rows.length), subtext: filteredRows.length + ' shown' },
      { label: 'Nominal (OK)', value: String(okCount), subtext: 'Above reorder point', tone: 'positive' },
      { label: 'Low Stock Reorder', value: String(lowCount), subtext: 'At or below ROP', tone: lowCount > 0 ? 'warning' : '' },
      { label: 'Out of Stock', value: String(outCount), subtext: 'Immediate procurement', tone: outCount > 0 ? 'danger' : '' }
    ];
  }

  function semanticToneClass(header, value) {
    const v = String(value || '').trim().toUpperCase();
    if (!v || v === '-') return 'color:var(--text-muted)';

    if (header === 'Reorder Status') {
      if (v === 'OK') return 'color:var(--ok);font-weight:600';
      if (v.includes('OUT OF STOCK')) return 'color:var(--danger);font-weight:600';
      if (v.includes('LOW STOCK')) return 'color:var(--warn);font-weight:600';
    }
    if (header === 'Stock Status') {
      if (v === 'IN') return 'color:var(--ok);font-weight:600';
      if (v === 'OUT') return 'color:var(--warn);font-weight:600';
    }
    if (header === 'AVL Status' || header === 'IQC Status' || header === 'QA Release Status') {
      if (v === 'APPROVED' || v === 'RELEASED') return 'color:var(--ok);font-weight:600';
      if (v.includes('PENDING') || v === 'CONDITIONAL' || v === 'QUARANTINE') return 'color:var(--warn);font-weight:600';
      if (v.includes('REJECTED') || v === 'SUSPENDED') return 'color:var(--danger);font-weight:600';
    }
    if (header === 'Variance vs ROP') {
      const n = parseFloat(value);
      if (Number.isFinite(n)) {
        if (n < 0) return 'color:var(--danger);font-weight:600';
        if (n === 0) return 'color:var(--warn);font-weight:600';
        return 'color:var(--ok);font-weight:600';
      }
    }
    if (header === 'QA Released Verified' || header === 'AVL Verified' || header === 'COA / MTC Verified') {
      if (v === 'YES') return 'color:var(--ok);font-weight:600';
      if (v === 'NO') return 'color:var(--danger);font-weight:600';
    }
    return '';
  }

  function renderNav() {
    const sidebar = $('sidebarNav');
    const mobile = $('mobileNav');
    sidebar.textContent = '';
    mobile.textContent = '';

    const regLabel = document.createElement('p');
    regLabel.className = 'nav-section-label';
    regLabel.textContent = 'ISO 13485 Registers';
    sidebar.appendChild(regLabel);

    state.config.tabs.forEach((tab, idx) => {
      const isActive = state.activeView === 'register' && state.activeTabIndex === idx;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-btn' + (isActive ? ' active' : '');
      btn.onclick = () => selectTab(idx);

      const left = document.createElement('span');
      left.className = 'nav-btn-left';
      left.innerHTML = ICONS[tab.icon] || ICONS.inward;

      const text = document.createElement('span');
      text.className = 'nav-btn-text';
      text.textContent = tab.id;
      left.appendChild(text);
      btn.appendChild(left);

      const cached = state.cache[tab.id];
      if (cached) {
        const count = document.createElement('span');
        count.className = 'nav-count';
        count.textContent = String(cached.rows.length);
        btn.appendChild(count);
      }
      sidebar.appendChild(btn);

      // Mobile nav item
      const mBtn = document.createElement('button');
      mBtn.type = 'button';
      mBtn.className = 'mobile-nav-btn' + (isActive ? ' active' : '');
      mBtn.innerHTML = ICONS[tab.icon] || ICONS.inward;
      const mLabel = document.createElement('span');
      mLabel.textContent = tab.short;
      mBtn.appendChild(mLabel);
      mBtn.onclick = () => selectTab(idx);
      mobile.appendChild(mBtn);
    });

    // Traceability & Automation section in sidebar
    const traceWrap = document.createElement('div');
    traceWrap.className = 'nav-divider';
    const traceLabel = document.createElement('p');
    traceLabel.className = 'nav-section-label';
    traceLabel.textContent = 'GRN, Alerts & Traceability';
    traceWrap.appendChild(traceLabel);

    const grnBtn = document.createElement('button');
    grnBtn.type = 'button';
    grnBtn.className = 'nav-btn' + (state.activeView === 'grn' ? ' active' : '');
    grnBtn.onclick = () => selectGrnView('batch');
    const grnLeft = document.createElement('span');
    grnLeft.className = 'nav-btn-left';
    grnLeft.innerHTML = ICONS.barcode;
    const grnText = document.createElement('span');
    grnText.className = 'nav-btn-text';
    grnText.textContent = 'GRN & Barcode Studio';
    grnLeft.appendChild(grnText);
    grnBtn.appendChild(grnLeft);
    traceWrap.appendChild(grnBtn);

    const alertList = computeIsoAlerts();
    const alertsBtn = document.createElement('button');
    alertsBtn.type = 'button';
    alertsBtn.className = 'nav-btn' + (state.activeView === 'alerts' ? ' active' : '');
    alertsBtn.onclick = () => selectAlertsView();
    const alertsLeft = document.createElement('span');
    alertsLeft.className = 'nav-btn-left';
    alertsLeft.innerHTML = ICONS.alerts;
    const alertsText = document.createElement('span');
    alertsText.className = 'nav-btn-text';
    alertsText.textContent = 'ISO 13485 Alerts';
    alertsLeft.appendChild(alertsText);
    alertsBtn.appendChild(alertsLeft);
    if (alertList.length > 0) {
      const aBadge = document.createElement('span');
      aBadge.className = 'nav-count';
      aBadge.textContent = String(alertList.length);
      alertsBtn.appendChild(aBadge);
    }
    traceWrap.appendChild(alertsBtn);
    sidebar.appendChild(traceWrap);

    // Document section in sidebar
    const docWrap = document.createElement('div');
    docWrap.className = 'nav-divider';
    const docLabel = document.createElement('p');
    docLabel.className = 'nav-section-label';
    docLabel.textContent = 'Documents & Forms';
    docWrap.appendChild(docLabel);

    const studioLink = document.createElement('a');
    studioLink.href = '/documents.html';
    studioLink.className = 'nav-btn';
    studioLink.style.textDecoration = 'none';
    const studioLeft = document.createElement('span');
    studioLeft.className = 'nav-btn-left';
    studioLeft.innerHTML = ICONS.doc;
    const studioText = document.createElement('span');
    studioText.className = 'nav-btn-text';
    studioText.textContent = 'Documents & Products';
    studioLeft.appendChild(studioText);
    studioLink.appendChild(studioLeft);
    docWrap.appendChild(studioLink);

    const docBtn = document.createElement('button');
    docBtn.type = 'button';
    docBtn.className = 'nav-btn' + (state.activeView === 'document' ? ' active' : '');
    docBtn.onclick = () => selectDocumentView();
    const docLeft = document.createElement('span');
    docLeft.className = 'nav-btn-left';
    docLeft.innerHTML = ICONS.doc;
    const docText = document.createElement('span');
    docText.className = 'nav-btn-text';
    docText.textContent = 'Service & Install Doc';
    docLeft.appendChild(docText);
    docBtn.appendChild(docLeft);
    docWrap.appendChild(docBtn);
    sidebar.appendChild(docWrap);

    // GRN & Barcode mobile nav item
    const mGrnBtn = document.createElement('button');
    mGrnBtn.type = 'button';
    mGrnBtn.className = 'mobile-nav-btn' + (state.activeView === 'grn' ? ' active' : '');
    mGrnBtn.innerHTML = ICONS.barcode;
    const mGrnLabel = document.createElement('span');
    mGrnLabel.textContent = 'GRN';
    mGrnBtn.appendChild(mGrnLabel);
    mGrnBtn.onclick = () => selectGrnView('batch');
    mobile.appendChild(mGrnBtn);

    // ISO Alerts mobile nav item
    const mAlertBtn = document.createElement('button');
    mAlertBtn.type = 'button';
    mAlertBtn.className = 'mobile-nav-btn' + (state.activeView === 'alerts' ? ' active' : '');
    mAlertBtn.innerHTML = ICONS.alerts;
    const mAlertLabel = document.createElement('span');
    mAlertLabel.textContent = alertList.length > 0 ? 'Alerts (' + alertList.length + ')' : 'Alerts';
    mAlertBtn.appendChild(mAlertLabel);
    mAlertBtn.onclick = () => selectAlertsView();
    mobile.appendChild(mAlertBtn);

    // Document mobile nav item
    const mDocBtn = document.createElement('button');
    mDocBtn.type = 'button';
    mDocBtn.className = 'mobile-nav-btn' + (state.activeView === 'document' ? ' active' : '');
    mDocBtn.innerHTML = ICONS.doc;
    const mDocLabel = document.createElement('span');
    mDocLabel.textContent = 'Doc';
    mDocBtn.appendChild(mDocLabel);
    mDocBtn.onclick = () => selectDocumentView();
    mobile.appendChild(mDocBtn);
  }

  function renderHeader() {
    const tab = activeTab();
    const data = activeData();
    if (state.activeView === 'document') {
      $('crumbParent').textContent = 'Documents';
      $('topbarTitle').textContent = 'Service & Installation Register';
      $('scanBtnDesktop').classList.add('hidden');
      $('newRecordBtn').classList.add('hidden');
    } else if (state.activeView === 'grn') {
      $('crumbParent').textContent = 'Traceability';
      $('topbarTitle').textContent = 'GRN & Barcode Studio';
      $('scanBtnDesktop').classList.remove('hidden');
      $('newRecordBtn').classList.add('hidden');
    } else if (state.activeView === 'alerts') {
      $('crumbParent').textContent = 'ISO 13485';
      $('topbarTitle').textContent = 'ISO Compliance & Alerts';
      $('scanBtnDesktop').classList.remove('hidden');
      $('newRecordBtn').classList.add('hidden');
    } else {
      $('crumbParent').textContent = 'Registers';
      $('topbarTitle').textContent = tab.id;
      $('scanBtnDesktop').classList.remove('hidden');
      $('newRecordBtn').classList.toggle('hidden', tab.readOnly);
      $('newRecordBtn').disabled = !data;
    }
  }

  function renderKpis(filteredRows) {
    const strip = $('kpiStrip');
    strip.textContent = '';
    const metrics = computeKpis(activeTab(), activeData(), filteredRows);

    metrics.forEach((m) => {
      const cell = document.createElement('div');
      cell.className = 'kpi-cell';

      const lbl = document.createElement('p');
      lbl.className = 'kpi-label';
      lbl.textContent = m.label;

      const val = document.createElement('p');
      val.className = 'kpi-value mono' + (m.tone ? ' tone-' + m.tone : '');
      val.textContent = m.value;

      const sub = document.createElement('p');
      sub.className = 'kpi-sub';
      sub.textContent = m.subtext;

      cell.appendChild(lbl);
      cell.appendChild(val);
      cell.appendChild(sub);
      strip.appendChild(cell);
    });
  }

  function renderToolbar(filteredRows) {
    const tab = activeTab();
    const data = activeData();

    $('searchInput').placeholder = 'Search ' + tab.short + ' by code, item, vendor, invoice, or location...';
    $('searchClearBtn').classList.toggle('hidden', !state.searchQuery);

    // Secondary category select
    const secSelect = $('secondaryFilterSelect');
    if (data && tab.secondaryFilterColumn) {
      const colIdx = data.headers.indexOf(tab.secondaryFilterColumn);
      if (colIdx >= 0) {
        const cats = Array.from(new Set(data.rows.map((r) => (r.cells[colIdx] || '').trim()).filter((v) => v && v !== '-'))).sort();
        secSelect.textContent = '';
        const allOpt = document.createElement('option');
        allOpt.value = '';
        allOpt.textContent = 'All Categories';
        secSelect.appendChild(allOpt);
        cats.forEach((c) => {
          const opt = document.createElement('option');
          opt.value = c;
          opt.textContent = c;
          secSelect.appendChild(opt);
        });
        secSelect.value = state.secondaryFilter;
        secSelect.classList.remove('hidden');
      } else {
        secSelect.classList.add('hidden');
      }
    } else {
      secSelect.classList.add('hidden');
    }

    $('colKeyBtn').classList.toggle('active', state.columnMode === 'key');
    $('colAllBtn').classList.toggle('active', state.columnMode === 'all');
    $('colAllBtn').textContent = 'All (' + (data ? data.headers.length : '—') + ')';
    $('newBillBtn').classList.toggle('hidden', tab.id !== 'Inward Register');
    $('inwardGrnQuickBtn').classList.toggle('hidden', tab.id !== 'Inward Register');
    $('exportCsvBtn').disabled = !data || filteredRows.length === 0;
    const isTabSyncing = state.loadingSheet === tab.id;
    $('refreshBtn').disabled = isTabSyncing;
    $('refreshBtn').classList.toggle('is-syncing', isTabSyncing);

    // Filter strip
    const strip = $('filterStrip');
    strip.textContent = '';
    if (tab.filterOptions && tab.filterOptions.length > 0) {
      strip.classList.remove('hidden');
      const seg = document.createElement('div');
      seg.className = 'segmented';

      tab.filterOptions.forEach((opt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'seg-btn' + (state.primaryFilter === opt.value ? ' active' : '');
        b.textContent = opt.label;
        b.onclick = () => {
          state.primaryFilter = opt.value;
          state.page = 1;
          renderAll();
        };
        seg.appendChild(b);
      });
      strip.appendChild(seg);

      if (state.searchQuery.trim() || state.primaryFilter || state.secondaryFilter) {
        const clr = document.createElement('button');
        clr.type = 'button';
        clr.className = 'clear-link';
        clr.textContent = 'Clear filters';
        clr.onclick = clearFilters;
        strip.appendChild(clr);
      }
    } else {
      strip.classList.add('hidden');
    }
  }

  function renderGrid(filteredRows) {
    const container = $('gridContainer');
    container.textContent = '';
    const tab = activeTab();
    const data = activeData();
    const isLoading = state.loadingSheet === tab.id;

    if (isLoading && !data) {
      for (let i = 0; i < 8; i++) {
        const sk = document.createElement('div');
        sk.className = 'skeleton-row';
        sk.innerHTML = '<div class="skeleton-bar" style="width:90px;"></div><div class="skeleton-bar" style="width:200px;"></div><div class="skeleton-bar" style="width:120px;"></div>';
        container.appendChild(sk);
      }
      return;
    }

    const hasFilters = Boolean(state.searchQuery.trim() || state.primaryFilter || state.secondaryFilter);
    if (!isLoading && filteredRows.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';

      const ico = document.createElement('div');
      ico.className = 'empty-icon';
      ico.innerHTML = ICONS.doc;

      const h3 = document.createElement('h3');
      h3.textContent = hasFilters ? 'No matching records found' : 'No entries in ' + tab.id + ' yet';

      const p = document.createElement('p');
      p.textContent = hasFilters
        ? 'Try adjusting your search keywords, barcode scan, or active status filters.'
        : tab.readOnly
        ? 'Summary entries appear automatically once inventory items are tracked.'
        : 'Create the first record in ' + tab.id + ' to sync directly with your ISO 13485 Google Sheet.';

      empty.appendChild(ico);
      empty.appendChild(h3);
      empty.appendChild(p);

      if (hasFilters) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn';
        btn.textContent = 'Reset Filters';
        btn.onclick = clearFilters;
        empty.appendChild(btn);
      } else if (!tab.readOnly && data) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-primary';
        btn.textContent = '+ Log First Entry';
        btn.onclick = () => openDrawer('create', null);
        empty.appendChild(btn);
      }
      container.appendChild(empty);
      return;
    }

    const headers = data ? data.headers : [];
    let visibleCols = [];
    if (state.columnMode === 'all') {
      visibleCols = headers.map((_, idx) => idx);
    } else {
      visibleCols = tab.keyColumns.map((name) => headers.indexOf(name)).filter((idx) => idx >= 0);
      if (visibleCols.length === 0) visibleCols = headers.slice(0, 8).map((_, idx) => idx);
    }

    const pageSize = state.config.pageSize || 50;
    const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
    if (state.page > totalPages) state.page = totalPages;
    const startIdx = (state.page - 1) * pageSize;
    const pageRows = filteredRows.slice(startIdx, startIdx + pageSize);

    // Desktop Table
    const tableScroll = document.createElement('div');
    tableScroll.className = 'table-scroll';
    const table = document.createElement('table');
    table.className = 'data-table';

    const thead = document.createElement('thead');
    const headTr = document.createElement('tr');
    visibleCols.forEach((colIdx) => {
      const h = headers[colIdx];
      const num = isNumericCol(h);
      const th = document.createElement('th');
      if (num) th.className = 'col-num';

      const sortBtn = document.createElement('button');
      sortBtn.type = 'button';
      sortBtn.className = 'th-sort-btn' + (num ? ' num' : '');
      const span = document.createElement('span');
      span.textContent = h;
      sortBtn.appendChild(span);

      if (state.sortCol === colIdx) {
        sortBtn.insertAdjacentHTML('beforeend', state.sortDir === 'asc' ? ICONS.sortAsc : ICONS.sortDesc);
      } else {
        sortBtn.insertAdjacentHTML('beforeend', ICONS.sort);
      }
      sortBtn.onclick = () => {
        if (state.sortCol === colIdx) {
          state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          state.sortCol = colIdx;
          state.sortDir = 'asc';
        }
        renderAll();
      };
      th.appendChild(sortBtn);
      headTr.appendChild(th);
    });

    const actTh = document.createElement('th');
    actTh.className = 'sticky-action-th';
    actTh.textContent = 'Action';
    headTr.appendChild(actTh);
    thead.appendChild(headTr);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    pageRows.forEach((row) => {
      const tr = document.createElement('tr');
      tr.onclick = () => openDrawer('view', row);

      visibleCols.forEach((colIdx) => {
        const h = headers[colIdx];
        const val = row.cells[colIdx] || '';
        const td = document.createElement('td');
        td.title = val;
        if (isNumericCol(h)) td.classList.add('col-num');
        if (isMonoCol(h)) td.classList.add('mono');
        const styleTone = semanticToneClass(h, val);
        if (styleTone) td.setAttribute('style', styleTone);

        const localBill = tab.id === 'Inward Register' ? state.localBills[row.rowNumber] : null;
        if (h === 'Bill File (PDF / Image)' && ((val.trim() && /^(https?:|data:)/i.test(val.trim())) || localBill)) {
          const billBtn = document.createElement('button');
          billBtn.type = 'button';
          billBtn.className = 'row-action-btn';
          billBtn.style.color = 'var(--accent)';
          billBtn.textContent = 'View Bill';
          billBtn.onclick = (e) => {
            e.stopPropagation();
            const src = localBill ? localBill.dataUrl : val.trim();
            openBillViewer(src, row, headers);
          };
          td.appendChild(billBtn);
        } else {
          td.textContent = val.trim() || '—';
        }
        tr.appendChild(td);
      });

      const actTd = document.createElement('td');
      actTd.className = 'sticky-action-td';
      actTd.onclick = (e) => e.stopPropagation();

      const actBtn = document.createElement('button');
      actBtn.type = 'button';
      actBtn.className = 'row-action-btn';
      if (!tab.readOnly) {
        actBtn.innerHTML = ICONS.edit + '<span>Edit</span>';
        actBtn.onclick = () => openDrawer('edit', row);
      } else {
        actBtn.innerHTML = '<span>View</span>' + ICONS.chevronRight;
        actBtn.onclick = () => openDrawer('view', row);
      }
      actTd.appendChild(actBtn);
      tr.appendChild(actTd);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    tableScroll.appendChild(table);
    container.appendChild(tableScroll);

    // Mobile Cards List
    const mList = document.createElement('div');
    mList.className = 'mobile-list';
    pageRows.forEach((row) => {
      const item = document.createElement('div');
      item.className = 'mobile-row-item';
      item.onclick = () => openDrawer('view', row);

      const top = document.createElement('div');
      top.className = 'mobile-row-top';

      const info = document.createElement('div');
      info.style.minWidth = '0';
      const code = document.createElement('div');
      code.className = 'mobile-row-code mono';
      code.textContent = (row.cells[visibleCols[0]] || 'Row ' + row.rowNumber) + ' · Row ' + row.rowNumber;
      const title = document.createElement('div');
      title.className = 'mobile-row-title';
      title.textContent = row.cells[visibleCols[1]] || row.cells[visibleCols[2]] || row.cells[visibleCols[0]] || 'Record';
      info.appendChild(code);
      info.appendChild(title);
      top.appendChild(info);

      const actionsWrap = document.createElement('div');
      actionsWrap.style.display = 'flex';
      actionsWrap.style.gap = '6px';
      actionsWrap.style.flexShrink = '0';

      const billColIdxM = tab.id === 'Inward Register' ? headers.indexOf('Bill File (PDF / Image)') : -1;
      const billCellVal = billColIdxM >= 0 ? (row.cells[billColIdxM] || '').trim() : '';
      const localBillM = tab.id === 'Inward Register' ? state.localBills[row.rowNumber] : null;
      const activeBillM = localBillM ? localBillM.dataUrl : (/^(https?:|data:)/i.test(billCellVal) ? billCellVal : '');
      if (activeBillM) {
        const vb = document.createElement('button');
        vb.type = 'button';
        vb.className = 'btn';
        vb.style.minHeight = '36px';
        vb.style.color = 'var(--accent)';
        vb.textContent = 'View Bill';
        vb.onclick = (e) => {
          e.stopPropagation();
          openBillViewer(activeBillM, row, headers);
        };
        actionsWrap.appendChild(vb);
      }

      if (!tab.readOnly) {
        const eb = document.createElement('button');
        eb.type = 'button';
        eb.className = 'btn';
        eb.style.minHeight = '36px';
        eb.innerHTML = ICONS.edit + '<span>Edit</span>';
        eb.onclick = (e) => {
          e.stopPropagation();
          openDrawer('edit', row);
        };
        actionsWrap.appendChild(eb);
      }
      if (actionsWrap.childNodes.length > 0) top.appendChild(actionsWrap);
      item.appendChild(top);

      const dl = document.createElement('dl');
      dl.className = 'mobile-row-meta';
      visibleCols.slice(2, 6).forEach((idx) => {
        if (headers[idx] === 'Bill File (PDF / Image)') return;
        const val = (row.cells[idx] || '').trim();
        if (!val) return;
        const wrap = document.createElement('div');
        const dt = document.createElement('dt');
        dt.textContent = headers[idx];
        const dd = document.createElement('dd');
        if (isMonoCol(headers[idx])) dd.classList.add('mono');
        const st = semanticToneClass(headers[idx], val);
        if (st) dd.setAttribute('style', st);
        dd.textContent = val;
        wrap.appendChild(dt);
        wrap.appendChild(dd);
        dl.appendChild(wrap);
      });
      item.appendChild(dl);
      mList.appendChild(item);
    });
    container.appendChild(mList);

    // Pagination Footer
    const footer = document.createElement('div');
    footer.className = 'grid-footer';
    const startNum = startIdx + 1;
    const endNum = Math.min(filteredRows.length, state.page * pageSize);
    const countSpan = document.createElement('span');
    countSpan.className = 'mono';
    countSpan.textContent = 'Showing ' + startNum + '–' + endNum + ' of ' + filteredRows.length + ' record' + (filteredRows.length === 1 ? '' : 's');
    footer.appendChild(countSpan);

    if (totalPages > 1) {
      const pager = document.createElement('div');
      pager.className = 'pager';

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'btn';
      prevBtn.textContent = 'Previous';
      prevBtn.disabled = state.page <= 1;
      prevBtn.onclick = () => { state.page--; renderAll(); };

      const pageSpan = document.createElement('span');
      pageSpan.className = 'mono';
      pageSpan.style.padding = '0 6px';
      pageSpan.textContent = state.page + ' / ' + totalPages;

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn';
      nextBtn.textContent = 'Next';
      nextBtn.disabled = state.page >= totalPages;
      nextBtn.onclick = () => { state.page++; renderAll(); };

      pager.appendChild(prevBtn);
      pager.appendChild(pageSpan);
      pager.appendChild(nextBtn);
      footer.appendChild(pager);
    }

    container.appendChild(footer);
  }

  function renderAll() {
    if (!state.config) return;
    renderNav();
    renderHeader();

    const isDoc = state.activeView === 'document';
    const isGrn = state.activeView === 'grn';
    const isAlerts = state.activeView === 'alerts';
    $('registerView').classList.toggle('hidden', isDoc || isGrn || isAlerts);
    $('alertsView').classList.toggle('hidden', !isAlerts);
    $('documentView').classList.toggle('hidden', !isDoc);
    $('grnView').classList.toggle('hidden', !isGrn);

    updateSyncIndicatorUi();

    if (isDoc) {
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
      return;
    }
    if (isGrn) {
      renderGrnStudio();
      return;
    }
    if (isAlerts) {
      renderAlertsView();
      return;
    }

    const tab = activeTab();
    const data = activeData();
    $('sheetDesc').textContent = tab.description;

    if (data) {
      const nextTimeText = 'Updated ' + new Date(data.loadedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const timeEl = $('syncTime');
      $('syncSep').classList.remove('hidden');
      timeEl.classList.remove('hidden');
      if (state.lastSyncTimeText !== nextTimeText) {
        state.lastSyncTimeText = nextTimeText;
        timeEl.textContent = nextTimeText;
        timeEl.classList.remove('sync-time-swap');
        void timeEl.offsetWidth;
        timeEl.classList.add('sync-time-swap');
      }
    } else {
      $('syncSep').classList.add('hidden');
      $('syncTime').classList.add('hidden');
      state.lastSyncTimeText = '';
    }

    if (state.loadError) {
      $('errorBanner').classList.remove('hidden');
      $('errorBannerText').textContent = state.loadError;
    } else {
      $('errorBanner').classList.add('hidden');
    }

    const filteredRows = getFilteredAndSortedRows();
    renderKpis(filteredRows);
    renderToolbar(filteredRows);
    renderGrid(filteredRows);
  }

  function selectTab(idx) {
    state.activeView = 'register';
    state.activeTabIndex = idx;
    state.searchQuery = '';
    $('searchInput').value = '';
    state.primaryFilter = '';
    state.secondaryFilter = '';
    state.sortCol = null;
    state.sortDir = 'asc';
    state.page = 1;
    state.loadError = null;
    renderAll();
    if (!state.cache[activeTab().id]) {
      loadTab(idx);
    }
  }

  function selectDocumentView() {
    state.activeView = 'document';
    renderAll();
  }

  async function selectAlertsView() {
    state.activeView = 'alerts';
    renderAll();
    await ensureSheetsLoaded([
      'Inward Register',
      'Master Inventory',
      'Outward Issue Log',
      'Approved Vendor List (AVL)',
      'Stock Summary & ROP',
      'Document Log'
    ]);
    renderAll();
  }

  async function selectGrnView(subTab) {
    state.activeView = 'grn';
    if (subTab) {
      state.grn.subTab = (subTab === 'script' && !state.scriptUnlocked) ? 'batch' : subTab;
    } else if (state.grn.subTab === 'script' && !state.scriptUnlocked) {
      state.grn.subTab = 'batch';
    }
    renderAll();
    if (state.grn.subTab === 'script' && state.scriptUnlocked) {
      loadAutomationScript();
    }
    await ensureSheetsLoaded([
      'Inward Register',
      'Master Inventory',
      'Outward Issue Log',
      'Approved Vendor List (AVL)'
    ]);
    renderGrnStudio();
  }

  function clearFilters() {
    state.searchQuery = '';
    $('searchInput').value = '';
    state.primaryFilter = '';
    state.secondaryFilter = '';
    state.page = 1;
    renderAll();
  }

  // Record Inspector & Editor Drawer
  function openDrawer(mode, row) {
    state.drawer = { open: true, mode, row, saving: false, error: null };
    renderDrawer();
    $('drawerBackdrop').classList.remove('hidden');
  }

  function closeDrawer() {
    if (state.drawer.saving) return;
    state.drawer.open = false;
    $('drawerBackdrop').classList.add('hidden');
  }

  function renderDrawer() {
    const { mode, row, saving, error } = state.drawer;
    const tab = activeTab();
    const data = activeData();
    if (!data) return;

    const isEditing = mode === 'edit' || mode === 'create';
    $('drawerTitle').textContent =
      mode === 'create'
        ? 'New ' + tab.short + ' Record'
        : mode === 'edit'
        ? 'Edit Row ' + (row ? row.rowNumber : '')
        : 'Record Details · Row ' + (row ? row.rowNumber : '');

    $('drawerSubtitle').textContent =
      row && mode !== 'create'
        ? [row.cells[0], row.cells[2] || row.cells[1]].filter(Boolean).join(' · ')
        : tab.id;

    $('drawerSwitchEditBtn').classList.toggle('hidden', !(mode === 'view' && !tab.readOnly));
    $('drawerSaveBtn').classList.toggle('hidden', !isEditing);
    $('drawerSaveBtn').disabled = saving;
    $('drawerSaveBtn').textContent = saving ? 'Saving...' : 'Save to Sheet';
    $('drawerCancelBtn').textContent = isEditing ? 'Cancel' : 'Close';
    $('drawerCancelBtn').disabled = saving;
    $('drawerFooterNote').textContent = tab.readOnly
      ? 'Read-only automated summary sheet'
      : 'Syncs directly to ' + tab.id;

    const body = $('drawerBody');
    body.textContent = '';

    if (error) {
      const errBox = document.createElement('div');
      errBox.className = 'banner banner-error';
      errBox.style.marginBottom = '16px';
      errBox.textContent = error;
      body.appendChild(errBox);
    }

    const headerMap = new Map();
    data.headers.forEach((h, i) => headerMap.set(h, i));
    const assigned = new Set();
    const sections = [];

    tab.fieldGroups.forEach((group) => {
      const fields = [];
      group.columns.forEach((colName) => {
        const idx = headerMap.get(colName);
        if (idx !== undefined && !assigned.has(idx)) {
          assigned.add(idx);
          fields.push({ header: colName, index: idx });
        }
      });
      if (fields.length > 0) sections.push({ title: group.title, fields });
    });

    const leftover = [];
    data.headers.forEach((h, idx) => {
      if (!assigned.has(idx)) leftover.push({ header: h, index: idx });
    });
    if (leftover.length > 0) sections.push({ title: 'Additional Fields', fields: leftover });

    const currentValues =
      row && (mode === 'edit' || mode === 'view')
        ? data.headers.map((_, idx) => row.cells[idx] || '')
        : data.headers.map(() => '');

    sections.forEach((sec) => {
      const secEl = document.createElement('section');
      secEl.className = 'form-section';
      const title = document.createElement('h3');
      title.className = 'form-section-title';
      title.textContent = sec.title;
      secEl.appendChild(title);

      const grid = document.createElement('div');
      grid.className = 'field-grid';

      sec.fields.forEach(({ header, index }) => {
        const wrap = document.createElement('div');
        const wide =
          header === 'Item Description' ||
          header === 'Item Name' ||
          header === 'Remarks' ||
          header === 'Supplied Category / Scope' ||
          header === 'Line Key' ||
          header === 'Weak Key';
        if (wide) wrap.className = 'col-span-2';

        const val = currentValues[index] || '';
        if (isEditing) {
          const lbl = document.createElement('label');
          lbl.className = 'field-label';
          lbl.htmlFor = 'drawer-field-' + index;
          lbl.textContent = header;
          wrap.appendChild(lbl);

          const opts = state.config.dropdowns[header];
          if (opts) {
            const sel = document.createElement('select');
            sel.id = 'drawer-field-' + index;
            sel.className = 'field-select';
            sel.dataset.fieldIdx = String(index);

            const emptyOpt = document.createElement('option');
            emptyOpt.value = '';
            emptyOpt.textContent = 'Select option...';
            sel.appendChild(emptyOpt);

            opts.forEach((o) => {
              const op = document.createElement('option');
              op.value = o;
              op.textContent = o;
              sel.appendChild(op);
            });
            if (val && !opts.includes(val)) {
              const extra = document.createElement('option');
              extra.value = val;
              extra.textContent = val;
              sel.appendChild(extra);
            }
            sel.value = val;
            wrap.appendChild(sel);
          } else {
            const inp = document.createElement('input');
            inp.type = 'text';
            inp.id = 'drawer-field-' + index;
            inp.className = 'field-input' + (isMonoCol(header) ? ' mono' : '');
            inp.dataset.fieldIdx = String(index);
            inp.value = val;
            wrap.appendChild(inp);
          }
        } else {
          const dt = document.createElement('div');
          dt.className = 'inspect-dt';
          dt.textContent = header;
          const dd = document.createElement('div');
          dd.className = 'inspect-dd' + (isMonoCol(header) ? ' mono' : '');
          if (!val.trim()) dd.style.color = 'var(--text-muted)';
          dd.textContent = val.trim() || '—';
          wrap.appendChild(dt);
          wrap.appendChild(dd);
        }

        grid.appendChild(wrap);
      });

      secEl.appendChild(grid);
      body.appendChild(secEl);
    });

    // Bill PDF / Image upload & preview box for Inward Register
    if (tab.id === 'Inward Register') {
      const billColIdx = data.headers.indexOf('Bill File (PDF / Image)');
      const grnColIdx = data.headers.indexOf('GRN No.');
      const invColIdx = data.headers.indexOf('Invoice No');
      const existingBillUrl = billColIdx >= 0 ? (currentValues[billColIdx] || '').trim() : '';
      const localBill = row ? state.localBills[row.rowNumber] : null;
      const activeBillSrc = localBill ? localBill.dataUrl : existingBillUrl;
      const grnVal = grnColIdx >= 0 ? (currentValues[grnColIdx] || '').trim() : '';
      const invVal = invColIdx >= 0 ? (currentValues[invColIdx] || '').trim() : '';

      const billSec = document.createElement('section');
      billSec.className = 'form-section';
      const billHead = document.createElement('h3');
      billHead.className = 'form-section-title';
      billHead.textContent = 'Vendor Bill Attachment (PDF / Image) & GRN Slip';
      billSec.appendChild(billHead);

      const box = document.createElement('div');
      box.className = 'bill-attach-box';

      const info = document.createElement('div');
      info.style.fontSize = '12.5px';
      info.style.color = 'var(--text-secondary)';
      info.textContent = activeBillSrc && activeBillSrc !== '-'
        ? (localBill ? 'Attached file: ' + localBill.fileName : 'Linked Bill Document: ' + activeBillSrc)
        : 'Attach a vendor bill PDF or photo (saved to Google Drive via vercel.gs) or paste a file URL in "Bill File (PDF / Image)".';
      box.appendChild(info);

      const actRow = document.createElement('div');
      actRow.className = 'bill-attach-actions';

      if (activeBillSrc && activeBillSrc !== '-') {
        const viewBtn = document.createElement('button');
        viewBtn.type = 'button';
        viewBtn.className = 'btn btn-primary';
        viewBtn.textContent = 'View Bill PDF / Image';
        viewBtn.onclick = () => openBillViewer(activeBillSrc, row || { cells: currentValues }, data.headers);
        actRow.appendChild(viewBtn);
      }

      if (row && mode !== 'create') {
        const fileInp = document.createElement('input');
        fileInp.type = 'file';
        fileInp.accept = 'application/pdf,image/*';
        fileInp.className = 'bill-file-input';
        fileInp.onchange = () => {
          const f = fileInp.files && fileInp.files[0];
          if (f) handleBillFileUpload(f, row, invVal, grnVal);
        };
        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'btn';
        upBtn.textContent = 'Upload Bill PDF / Photo';
        upBtn.onclick = () => fileInp.click();
        actRow.appendChild(fileInp);
        actRow.appendChild(upBtn);

        if (grnVal && grnVal !== '-') {
          const grnPrintBtn = document.createElement('button');
          grnPrintBtn.type = 'button';
          grnPrintBtn.className = 'btn';
          grnPrintBtn.textContent = 'Print GRN Slip (' + grnVal + ')';
          grnPrintBtn.onclick = () => openGrnSlipPreview(grnVal);
          actRow.appendChild(grnPrintBtn);
        }
      }

      box.appendChild(actRow);
      billSec.appendChild(box);
      body.appendChild(billSec);
    }

    // Master Inventory live Code 128B Barcode Preview & Sticker Print
    if (tab.id === 'Master Inventory' && row && mode !== 'create') {
      const bcIdx = data.headers.indexOf('Bar Code');
      const icIdx = data.headers.indexOf('Item Code');
      const scIdx = data.headers.indexOf('Stock Code');
      const nameIdx = data.headers.indexOf('Item Name');
      const srIdx = data.headers.indexOf('Sr.No');
      const grnIdx = data.headers.indexOf('GRN Ref');
      const snIdx = data.headers.indexOf('Supplier Batch / Serial No.');
      const locIdx = data.headers.indexOf('Stock Location');

      const itemCode = icIdx >= 0 ? (row.cells[icIdx] || '').trim() : '';
      const sr = srIdx >= 0 ? (row.cells[srIdx] || '').trim() : String(row.rowNumber);
      const rawBc = bcIdx >= 0 ? (row.cells[bcIdx] || '').trim() : '';
      const codeVal = (rawBc && rawBc !== '-') ? rawBc : makeTraceabilityBarcode(itemCode, sr);

      const bcSec = document.createElement('section');
      bcSec.className = 'form-section';
      const bcHead = document.createElement('h3');
      bcHead.className = 'form-section-title';
      bcHead.textContent = 'Traceability Barcode Label';
      bcSec.appendChild(bcHead);

      const bcBox = document.createElement('div');
      bcBox.className = 'barcode-svg-box';
      bcBox.innerHTML = renderBarcodeSvg(codeVal) + '<div class="barcode-svg-text mono">' + escHtml(codeVal) + (rawBc && rawBc !== '-' ? '' : ' (Preview — sync in Barcode Studio)') + '</div>';
      bcSec.appendChild(bcBox);

      const printLblBtn = document.createElement('button');
      printLblBtn.type = 'button';
      printLblBtn.className = 'btn';
      printLblBtn.style.marginTop = '10px';
      printLblBtn.textContent = 'Print Traceability Sticker';
      printLblBtn.onclick = () => openStickerSheetPreview([{
        code: codeVal,
        name: nameIdx >= 0 ? row.cells[nameIdx] : 'Master Item',
        itemCode,
        stockCode: scIdx >= 0 ? row.cells[scIdx] : '',
        grnRef: grnIdx >= 0 ? row.cells[grnIdx] : '',
        serial: snIdx >= 0 ? row.cells[snIdx] : '',
        location: locIdx >= 0 ? row.cells[locIdx] : ''
      }]);
      bcSec.appendChild(printLblBtn);
      body.appendChild(bcSec);
    }
  }

  function collectDrawerValues() {
    const data = activeData();
    const values = data.headers.map(() => '');
    $('drawerBody')
      .querySelectorAll('[data-field-idx]')
      .forEach((el) => {
        const idx = Number(el.dataset.fieldIdx);
        values[idx] = el.value;
      });
    return values;
  }

  async function executeSave(values, codeToUse) {
    if (!values.some((v) => v.trim() !== '')) {
      state.drawer.error = 'Enter at least one field value before saving.';
      renderDrawer();
      return;
    }

    state.drawer.saving = true;
    state.drawer.error = null;
    renderDrawer();

    const tab = activeTab();
    const rowNumber = state.drawer.mode === 'edit' && state.drawer.row ? state.drawer.row.rowNumber : null;
    const payload =
      rowNumber !== null
        ? { action: 'update', sheet: tab.id, row: rowNumber, values, passcode: codeToUse }
        : { action: 'append', sheet: tab.id, values, passcode: codeToUse };

    if (!state.online) {
      await idbQueueOutbox({
        type: 'gasPost',
        label: (rowNumber !== null ? 'Update row ' + rowNumber : 'Add record') + ' in ' + tab.id,
        payload
      });
      state.drawer.saving = false;
      closeDrawer();
      showToast('Saved to offline outbox — will sync to ' + tab.id + ' when online.');
      return;
    }

    try {
      await postGas(payload);
      state.passcode = codeToUse;
      try { sessionStorage.setItem('pc', codeToUse); } catch {}
      updatePasscodeUi();
      state.pendingSaveValues = null;
      state.drawer.saving = false;
      closeDrawer();
      await loadTab(state.activeTabIndex);
      showToast(
        rowNumber !== null
          ? 'Updated row ' + rowNumber + ' in ' + tab.id + '.'
          : 'Added new record to ' + tab.id + '.'
      );
    } catch (err) {
      state.drawer.saving = false;
      const msg = err instanceof Error ? err.message : 'Save failed.';
      if (/passcode/i.test(msg)) {
        state.passcode = '';
        try { sessionStorage.removeItem('pc'); } catch {}
        updatePasscodeUi();
        state.pendingSaveValues = values;
        openPasscodeModal(msg);
      } else {
        state.drawer.error = msg;
      }
      renderDrawer();
    }
  }

  function openPasscodeModal(errorMessage) {
    $('passcodeInput').value = '';
    if (errorMessage) {
      $('passcodeErrorBox').textContent = errorMessage;
      $('passcodeErrorBox').classList.remove('hidden');
    } else {
      $('passcodeErrorBox').classList.add('hidden');
    }
    $('passcodeBackdrop').classList.remove('hidden');
    setTimeout(() => $('passcodeInput').focus(), 40);
  }

  function closePasscodeModal() {
    $('passcodeBackdrop').classList.add('hidden');
    state.pendingSaveValues = null;
    state.pendingAction = null;
    state.pendingCallback = null;
  }

  function runWithPasscode(fn) {
    if (!state.online) {
      fn('__OFFLINE__');
      return;
    }
    if (state.passcode) {
      fn(state.passcode);
      return;
    }
    state.pendingCallback = fn;
    openPasscodeModal(null);
  }

  // Barcode / QR Scanner (Safe lifecycle preventing synchronous stop throw + Manual/USB Lookup)
  async function safeStopScanner(instance) {
    if (!instance) return;
    try {
      if (instance.isScanning) {
        await instance.stop();
      }
    } catch {
      // ignore if already stopped
    }
    try {
      instance.clear();
    } catch {
      // ignore clear errors
    }
  }

  function openScanner() {
    $('scannerBackdrop').classList.remove('hidden');
    $('scannerErrorBox').classList.add('hidden');
    if ($('scannerManualInput')) {
      $('scannerManualInput').value = '';
      setTimeout(() => $('scannerManualInput').focus(), 60);
    }

    if (typeof window.Html5Qrcode === 'undefined') {
      $('scannerStatusText').classList.add('hidden');
      $('scannerErrorBox').textContent = 'Camera scanner library unavailable — type or scan code below.';
      $('scannerErrorBox').classList.remove('hidden');
      return;
    }

    $('scannerStatusText').classList.remove('hidden');
    $('scannerStatusText').textContent = 'Initializing camera...';

    const qr = new window.Html5Qrcode('qr-reader');
    state.scanner.instance = qr;
    state.scanner.active = true;

    qr.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 220, height: 220 } },
      (decodedText) => {
        if (!state.scanner.active) return;
        state.scanner.active = false;
        safeStopScanner(qr).finally(() => {
          state.scanner.instance = null;
          $('scannerBackdrop').classList.add('hidden');
          handleCodeLookup(decodedText);
        });
      },
      () => {}
    )
      .then(() => {
        if (state.scanner.active) {
          $('scannerStatusText').classList.add('hidden');
        } else {
          safeStopScanner(qr);
        }
      })
      .catch((err) => {
        if (!state.scanner.active) return;
        $('scannerStatusText').classList.add('hidden');
        $('scannerErrorBox').textContent =
          (typeof err === 'string'
            ? err
            : (err && err.message) || 'Camera access unavailable.') + ' You can enter or scan with a USB gun below.';
        $('scannerErrorBox').classList.remove('hidden');
      });
  }

  function closeScanner() {
    state.scanner.active = false;
    const inst = state.scanner.instance;
    state.scanner.instance = null;
    $('scannerBackdrop').classList.add('hidden');
    safeStopScanner(inst);
  }

  // CSV Export
  function exportCsv() {
    const data = activeData();
    const tab = activeTab();
    const rows = getFilteredAndSortedRows();
    if (!data || rows.length === 0) return;

    const esc = (v) => {
      const s = String(v == null ? '' : v);
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const lines = [data.headers.map(esc).join(','), ...rows.map((r) => r.cells.map(esc).join(','))];
    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = tab.id.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.href = url;
    a.download = 'sastha-medistek-' + slug + '-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Service & Installation Document Signature Pads + Presets
  function setupSignaturePad(canvasId) {
    const canvas = $(canvasId);
    const ctx = canvas.getContext('2d');
    let drawing = false;
    let last = null;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const ratio = window.devicePixelRatio || 1;
      let snap = null;
      if (canvas.width > 0 && canvas.height > 0) {
        try { snap = ctx.getImageData(0, 0, canvas.width, canvas.height); } catch {}
      }
      canvas.width = Math.round(rect.width * ratio);
      canvas.height = Math.round(rect.height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1f3550';
      if (snap) {
        try { ctx.putImageData(snap, 0, 0); } catch {}
      }
    }

    function point(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      drawing = true;
      last = point(e);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drawing || !last) return;
      const p = point(e);
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      last = p;
    });
    const end = () => {
      drawing = false;
      last = null;
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    window.addEventListener('resize', resize);
    resize();
  }

  function populateEquipmentPresets() {
    const data = state.cache['Master Inventory'];
    const select = $('docEquipPreset');
    if (!data || !select) return;
    const nameIdx = data.headers.indexOf('Item Name');
    const stockCodeIdx = data.headers.indexOf('Stock Code');
    const serialIdx = data.headers.indexOf('Supplier Batch / Serial No.');
    const catIdx = data.headers.indexOf('Category');
    if (nameIdx < 0) return;

    select.textContent = '';
    const def = document.createElement('option');
    def.value = '';
    def.textContent = 'Auto-fill from Master Inventory...';
    select.appendChild(def);

    data.rows
      .filter((r) => {
        const cat = catIdx >= 0 ? r.cells[catIdx] : '';
        return /x-ray|system|mechanical/i.test(cat) || Boolean((r.cells[stockCodeIdx] || '').trim());
      })
      .slice(0, 60)
      .forEach((r) => {
        const name = r.cells[nameIdx] || '';
        const sc = stockCodeIdx >= 0 ? r.cells[stockCodeIdx] : '';
        const sn = serialIdx >= 0 ? r.cells[serialIdx] : '';
        const op = document.createElement('option');
        op.value = JSON.stringify({ model: name, serial: sn && sn !== '-' ? sn : sc !== '-' ? sc : '' });
        op.textContent = sc && sc !== '-' ? sc + ' · ' + name : name;
        select.appendChild(op);
      });
  }

  function initDocumentControls() {
    $('docVisitDate').value = new Date().toISOString().split('T')[0];
    setupSignaturePad('sigCust');
    setupSignaturePad('sigEng');

    $('docVisitTypes').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-visit]');
      if (!btn) return;
      $('docVisitTypes').querySelectorAll('button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });

    $('docStatusChoices').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-status]');
      if (!btn) return;
      $('docStatusChoices').querySelectorAll('button').forEach((b) => {
        b.classList.remove('active-ok', 'active-warn');
      });
      btn.classList.add(btn.dataset.status === 'Working' ? 'active-ok' : 'active-warn');
    });

    document.querySelectorAll('[data-clear-sig]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = $(btn.dataset.clearSig);
        c.getContext('2d').clearRect(0, 0, c.width, c.height);
      });
    });

    $('docEquipPreset').addEventListener('change', (e) => {
      if (!e.target.value) return;
      try {
        const parsed = JSON.parse(e.target.value);
        $('docEquipModel').value = parsed.model || '';
        if (parsed.serial) $('docSerialNo').value = parsed.serial;
      } catch {}
      e.target.value = '';
    });

    $('docPrintBtn').addEventListener('click', () => window.print());

    $('docResetBtn').addEventListener('click', () => {
      if (!state.docConfirmReset) {
        state.docConfirmReset = true;
        $('docResetBtn').textContent = 'Click again to clear';
        $('docResetBtn').classList.add('btn-danger-outline');
        return;
      }
      state.docConfirmReset = false;
      $('docResetBtn').textContent = 'Reset Form';
      $('docResetBtn').classList.remove('btn-danger-outline');
      ['docReportNo', 'docInstName', 'docInstLocation', 'docContactPerson', 'docContactNumber', 'docEquipModel', 'docSerialNo', 'docWorkDate', 'docEngineerName', 'docWorkDone', 'docPartsReplaced', 'docCustName', 'docEngName2'].forEach((id) => {
        $(id).value = '';
      });
      $('docVisitDate').value = new Date().toISOString().split('T')[0];
      ['sigCust', 'sigEng'].forEach((id) => {
        const c = $(id);
        c.getContext('2d').clearRect(0, 0, c.width, c.height);
      });
    });

    $('docResetBtn').addEventListener('blur', () => {
      state.docConfirmReset = false;
      $('docResetBtn').textContent = 'Reset Form';
      $('docResetBtn').classList.remove('btn-danger-outline');
    });
  }

  // =========================================================================
  // PURE JS CODE 128B BARCODE GENERATOR (ISO/IEC 15417)
  // =========================================================================
  const CODE128_PATTERNS = [
    '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
    '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
    '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
    '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
    '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
    '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
    '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
    '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
    '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
    '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
    '114131','311141','411131','211412','211214','211232','2331112'
  ];

  function encodeCode128B(rawText) {
    const clean = String(rawText || 'SMD-0000')
      .replace(/[^\x20-\x7e]/g, '-')
      .trim() || 'SMD-0000';
    const codes = [104]; // Start Code B
    for (let i = 0; i < clean.length; i++) {
      codes.push(clean.charCodeAt(i) - 32);
    }
    let checksum = codes[0];
    for (let i = 1; i < codes.length; i++) {
      checksum += i * codes[i];
    }
    codes.push(checksum % 103);
    codes.push(106); // Stop
    return { text: clean, codes };
  }

  function renderBarcodeSvg(rawText, heightPx = 44) {
    const { codes } = encodeCode128B(rawText);
    const quiet = 10;
    let x = quiet;
    const bars = [];
    for (let c = 0; c < codes.length; c++) {
      const pattern = CODE128_PATTERNS[codes[c]];
      for (let i = 0; i < pattern.length; i++) {
        const w = Number(pattern[i]);
        if (i % 2 === 0) {
          bars.push('<rect x="' + x + '" y="0" width="' + w + '" height="' + heightPx + '" fill="#000000"/>');
        }
        x += w;
      }
    }
    const totalW = x + quiet;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + totalW + ' ' + heightPx + '" shape-rendering="crispEdges" role="img" aria-label="Barcode ' + escHtml(rawText) + '"><rect width="' + totalW + '" height="' + heightPx + '" fill="#ffffff"/>' + bars.join('') + '</svg>';
  }

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // =========================================================================
  // BILL PDF / IMAGE UPLOADER & VIEWER
  // =========================================================================
  function normalizeBillPreviewUrl(rawUrl) {
    const s = String(rawUrl || '').trim();
    const driveMatch = s.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([a-zA-Z0-9_-]+)/i);
    if (driveMatch) {
      return { type: 'iframe', url: 'https://drive.google.com/file/d/' + driveMatch[1] + '/preview', downloadUrl: 'https://drive.google.com/file/d/' + driveMatch[1] + '/view' };
    }
    if (/^data:image\//i.test(s) || /\.(png|jpe?g|webp|gif|bmp)(\?.*)?$/i.test(s)) {
      return { type: 'image', url: s, downloadUrl: s };
    }
    return { type: 'iframe', url: s, downloadUrl: s };
  }

  function openBillViewer(srcUrl, row, headers) {
    const invIdx = headers ? headers.indexOf('Invoice No') : -1;
    const grnIdx = headers ? headers.indexOf('GRN No.') : -1;
    const vndIdx = headers ? headers.indexOf('Vendor Name') : -1;
    const inv = invIdx >= 0 && row ? row.cells[invIdx] : '';
    const grn = grnIdx >= 0 && row ? row.cells[grnIdx] : '';
    const vnd = vndIdx >= 0 && row ? row.cells[vndIdx] : '';

    $('billViewerTitle').textContent = inv && inv !== '-' ? 'Bill: ' + inv : 'Vendor Bill Document';
    $('billViewerSubtitle').textContent = [vnd, grn && grn !== '-' ? grn : ''].filter(Boolean).join(' · ');

    const norm = normalizeBillPreviewUrl(srcUrl);
    const dlLink = $('billViewerDownloadLink');
    dlLink.href = norm.downloadUrl || '#';
    dlLink.classList.toggle('hidden', !norm.downloadUrl || /^data:/i.test(norm.downloadUrl));

    const body = $('billViewerBody');
    body.textContent = '';
    if (norm.type === 'image') {
      const img = document.createElement('img');
      img.className = 'bill-viewer-img';
      img.src = norm.url;
      img.alt = 'Vendor Bill';
      body.appendChild(img);
    } else {
      const iframe = document.createElement('iframe');
      iframe.className = 'bill-viewer-frame';
      iframe.src = norm.url;
      iframe.title = 'Vendor Bill PDF Viewer';
      body.appendChild(iframe);
    }
    $('billViewerBackdrop').classList.remove('hidden');
  }

  function closeBillViewer() {
    $('billViewerBackdrop').classList.add('hidden');
    $('billViewerBody').textContent = '';
  }

  async function handleBillFileUpload(file, row, invoiceNo, grnNo) {
    if (file.size > 6 * 1024 * 1024) {
      state.drawer.error = 'File exceeds 6 MB limit for Google Apps Script upload. Upload directly to Drive and paste the link.';
      renderDrawer();
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      state.localBills[row.rowNumber] = { fileName: file.name, mimeType: file.type, dataUrl };
      renderDrawer();
      renderAll();

      if (!state.passcode) {
        state.drawer.error = 'File previewed locally. Unlock editing passcode to upload to Google Drive.';
        renderDrawer();
        return;
      }

      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
      state.drawer.saving = true;
      state.drawer.error = null;
      renderDrawer();
      try {
        const vndIdx = state.cache['Inward Register']?.headers?.indexOf('Vendor Name') ?? -1;
        const vendorName = vndIdx >= 0 ? (row.cells[vndIdx] || '') : '';
        const res = await postGas({
          action: 'uploadBill',
          sheet: 'Inward Register',
          row: row.rowNumber,
          fileName: file.name,
          mimeType: file.type || 'application/pdf',
          base64,
          invoiceNo,
          grnNo,
          vendorName,
          passcode: state.passcode
        });
        state.drawer.saving = false;
        const linkedMsg = res && res.linkedRows > 1 ? (' (' + res.linkedRows + ' rows linked)') : (' and linked row ' + row.rowNumber);
        showToast('Uploaded ' + file.name + ' to Google Drive' + linkedMsg + '.');
        await loadTab(state.activeTabIndex);
        if (res && res.url) {
          const freshRow = state.cache['Inward Register']?.rows.find((r) => r.rowNumber === row.rowNumber);
          if (freshRow) {
            state.drawer.row = freshRow;
          }
        }
        renderDrawer();
      } catch (err) {
        state.drawer.saving = false;
        const msg = err instanceof Error ? err.message : String(err);
        state.drawer.error = /unknown action/i.test(msg)
          ? 'Preview ready locally. To enable direct Drive PDF upload, deploy the updated vercel.gs script (see GRN Studio -> Sheet Automation) or paste a Google Drive URL.'
          : msg;
        renderDrawer();
      }
    };
    reader.readAsDataURL(file);
  }

  // =========================================================================
  // GRN GENERATOR & BARCODE TRACEABILITY ENGINE
  // =========================================================================
  function cleanNormText(s) {
    return String(s || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function cleanCodeToken(s) {
    return String(s || '').toUpperCase().replace(/[^A-Z0-9]+/g, '');
  }

  function parseDateSafe(raw) {
    const s = String(raw || '').trim();
    if (!s || s === '-') return null;
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
    if (m) {
      let yr = Number(m[3]);
      if (yr < 100) yr += 2000;
      return new Date(yr, Number(m[2]) - 1, Number(m[1]));
    }
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }

  function formatIsoDate(d) {
    if (!d) return '';
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function getFiscalYearCode(dateStr) {
    const d = parseDateSafe(dateStr) || new Date();
    const month = d.getMonth() + 1;
    const startYear = month >= 4 ? d.getFullYear() : d.getFullYear() - 1;
    return String(startYear).slice(-2) + '-' + String(startYear + 1).slice(-2);
  }

  function purposePrefix(purpose) {
    const p = String(purpose || '').toLowerCase();
    if (p.includes('stock')) return 'STK';
    if (p.includes('tool')) return 'TLS';
    if (p.includes('mfg') || p.includes('equipment')) return 'MFG';
    if (p.includes('infra')) return 'INF';
    if (p.includes('transport')) return 'TRN';
    if (p.includes('office')) return 'OFC';
    return 'MAT';
  }

  function isExpensePurpose(purpose) {
    const p = String(purpose || '').toLowerCase();
    return p.includes('transport') || p.includes('office') || p.includes('infra');
  }

  function makeTraceabilityBarcode(itemCode, srNo) {
    const tok = cleanCodeToken(itemCode || 'ITEM').slice(0, 12) || 'ITEM';
    const srPad = String(parseInt(String(srNo || '0').replace(/[^0-9]/g, ''), 10) || 1).padStart(4, '0');
    return 'SMD-' + tok + '-' + srPad;
  }

  function buildGrnPreviewPlan() {
    const inw = state.cache['Inward Register'];
    if (!inw) return { items: [], stats: { total: 0, existing: 0, missing: 0, uniqueBills: 0 } };

    const h = inw.headers;
    const col = (n) => h.indexOf(n);
    const iInv = col('Invoice No');
    const iPur = col('Bill purpose');
    const iDt = col('Invoice Date');
    const iVnd = col('Vendor Name');
    const iGst = col('Vendor GSTIN');
    const iDesc = col('Item Description');
    const iQty = col('Quantity');
    const iUnit = col('Unit');
    const iGrn = col('GRN No.');
    const iRdt = col('Receipt Date');
    const iCode = col('Item Code');
    const iAvl = col('AVL Verified');
    const iCoa = col('COA / MTC Verified');
    const iIqc = col('IQC Status');
    const iVk = col('Vendor Key');
    const iLk = col('Line Key');
    const iTax = col('Taxable Value');
    const iTot = col('Total Amount');
    const iBill = col('Bill File (PDF / Image)');

    const avlByGstin = {};
    const avlByName = {};
    const avl = state.cache['Approved Vendor List (AVL)'];
    if (avl) {
      const aG = avl.headers.indexOf('Vendor GSTIN');
      const aN = avl.headers.indexOf('Vendor Name');
      const aS = avl.headers.indexOf('AVL Status');
      avl.rows.forEach((r) => {
        const st = aS >= 0 ? (r.cells[aS] || '').trim() : '';
        const g = aG >= 0 ? (r.cells[aG] || '').trim().toUpperCase() : '';
        const nm = aN >= 0 ? cleanNormText(r.cells[aN]) : '';
        if (g && g !== '-') avlByGstin[g] = st;
        if (nm) avlByName[nm] = st;
      });
    }

    const masterByName = {};
    const usedCodes = new Set();
    const mst = state.cache['Master Inventory'];
    if (mst) {
      const mC = mst.headers.indexOf('Item Code');
      const mN = mst.headers.indexOf('Item Name');
      mst.rows.forEach((r) => {
        const c = mC >= 0 ? (r.cells[mC] || '').trim() : '';
        const nm = mN >= 0 ? cleanNormText(r.cells[mN]) : '';
        if (c && c !== '-') usedCodes.add(c);
        if (nm && c && c !== '-') masterByName[nm] = c;
      });
    }

    const fyMax = {};
    const billToGrn = {};
    const prefixMax = { STK: 0, TLS: 0, MFG: 0, INF: 0, TRN: 0, OFC: 0, MAT: 0 };

    inw.rows.forEach((r) => {
      const grn = iGrn >= 0 ? (r.cells[iGrn] || '').trim() : '';
      const ic = iCode >= 0 ? (r.cells[iCode] || '').trim() : '';
      if (ic && ic !== '-') {
        usedCodes.add(ic);
        const pm = ic.match(/^([A-Z]{3})-(\d+)$/);
        if (pm && prefixMax[pm[1]] !== undefined) {
          prefixMax[pm[1]] = Math.max(prefixMax[pm[1]], Number(pm[2]));
        }
      }
      if (grn && grn !== '-') {
        const gm = grn.match(/^GRN\/(\d{2}-\d{2})\/(\d+)$/i);
        if (gm) fyMax[gm[1]] = Math.max(fyMax[gm[1]] || 0, Number(gm[2]));
        const inv = iInv >= 0 ? cleanNormText(r.cells[iInv]) : '';
        const vnd = iVnd >= 0 ? cleanNormText(r.cells[iVnd]) : '';
        const dt = iDt >= 0 ? (r.cells[iDt] || '').trim() : '';
        const fy = getFiscalYearCode(dt);
        const bKey = (inv && r.cells[iInv].trim() !== '-') ? `${fy}|${inv}|${vnd}|${dt}` : `${fy}|MEMO|${vnd}|${dt}`;
        if (!billToGrn[bKey]) billToGrn[bKey] = grn;
      }
    });

    const sorted = inw.rows
      .map((r, idx) => {
        const dt = iDt >= 0 ? (r.cells[iDt] || '').trim() : '';
        const d = parseDateSafe(dt);
        return { r, idx, dateMs: d ? d.getTime() : 9999999999999 };
      })
      .sort((a, b) => a.dateMs - b.dateMs || a.idx - b.idx);

    const descToCode = {};
    let existingCount = 0;
    let missingCount = 0;

    const planItems = sorted.map(({ r }) => {
      const cells = r.cells.slice();
      const inv = iInv >= 0 ? (cells[iInv] || '').trim() : '';
      const purpose = iPur >= 0 ? (cells[iPur] || '').trim() : '';
      const dt = iDt >= 0 ? (cells[iDt] || '').trim() : '';
      const vnd = iVnd >= 0 ? (cells[iVnd] || '').trim() : '';
      const gst = iGst >= 0 ? (cells[iGst] || '').trim().toUpperCase() : '';
      const desc = iDesc >= 0 ? (cells[iDesc] || '').trim() : '';
      const qty = iQty >= 0 ? (cells[iQty] || '').trim() : '';
      const unit = iUnit >= 0 ? (cells[iUnit] || '').trim() : '';
      const billUrl = iBill >= 0 ? (cells[iBill] || '').trim() : '';

      const curGrn = iGrn >= 0 ? (cells[iGrn] || '').trim() : '';
      const hadGrn = Boolean(curGrn && curGrn !== '-');
      if (hadGrn) existingCount++;
      else missingCount++;

      const fy = getFiscalYearCode(dt);
      const invNorm = cleanNormText(inv);
      const vndNorm = cleanNormText(vnd);
      const bKey = (invNorm && inv !== '-') ? `${fy}|${invNorm}|${vndNorm}|${dt}` : `${fy}|MEMO|${vndNorm}|${dt}`;

      let changed = false;
      if (iGrn >= 0 && !hadGrn) {
        if (!billToGrn[bKey]) {
          fyMax[fy] = (fyMax[fy] || 0) + 1;
          billToGrn[bKey] = 'GRN/' + fy + '/' + String(fyMax[fy]).padStart(3, '0');
        }
        cells[iGrn] = billToGrn[bKey];
        changed = true;
      }

      if (iRdt >= 0 && (!cells[iRdt] || cells[iRdt].trim() === '-')) {
        const parsed = parseDateSafe(dt);
        cells[iRdt] = parsed ? formatIsoDate(parsed) : formatIsoDate(new Date());
        changed = true;
      }

      if (iCode >= 0 && (!cells[iCode] || cells[iCode].trim() === '-')) {
        const dNorm = cleanNormText(desc);
        let code = masterByName[dNorm] || descToCode[dNorm];
        if (!code) {
          const pref = purposePrefix(purpose);
          do {
            prefixMax[pref] = (prefixMax[pref] || 0) + 1;
            code = pref + '-' + String(prefixMax[pref]).padStart(3, '0');
          } while (usedCodes.has(code));
          usedCodes.add(code);
          if (dNorm) descToCode[dNorm] = code;
        }
        cells[iCode] = code;
        changed = true;
      }

      if (iAvl >= 0 && (!cells[iAvl] || cells[iAvl].trim() === '-')) {
        const avlStatus = (gst && avlByGstin[gst]) || avlByName[vndNorm] || '';
        cells[iAvl] = /^(approved|conditional)$/i.test(avlStatus) ? 'Yes' : isExpensePurpose(purpose) ? 'N/A' : 'No';
        changed = true;
      }

      if (iCoa >= 0 && (!cells[iCoa] || cells[iCoa].trim() === '-')) {
        if (isExpensePurpose(purpose)) {
          cells[iCoa] = 'N/A';
          changed = true;
        }
      }

      if (iIqc >= 0 && (!cells[iIqc] || cells[iIqc].trim() === '-')) {
        cells[iIqc] = isExpensePurpose(purpose) ? 'Approved' : 'Pending IQC';
        changed = true;
      }

      if (iVk >= 0 && !cells[iVk].trim()) {
        cells[iVk] = cleanCodeToken(vnd).slice(0, 8) || 'VENDOR';
        changed = true;
      }

      if (iLk >= 0 && !cells[iLk].trim()) {
        const vk = cells[iVk] || cleanCodeToken(vnd).slice(0, 8) || 'VENDOR';
        const dObj = parseDateSafe(dt);
        const ymd = dObj ? formatIsoDate(dObj).replace(/-/g, '') : '00000000';
        const amt = parseNumeric(cells[iTax] || cells[iTot] || '0').toFixed(2);
        cells[iLk] = [vk, ymd, amt, cleanCodeToken(desc).slice(0, 20)].join('|');
        changed = true;
      }

      return {
        rowNumber: r.rowNumber,
        rawRow: r,
        nextCells: cells,
        changed,
        hadGrn,
        invoiceNo: inv || '-',
        invoiceDate: dt || '-',
        vendorName: vnd || '-',
        vendorGstin: gst || '-',
        description: desc || '-',
        purpose: purpose || '-',
        qty,
        unit,
        grnNo: iGrn >= 0 ? cells[iGrn] : '',
        receiptDate: iRdt >= 0 ? cells[iRdt] : '',
        itemCode: iCode >= 0 ? cells[iCode] : '',
        avlVerified: iAvl >= 0 ? cells[iAvl] : '',
        iqcStatus: iIqc >= 0 ? cells[iIqc] : '',
        billUrl
      };
    });

    return {
      items: planItems,
      stats: {
        total: planItems.length,
        existing: existingCount,
        missing: missingCount,
        uniqueBills: Object.keys(billToGrn).length
      }
    };
  }

  function renderGrnStudio() {
    const sub = (state.grn.subTab === 'script' && !state.scriptUnlocked) ? 'batch' : state.grn.subTab;
    $('grnTabBatch').classList.toggle('active', sub === 'batch');
    $('grnTabBarcodes').classList.toggle('active', sub === 'barcodes');
    $('grnTabScript').classList.toggle('hidden', !state.scriptUnlocked);
    $('grnTabScript').classList.toggle('active', sub === 'script');

    $('grnPanelBatch').classList.toggle('hidden', sub !== 'batch');
    $('grnPanelBarcodes').classList.toggle('hidden', sub !== 'barcodes');
    $('grnPanelScript').classList.toggle('hidden', sub !== 'script');

    $('grnErrorBanner').classList.toggle('hidden', !state.grn.error);
    if (state.grn.error) $('grnErrorText').textContent = state.grn.error;
    $('grnToastBanner').classList.toggle('hidden', !state.grn.toast);
    if (state.grn.toast) $('grnToastText').textContent = state.grn.toast;

    if (sub === 'batch') renderBatchGrnPanel();
    else if (sub === 'barcodes') renderBarcodeStudioPanel();
  }

  function renderBatchGrnPanel() {
    const plan = buildGrnPreviewPlan();
    const st = plan.stats;
    const kpiStrip = $('grnKpiStrip');
    kpiStrip.textContent = '';
    [
      { label: 'Inward Lines', value: String(st.total), sub: 'All existing bill lines' },
      { label: 'Already Assigned GRN', value: String(st.existing), sub: 'Synced in sheet', tone: st.existing > 0 ? 'positive' : '' },
      { label: 'Missing GRN to Create', value: String(st.missing), sub: 'Ready to assign', tone: st.missing > 0 ? 'warning' : 'positive' },
      { label: 'Unique GRN Vouchers', value: String(st.uniqueBills), sub: 'Grouped by bill & date' }
    ].forEach((m) => {
      const cell = document.createElement('div');
      cell.className = 'kpi-cell';
      cell.innerHTML = `<p class="kpi-label">${escHtml(m.label)}</p><p class="kpi-value mono ${m.tone ? 'tone-' + m.tone : ''}">${escHtml(m.value)}</p><p class="kpi-sub">${escHtml(m.sub)}</p>`;
      kpiStrip.appendChild(cell);
    });

    const syncBtn = $('grnSyncAllBtn');
    const pendingChanges = plan.items.filter((x) => x.changed);
    syncBtn.disabled = state.grn.syncing || pendingChanges.length === 0;
    syncBtn.textContent = state.grn.syncing
      ? 'Syncing GRNs...'
      : pendingChanges.length > 0
      ? `Create & Sync All GRNs (${pendingChanges.length})`
      : 'All GRNs Synced';

    const q = state.grn.search.trim().toLowerCase();
    const f = state.grn.filter;
    const visible = plan.items.filter((it) => {
      if (f === 'missing' && it.hadGrn) return false;
      if (f === 'has_grn' && !it.hadGrn) return false;
      if (f === 'stock' && !/stock|tool|mfg/i.test(it.purpose)) return false;
      if (q) {
        const hay = [it.invoiceNo, it.vendorName, it.description, it.grnNo, it.itemCode, it.purpose].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const container = $('grnTableContainer');
    container.textContent = '';
    if (!state.cache['Inward Register']) {
      container.innerHTML = '<div class="empty-state"><h3>Loading Inward Register...</h3><p>Fetching live rows from Google Sheets to calculate sequential GRNs.</p></div>';
      return;
    }
    if (visible.length === 0) {
      container.innerHTML = '<div class="empty-state"><h3>No matching Inward items</h3><p>Switch filter to "All Inward Lines" or clear your search query.</p></div>';
      return;
    }

    const scroll = document.createElement('div');
    scroll.className = 'table-scroll';
    const tbl = document.createElement('table');
    tbl.className = 'data-table';
    tbl.innerHTML = '<thead><tr><th>Row</th><th>Invoice No</th><th>Date</th><th>Vendor Name</th><th>Item Description</th><th>GRN No.</th><th>Receipt Date</th><th>Item Code</th><th>AVL</th><th>IQC Status</th><th class="sticky-action-th">Action</th></tr></thead>';
    const tbody = document.createElement('tbody');

    visible.slice(0, 300).forEach((it) => {
      const tr = document.createElement('tr');
      const statusBadge = it.hadGrn ? it.grnNo : it.grnNo + ' (New)';
      tr.innerHTML = `
        <td class="mono">${it.rowNumber}</td>
        <td class="mono">${escHtml(it.invoiceNo)}</td>
        <td class="mono">${escHtml(it.invoiceDate)}</td>
        <td title="${escHtml(it.vendorName)}">${escHtml(it.vendorName)}</td>
        <td title="${escHtml(it.description)}">${escHtml(it.description)}</td>
        <td class="mono" style="font-weight:600;color:${it.hadGrn ? 'var(--ok)' : 'var(--accent)'}">${escHtml(statusBadge)}</td>
        <td class="mono">${escHtml(it.receiptDate)}</td>
        <td class="mono">${escHtml(it.itemCode)}</td>
        <td style="${semanticToneClass('AVL Verified', it.avlVerified)}">${escHtml(it.avlVerified)}</td>
        <td style="${semanticToneClass('IQC Status', it.iqcStatus)}">${escHtml(it.iqcStatus)}</td>
        <td class="sticky-action-td"></td>
      `;
      const actTd = tr.querySelector('.sticky-action-td');
      const printBtn = document.createElement('button');
      printBtn.type = 'button';
      printBtn.className = 'row-action-btn';
      printBtn.textContent = 'GRN Slip';
      printBtn.onclick = (e) => {
        e.stopPropagation();
        openGrnSlipPreview(it.grnNo, plan.items);
      };
      actTd.appendChild(printBtn);
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    scroll.appendChild(tbl);
    container.appendChild(scroll);

    // Mobile list for GRN preview
    const mList = document.createElement('div');
    mList.className = 'mobile-list';
    visible.slice(0, 120).forEach((it) => {
      const card = document.createElement('div');
      card.className = 'mobile-row-item';
      card.innerHTML = `
        <div class="mobile-row-top">
          <div style="min-width:0;">
            <div class="mobile-row-code mono">${escHtml(it.grnNo)} · ${escHtml(it.itemCode)}</div>
            <div class="mobile-row-title">${escHtml(it.description)}</div>
          </div>
          <button type="button" class="btn" style="min-height:34px;">GRN Slip</button>
        </div>
        <dl class="mobile-row-meta">
          <div><dt>Vendor</dt><dd>${escHtml(it.vendorName)}</dd></div>
          <div><dt>Invoice / Date</dt><dd class="mono">${escHtml(it.invoiceNo)} · ${escHtml(it.invoiceDate)}</dd></div>
        </dl>
      `;
      card.querySelector('button').onclick = () => openGrnSlipPreview(it.grnNo, plan.items);
      mList.appendChild(card);
    });
    container.appendChild(mList);

    const footer = document.createElement('div');
    footer.className = 'grid-footer';
    footer.innerHTML = `<span class="mono">Showing ${Math.min(visible.length, 300)} of ${visible.length} rows</span><span>Grouped by Vendor + Invoice + Date</span>`;
    container.appendChild(footer);
  }

  async function syncAllGrnsToSheet(codeToUse) {
    const plan = buildGrnPreviewPlan();
    const updates = plan.items
      .filter((it) => it.changed)
      .map((it) => ({ row: it.rowNumber, values: it.nextCells }));

    if (updates.length === 0) {
      state.grn.toast = 'All existing Inward Register items already have GRNs assigned.';
      renderGrnStudio();
      return;
    }

    state.grn.syncing = true;
    state.grn.error = null;
    state.grn.toast = null;
    const progWrap = $('grnProgressWrap');
    const progFill = $('grnProgressFill');
    const progPct = $('grnProgressPct');
    const progLbl = $('grnProgressLabel');
    progWrap.classList.remove('hidden');
    progFill.style.width = '4%';
    progPct.textContent = '0%';
    progLbl.textContent = 'Syncing ' + updates.length + ' GRN rows to Google Sheets...';
    renderGrnStudio();

    try {
      let useSingleFallback = false;
      const chunkSize = 25;
      let done = 0;

      for (let i = 0; i < updates.length; i += chunkSize) {
        const chunk = updates.slice(i, i + chunkSize);
        if (!useSingleFallback) {
          try {
            await postGas({
              action: 'batchUpdate',
              sheet: 'Inward Register',
              updates: chunk,
              passcode: codeToUse
            });
            done += chunk.length;
          } catch (err) {
            if (/unknown action/i.test(String(err.message || err))) {
              useSingleFallback = true;
            } else {
              throw err;
            }
          }
        }
        if (useSingleFallback) {
          const concurrency = 4;
          for (let j = 0; j < chunk.length; j += concurrency) {
            const sub = chunk.slice(j, j + concurrency);
            await Promise.all(
              sub.map((u) =>
                postGas({
                  action: 'update',
                  sheet: 'Inward Register',
                  row: u.row,
                  values: u.values,
                  passcode: codeToUse
                })
              )
            );
            done += sub.length;
            const pct = Math.round((done / updates.length) * 100);
            progFill.style.width = pct + '%';
            progPct.textContent = pct + '%';
            progLbl.textContent = `Updated ${done} / ${updates.length} Inward rows...`;
          }
        } else {
          const pct = Math.round((done / updates.length) * 100);
          progFill.style.width = pct + '%';
          progPct.textContent = pct + '%';
          progLbl.textContent = `Updated ${done} / ${updates.length} Inward rows...`;
        }
      }

      state.passcode = codeToUse;
      try { sessionStorage.setItem('pc', codeToUse); } catch {}
      updatePasscodeUi();
      delete state.cache['Inward Register'];
      await ensureSheetsLoaded(['Inward Register']);
      state.grn.toast = `Successfully created and synced GRNs for ${updates.length} Inward Register items.`;
      showToast(state.grn.toast);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/passcode/i.test(msg)) {
        state.passcode = '';
        try { sessionStorage.removeItem('pc'); } catch {}
        updatePasscodeUi();
        state.pendingAction = 'syncGrns';
        openPasscodeModal(msg);
      } else {
        state.grn.error = 'GRN Sync failed: ' + msg;
      }
    } finally {
      state.grn.syncing = false;
      progWrap.classList.add('hidden');
      renderGrnStudio();
    }
  }

  function exportGrnCsv() {
    const plan = buildGrnPreviewPlan();
    const inw = state.cache['Inward Register'];
    if (!inw || plan.items.length === 0) return;
    const esc = (v) => {
      const s = String(v == null ? '' : v);
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const lines = [inw.headers.map(esc).join(','), ...plan.items.map((it) => it.nextCells.map(esc).join(','))];
    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sastha-medistek-grn-register-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function buildBarcodeItems() {
    const src = state.grn.barcodeSource;
    const list = [];

    if (src === 'master') {
      const mst = state.cache['Master Inventory'];
      if (!mst) return list;
      const col = (n) => mst.headers.indexOf(n);
      const iSr = col('Sr.No'), iCode = col('Item Code'), iName = col('Item Name'),
            iSc = col('Stock Code'), iBc = col('Bar Code'), iLoc = col('Stock Location'),
            iGrn = col('GRN Ref'), iSn = col('Supplier Batch / Serial No.');
      const used = new Set();
      mst.rows.forEach((r) => {
        const b = iBc >= 0 ? (r.cells[iBc] || '').trim().toUpperCase() : '';
        if (b && b !== '-') used.add(b);
      });
      mst.rows.forEach((r, idx) => {
        const name = iName >= 0 ? (r.cells[iName] || '').trim() : '';
        const itemCode = iCode >= 0 ? (r.cells[iCode] || '').trim() : '';
        if (!name && !itemCode) return;
        const sr = iSr >= 0 ? (r.cells[iSr] || '').trim() : String(idx + 1);
        const curBc = iBc >= 0 ? (r.cells[iBc] || '').trim() : '';
        const curSc = iSc >= 0 ? (r.cells[iSc] || '').trim() : '';
        const hasBarcode = Boolean(curBc && curBc !== '-');
        let nextBc = hasBarcode ? curBc : makeTraceabilityBarcode(itemCode, sr || idx + 1);
        if (!hasBarcode) {
          let bump = 1;
          while (used.has(nextBc.toUpperCase())) {
            nextBc = makeTraceabilityBarcode(itemCode, sr || idx + 1) + '-' + (bump++);
          }
          used.add(nextBc.toUpperCase());
        }
        const srPad = String(parseInt(sr.replace(/[^0-9]/g, ''), 10) || idx + 1).padStart(4, '0');
        const nextSc = (curSc && curSc !== '-') ? curSc : `SMD/${itemCode || 'ITEM'}/${srPad}`;
        list.push({
          key: 'MST-' + r.rowNumber,
          rowNumber: r.rowNumber,
          rawRow: r,
          hasBarcode,
          code: nextBc,
          name: name || itemCode,
          itemCode: itemCode || '-',
          stockCode: nextSc,
          grnRef: iGrn >= 0 ? (r.cells[iGrn] || '').trim() || '-' : '-',
          serial: iSn >= 0 ? (r.cells[iSn] || '').trim() || '-' : '-',
          location: iLoc >= 0 ? (r.cells[iLoc] || '').trim() || '-' : '-'
        });
      });
    } else if (src === 'inward') {
      const plan = buildGrnPreviewPlan();
      plan.items.forEach((it) => {
        const code = it.grnNo + (it.itemCode ? '/' + it.itemCode : '');
        list.push({
          key: 'INW-' + it.rowNumber,
          rowNumber: it.rowNumber,
          hasBarcode: it.hadGrn,
          code: it.grnNo || it.itemCode || ('ROW-' + it.rowNumber),
          name: it.description,
          itemCode: it.itemCode || '-',
          stockCode: it.invoiceNo || '-',
          grnRef: it.grnNo || '-',
          serial: it.vendorName,
          location: it.iqcStatus || '-'
        });
      });
    } else if (src === 'outward') {
      const out = state.cache['Outward Issue Log'];
      if (!out) return list;
      const col = (n) => out.headers.indexOf(n);
      const iId = col('Issue ID'), iCode = col('Item Code'), iName = col('Item Name'),
            iSc = col('Stock Code / Internal Batch'), iSn = col('Supplier Batch / Serial No.'),
            iWo = col('Work Order / Device Serial No.');
      out.rows.forEach((r) => {
        const issId = iId >= 0 ? (r.cells[iId] || '').trim() : '';
        const sc = iSc >= 0 ? (r.cells[iSc] || '').trim() : '';
        const ic = iCode >= 0 ? (r.cells[iCode] || '').trim() : '';
        const code = (sc && sc !== '-') ? sc : (issId && issId !== '-') ? issId : ic;
        if (!code) return;
        list.push({
          key: 'OUT-' + r.rowNumber,
          rowNumber: r.rowNumber,
          hasBarcode: Boolean(issId && issId !== '-'),
          code,
          name: iName >= 0 ? (r.cells[iName] || '').trim() : code,
          itemCode: ic || '-',
          stockCode: sc || '-',
          grnRef: issId || '-',
          serial: iSn >= 0 ? (r.cells[iSn] || '').trim() || '-' : '-',
          location: iWo >= 0 ? (r.cells[iWo] || '').trim() || '-' : '-'
        });
      });
    }
    return list;
  }

  function renderBarcodeStudioPanel() {
    const items = buildBarcodeItems();
    const missingCount = items.filter((x) => !x.hasBarcode).length;
    const kpi = $('barcodeKpiStrip');
    kpi.textContent = '';
    [
      { label: 'Total Traceable Items', value: String(items.length), sub: 'Active source register' },
      { label: 'Assigned in Sheet', value: String(items.length - missingCount), sub: 'Stored barcodes', tone: 'positive' },
      { label: 'Ready to Generate', value: String(missingCount), sub: 'Auto-assigned Code 128B', tone: missingCount > 0 ? 'warning' : 'positive' },
      { label: 'Selected for Print', value: String(state.grn.selectedBarcodes.size), sub: 'Sticker sheet queue' }
    ].forEach((m) => {
      const cell = document.createElement('div');
      cell.className = 'kpi-cell';
      cell.innerHTML = `<p class="kpi-label">${escHtml(m.label)}</p><p class="kpi-value mono ${m.tone ? 'tone-' + m.tone : ''}">${escHtml(m.value)}</p><p class="kpi-sub">${escHtml(m.sub)}</p>`;
      kpi.appendChild(cell);
    });

    $('barcodePrintSelectedBtn').textContent = `Print Labels (${state.grn.selectedBarcodes.size})`;
    $('barcodePrintSelectedBtn').disabled = state.grn.selectedBarcodes.size === 0;
    $('barcodeSyncSheetBtn').classList.toggle('hidden', state.grn.barcodeSource !== 'master');
    $('barcodeSyncSheetBtn').disabled = state.grn.syncing || missingCount === 0;

    const q = state.grn.barcodeSearch.trim().toLowerCase();
    const f = state.grn.barcodeFilter;
    const visible = items.filter((it) => {
      if (f === 'missing' && it.hasBarcode) return false;
      if (f === 'selected' && !state.grn.selectedBarcodes.has(it.key)) return false;
      if (q) {
        const hay = [it.code, it.name, it.itemCode, it.stockCode, it.grnRef, it.serial, it.location].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const container = $('barcodeGridContainer');
    container.textContent = '';
    if (visible.length === 0) {
      container.innerHTML = '<div class="empty-state"><h3>No matching barcode items</h3><p>Adjust your search or source register filter.</p></div>';
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'barcode-cards-grid';
    visible.slice(0, 120).forEach((it) => {
      const selected = state.grn.selectedBarcodes.has(it.key);
      const card = document.createElement('div');
      card.className = 'barcode-card' + (selected ? ' selected' : '');
      card.innerHTML = `
        <div class="barcode-card-top">
          <div style="min-width:0;">
            <div class="barcode-card-title">${escHtml(it.name)}</div>
            <div class="barcode-card-sub mono">${escHtml(it.itemCode)} · ${escHtml(it.stockCode)}</div>
          </div>
          <input type="checkbox" ${selected ? 'checked' : ''} aria-label="Select ${escHtml(it.code)} for printing" style="width:18px;height:18px;accent-color:var(--accent);flex-shrink:0;" />
        </div>
        <div class="barcode-svg-box">
          ${renderBarcodeSvg(it.code, 42)}
          <div class="barcode-svg-text mono">${escHtml(it.code)}</div>
        </div>
        <div class="barcode-card-foot">
          <span class="mono">${escHtml(it.grnRef !== '-' ? it.grnRef : it.location)}</span>
          <button type="button" class="btn" style="padding:5px 10px;font-size:11.5px;">Print Sticker</button>
        </div>
      `;
      card.querySelector('input[type="checkbox"]').onchange = (e) => {
        if (e.target.checked) state.grn.selectedBarcodes.add(it.key);
        else state.grn.selectedBarcodes.delete(it.key);
        renderBarcodeStudioPanel();
      };
      card.querySelector('button').onclick = () => openStickerSheetPreview([it]);
      grid.appendChild(card);
    });
    container.appendChild(grid);

    const footer = document.createElement('div');
    footer.className = 'grid-footer';
    footer.innerHTML = `<span class="mono">Showing ${Math.min(visible.length, 120)} of ${visible.length} labels</span><span>Code 128B Standard Traceability</span>`;
    container.appendChild(footer);
  }

  async function syncMissingBarcodesToSheet(codeToUse) {
    const mst = state.cache['Master Inventory'];
    if (!mst) return;
    const iBc = mst.headers.indexOf('Bar Code');
    const iSc = mst.headers.indexOf('Stock Code');
    const iSr = mst.headers.indexOf('Sr.No');
    const items = buildBarcodeItems().filter((it) => !it.hasBarcode);
    if (items.length === 0) {
      state.grn.toast = 'All Master Inventory rows already have Bar Codes assigned.';
      renderGrnStudio();
      return;
    }

    const updates = items.map((it) => {
      const cells = it.rawRow.cells.slice();
      if (iBc >= 0) cells[iBc] = it.code;
      if (iSc >= 0 && (!cells[iSc] || cells[iSc].trim() === '-')) cells[iSc] = it.stockCode;
      if (iSr >= 0 && !cells[iSr].trim()) cells[iSr] = String(it.rowNumber);
      return { row: it.rowNumber, values: cells };
    });

    state.grn.syncing = true;
    state.grn.error = null;
    const progWrap = $('barcodeProgressWrap');
    const progFill = $('barcodeProgressFill');
    const progPct = $('barcodeProgressPct');
    const progLbl = $('barcodeProgressLabel');
    progWrap.classList.remove('hidden');
    progFill.style.width = '5%';
    progPct.textContent = '0%';
    progLbl.textContent = 'Syncing ' + updates.length + ' Master Inventory barcodes...';
    renderGrnStudio();

    try {
      let useFallback = false;
      let done = 0;
      const chunkSize = 25;
      for (let i = 0; i < updates.length; i += chunkSize) {
        const chunk = updates.slice(i, i + chunkSize);
        if (!useFallback) {
          try {
            await postGas({ action: 'batchUpdate', sheet: 'Master Inventory', updates: chunk, passcode: codeToUse });
            done += chunk.length;
          } catch (err) {
            if (/unknown action/i.test(String(err.message || err))) useFallback = true;
            else throw err;
          }
        }
        if (useFallback) {
          for (let j = 0; j < chunk.length; j += 4) {
            const sub = chunk.slice(j, j + 4);
            await Promise.all(sub.map((u) => postGas({ action: 'update', sheet: 'Master Inventory', row: u.row, values: u.values, passcode: codeToUse })));
            done += sub.length;
            const pct = Math.round((done / updates.length) * 100);
            progFill.style.width = pct + '%';
            progPct.textContent = pct + '%';
            progLbl.textContent = `Updated ${done} / ${updates.length} barcodes...`;
          }
        } else {
          const pct = Math.round((done / updates.length) * 100);
          progFill.style.width = pct + '%';
          progPct.textContent = pct + '%';
          progLbl.textContent = `Updated ${done} / ${updates.length} barcodes...`;
        }
      }
      state.passcode = codeToUse;
      try { sessionStorage.setItem('pc', codeToUse); } catch {}
      updatePasscodeUi();
      delete state.cache['Master Inventory'];
      await ensureSheetsLoaded(['Master Inventory']);
      state.grn.toast = `Generated and synced ${updates.length} traceability barcodes to Master Inventory.`;
      showToast(state.grn.toast);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/passcode/i.test(msg)) {
        state.passcode = '';
        try { sessionStorage.removeItem('pc'); } catch {}
        updatePasscodeUi();
        state.pendingAction = 'syncBarcodes';
        openPasscodeModal(msg);
      } else {
        state.grn.error = 'Barcode sync failed: ' + msg;
      }
    } finally {
      state.grn.syncing = false;
      progWrap.classList.add('hidden');
      renderGrnStudio();
    }
  }

  function openGrnSlipPreview(grnNo, precomputedItems) {
    const items = (precomputedItems || buildGrnPreviewPlan().items).filter((it) => it.grnNo === grnNo);
    if (items.length === 0) return;
    const head = items[0];
    const co = state.config.company;

    const rowsHtml = items.map((it, idx) => `
      <tr>
        <td class="mono">${idx + 1}</td>
        <td class="mono">${escHtml(it.itemCode || '-')}</td>
        <td>${escHtml(it.description)}</td>
        <td class="mono">${escHtml(it.qty || '-')} ${escHtml(it.unit || '')}</td>
        <td>${escHtml(it.purpose)}</td>
        <td>${escHtml(it.avlVerified || '-')}</td>
        <td><strong>${escHtml(it.iqcStatus || 'Pending IQC')}</strong></td>
      </tr>
    `).join('');

    const html = `
      <div class="grn-sheet">
        <div class="grn-sheet-head">
          <div class="grn-sheet-brand">
            <img src="/assets/smd-logo.png" alt="Sastha Medistek Logo" />
            <div>
              <h3>${escHtml(co.legalName)}</h3>
              <p>${escHtml(co.tagline)}<br />${escHtml(co.address)}</p>
            </div>
          </div>
          <div class="grn-sheet-right">
            <img class="arramex-print-logo" src="/assets/arramex-logo.png" alt="ArrameX Logo" />
            <div style="font-size:13px;font-weight:700;color:#0b6e6e;">ISO 13485 GOODS RECEIPT NOTE (GRN)</div>
            <div class="grn-sheet-barcode">${renderBarcodeSvg(grnNo, 34)}</div>
            <div class="mono" style="font-size:12px;font-weight:700;">${escHtml(grnNo)}</div>
          </div>
        </div>

        <div class="grn-sheet-meta">
          <div><strong>GRN Number</strong><span class="mono">${escHtml(grnNo)}</span></div>
          <div><strong>Receipt Date</strong><span class="mono">${escHtml(head.receiptDate || '-')}</span></div>
          <div><strong>Vendor Name</strong><span>${escHtml(head.vendorName)}</span></div>
          <div><strong>Vendor GSTIN</strong><span class="mono">${escHtml(head.vendorGstin)}</span></div>
          <div><strong>Vendor Invoice / Bill No.</strong><span class="mono">${escHtml(head.invoiceNo)}</span></div>
          <div><strong>Invoice Date</strong><span class="mono">${escHtml(head.invoiceDate)}</span></div>
        </div>

        <table class="grn-sheet-tbl">
          <thead>
            <tr>
              <th>#</th>
              <th>Item Code</th>
              <th>Item Description</th>
              <th>Qty / UOM</th>
              <th>Purpose</th>
              <th>AVL</th>
              <th>IQC Status</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>

        <div class="grn-sign-grid">
          <div><div class="grn-sign-box">Received By (Stores)</div></div>
          <div><div class="grn-sign-box">Incoming QC (IQC) Inspector</div></div>
          <div><div class="grn-sign-box">QA Release Approval</div></div>
        </div>
      </div>
    `;

    $('printPreviewTitle').textContent = 'GRN Voucher · ' + grnNo;
    $('printPreviewSubtitle').textContent = head.vendorName + ' · Invoice ' + head.invoiceNo;
    $('printPreviewBody').innerHTML = html;
    $('printStage').innerHTML = html;
    $('printPreviewBackdrop').classList.remove('hidden');
  }

  function openStickerSheetPreview(labelItems) {
    if (!labelItems || labelItems.length === 0) return;
    const html = '<div class="sticker-sheet">' + labelItems.map((it) => `
      <div class="sticker-card">
        <div class="sticker-head">
          <div class="sticker-head-left">
            <img src="/assets/smd-logo.png" alt="SMD" />
            <span>SASTHA MEDISTEK</span>
          </div>
          <img class="sticker-arramex" src="/assets/arramex-logo.png" alt="ArrameX" />
        </div>
        <div class="sticker-item-name">${escHtml(it.name)}</div>
        <div class="sticker-code-svg">
          ${renderBarcodeSvg(it.code, 38)}
          <div class="mono" style="font-size:10.5px;font-weight:700;margin-top:2px;">${escHtml(it.code)}</div>
        </div>
        <div class="sticker-meta mono">
          <span>Code: ${escHtml(it.itemCode)}</span>
          <span>Stock: ${escHtml(it.stockCode)}</span>
          <span>GRN: ${escHtml(it.grnRef)}</span>
          <span>Loc: ${escHtml(it.location)}</span>
        </div>
      </div>
    `).join('') + '</div>';

    $('printPreviewTitle').textContent = 'Traceability Barcode Sticker Sheet';
    $('printPreviewSubtitle').textContent = labelItems.length + ' label' + (labelItems.length === 1 ? '' : 's') + ' ready to print';
    $('printPreviewBody').innerHTML = html;
    $('printStage').innerHTML = html;
    $('printPreviewBackdrop').classList.remove('hidden');
  }

  function triggerStagePrint() {
    document.body.classList.add('printing-stage');
    const cleanup = () => {
      document.body.classList.remove('printing-stage');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 1200);
  }

  // =========================================================================
  // ISO 13485 ALERTS & AUTO STOCK FLOW (INWARD -> MASTER -> OUTWARD)
  // =========================================================================
  function getApprovedInwardReadyForMaster() {
    const inw = state.cache['Inward Register'];
    const mst = state.cache['Master Inventory'];
    if (!inw || !mst) return [];
    const iCol = (n) => inw.headers.indexOf(n);
    const mCol = (n) => mst.headers.indexOf(n);

    const existingKeys = new Set();
    let maxSr = 0;
    const usedBarcodes = new Set();
    const mSr = mCol('Sr.No'), mGrn = mCol('GRN Ref'), mIc = mCol('Item Code'), mBc = mCol('Bar Code');
    mst.rows.forEach((r) => {
      const sr = mSr >= 0 ? parseInt(String(r.cells[mSr] || '0').replace(/[^0-9]/g, ''), 10) || 0 : 0;
      if (sr > maxSr) maxSr = sr;
      const grn = mGrn >= 0 ? (r.cells[mGrn] || '').trim().toUpperCase() : '';
      const ic = mIc >= 0 ? (r.cells[mIc] || '').trim().toUpperCase() : '';
      const bc = mBc >= 0 ? (r.cells[mBc] || '').trim().toUpperCase() : '';
      if (grn && grn !== '-' && ic && ic !== '-') existingKeys.add(grn + '|' + ic);
      if (bc && bc !== '-') usedBarcodes.add(bc);
    });

    const ready = [];
    const iPur = iCol('Bill purpose'), iIqc = iCol('IQC Status'), iGrn = iCol('GRN No.'),
          iIc = iCol('Item Code'), iDesc = iCol('Item Description'), iQty = iCol('Quantity'),
          iUnit = iCol('Unit'), iHsn = iCol('HSN / SAC'), iVnd = iCol('Vendor Name'),
          iBatch = iCol('Supplier Batch / Serial No.'), iRev = iCol('Drawing / Spec Rev'),
          iExp = iCol('Expiry / Cal Due Date');

    inw.rows.forEach((r) => {
      const pur = iPur >= 0 ? (r.cells[iPur] || '').trim() : '';
      if (isExpensePurpose(pur)) return;
      const iqc = iIqc >= 0 ? (r.cells[iIqc] || '').trim() : '';
      if (!/^approved$/i.test(iqc)) return;
      const grn = iGrn >= 0 ? (r.cells[iGrn] || '').trim() : '';
      const ic = iIc >= 0 ? (r.cells[iIc] || '').trim() : '';
      const desc = iDesc >= 0 ? (r.cells[iDesc] || '').trim() : '';
      if (!grn || grn === '-' || !ic || ic === '-' || !desc) return;
      const k = grn.toUpperCase() + '|' + ic.toUpperCase();
      if (existingKeys.has(k)) return;
      existingKeys.add(k);

      const sr = ++maxSr;
      const srPad = String(sr).padStart(4, '0');
      const icTok = cleanCodeToken(ic);
      const stockCode = 'SMD/' + ic + '/' + srPad;
      let barCode = 'SMD-' + icTok.slice(0, 12) + '-' + srPad;
      let bump = 1;
      while (usedBarcodes.has(barCode.toUpperCase())) {
        barCode = 'SMD-' + icTok.slice(0, 10) + '-' + srPad + '-' + (bump++);
      }
      usedBarcodes.add(barCode.toUpperCase());

      const qtyNum = parseNumeric(iQty >= 0 ? r.cells[iQty] : '1') || 1;
      const newRow = mst.headers.map(() => '');
      const setM = (name, val) => { const idx = mCol(name); if (idx >= 0) newRow[idx] = val; };
      setM('Sr.No', String(sr));
      setM('Item Code', ic);
      setM('Item Name', desc);
      setM('Category', pur === 'Tools' ? 'Tools' : 'Components');
      setM('HSN / SAC Code', iHsn >= 0 ? (r.cells[iHsn] || '-') : '-');
      setM('UOM', iUnit >= 0 ? (r.cells[iUnit] || 'Nos') : 'Nos');
      setM('Primary Vendor', iVnd >= 0 ? (r.cells[iVnd] || '-') : '-');
      setM('Stock Code', stockCode);
      setM('Bar Code', barCode);
      setM('Stock Location', 'Main Store');
      setM('Inward', String(qtyNum));
      setM('Outward', '0');
      setM('Available Stock', String(qtyNum));
      setM('Stock Status', qtyNum > 0 ? 'IN' : 'OUT');
      setM('Working Condition', 'Working');
      setM('GRN Ref', grn);
      setM('Supplier Batch / Serial No.', iBatch >= 0 ? (r.cells[iBatch] || '-') : '-');
      setM('Drawing / FW Rev', iRev >= 0 ? (r.cells[iRev] || '-') : '-');
      setM('QA Release Status', 'Released');
      setM('Expiry / Cal Due Date', iExp >= 0 ? (r.cells[iExp] || '') : '');
      setM('Remarks', 'Auto-promoted from Inward ' + grn);

      ready.push({
        inwardRow: r.rowNumber,
        grn,
        itemCode: ic,
        desc,
        qty: qtyNum,
        unit: iUnit >= 0 ? (r.cells[iUnit] || 'Nos') : 'Nos',
        vendor: iVnd >= 0 ? (r.cells[iVnd] || '') : '',
        masterValues: newRow
      });
    });

    return ready;
  }

  async function promoteAllApprovedToMaster(codeToUse) {
    await ensureSheetsLoaded(['Inward Register', 'Master Inventory']);
    const ready = getApprovedInwardReadyForMaster();
    if (ready.length === 0) {
      showToast('All IQC-Approved Stock/Tools items are already in Master Inventory.');
      return 0;
    }

    if (!state.online || codeToUse === '__OFFLINE__') {
      for (const item of ready) {
        await idbQueueOutbox({
          type: 'gasPost',
          label: 'Promote ' + item.itemCode + ' (' + item.grn + ') to Master Inventory',
          payload: { action: 'append', sheet: 'Master Inventory', values: item.masterValues }
        });
      }
      showToast('Queued ' + ready.length + ' Master Inventory promotion(s) for sync.');
      return ready.length;
    }

    try {
      let promoted = 0;
      try {
        const res = await postGas({ action: 'promoteInward', passcode: codeToUse });
        promoted = Number(res.promotedCount) || ready.length;
      } catch (err) {
        if (/unknown action/i.test(String(err.message || err))) {
          for (const item of ready) {
            await postGas({ action: 'append', sheet: 'Master Inventory', values: item.masterValues, passcode: codeToUse });
            promoted++;
          }
        } else {
          throw err;
        }
      }
      state.passcode = codeToUse;
      try { sessionStorage.setItem('pc', codeToUse); } catch {}
      updatePasscodeUi();
      await ensureSheetsLoaded(['Inward Register', 'Master Inventory'], true);
      renderAll();
      showToast('Promoted ' + promoted + ' approved inward item(s) to Master Inventory.');
      return promoted;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/passcode/i.test(msg)) {
        state.passcode = '';
        try { sessionStorage.removeItem('pc'); } catch {}
        updatePasscodeUi();
        state.pendingCallback = (c) => promoteAllApprovedToMaster(c);
        openPasscodeModal(msg);
      } else {
        showToast('Promotion failed: ' + msg);
      }
      return 0;
    }
  }

  function computeIsoAlerts() {
    const alerts = [];
    const now = new Date();
    const todayMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const dayMs = 24 * 60 * 60 * 1000;

    // 1. Approved Inward ready for Master Stock + Pending IQC
    const inw = state.cache['Inward Register'];
    if (inw) {
      const readyMaster = getApprovedInwardReadyForMaster();
      readyMaster.forEach((it) => {
        alerts.push({
          cat: 'iqc',
          severity: 'ok',
          tag: 'READY FOR MASTER',
          title: it.itemCode + ' · ' + it.desc,
          sub: 'GRN ' + it.grn + ' · Qty ' + it.qty + ' ' + it.unit + ' · IQC Approved (not yet in Master Inventory)',
          actionLabel: 'Promote to Master',
          onAction: () => runWithPasscode((c) => promoteAllApprovedToMaster(c))
        });
      });

      const iCol = (n) => inw.headers.indexOf(n);
      const iPur = iCol('Bill purpose'), iIqc = iCol('IQC Status'), iGrn = iCol('GRN No.'),
            iIc = iCol('Item Code'), iDesc = iCol('Item Description'), iInv = iCol('Invoice No'),
            iVnd = iCol('Vendor Name'), iExp = iCol('Expiry / Cal Due Date');

      inw.rows.forEach((r) => {
        const pur = iPur >= 0 ? (r.cells[iPur] || '').trim() : '';
        const iqc = iIqc >= 0 ? (r.cells[iIqc] || '').trim() : '';
        const desc = iDesc >= 0 ? (r.cells[iDesc] || '').trim() : '';
        const ic = iIc >= 0 ? (r.cells[iIc] || '').trim() : '';
        const grn = iGrn >= 0 ? (r.cells[iGrn] || '').trim() : '';
        const inv = iInv >= 0 ? (r.cells[iInv] || '').trim() : '';
        const vnd = iVnd >= 0 ? (r.cells[iVnd] || '').trim() : '';

        if (!isExpensePurpose(pur) && (!iqc || iqc === '-' || /pending|quarantine/i.test(iqc))) {
          alerts.push({
            cat: 'iqc',
            severity: /quarantine/i.test(iqc) ? 'danger' : 'warn',
            tag: /quarantine/i.test(iqc) ? 'QUARANTINE' : 'PENDING IQC',
            title: (ic && ic !== '-' ? ic + ' · ' : '') + (desc || inv || 'Inward Row ' + r.rowNumber),
            sub: [grn && grn !== '-' ? grn : 'No GRN', vnd, 'Inv ' + (inv || '-')].filter(Boolean).join(' · '),
            actionLabel: 'Inspect / Release',
            onAction: () => openScanActionModal(ic && ic !== '-' ? ic : grn && grn !== '-' ? grn : desc, 'iqc', { inwardRow: r })
          });
        }

        const expRaw = iExp >= 0 ? (r.cells[iExp] || '').trim() : '';
        const expDate = parseDateSafe(expRaw);
        if (expDate) {
          const daysLeft = Math.ceil((expDate.getTime() - todayMs) / dayMs);
          if (daysLeft <= 30) {
            alerts.push({
              cat: 'cal',
              severity: daysLeft < 0 ? 'danger' : 'warn',
              tag: daysLeft < 0 ? 'EXPIRED' : 'EXPIRING ' + daysLeft + 'D',
              title: (ic || 'Inward') + ' · ' + desc,
              sub: 'Inward Cal/Expiry: ' + expRaw + ' · ' + (grn || inv),
              actionLabel: 'Open Record',
              onAction: () => {
                const idx = state.config.tabs.findIndex((t) => t.id === 'Inward Register');
                if (idx >= 0) {
                  selectTab(idx);
                  state.searchQuery = ic || inv;
                  $('searchInput').value = state.searchQuery;
                  renderAll();
                }
              }
            });
          }
        }
      });
    }

    // 2. Low / Out of Stock (ROP)
    const rop = state.cache['Stock Summary & ROP'];
    if (rop) {
      const col = (n) => rop.headers.indexOf(n);
      const iIc = col('Item Code'), iName = col('Item Name'), iIn = col('Total In Stock (IN)'),
            iMin = col('Min Reorder Level (ROP)'), iVar = col('Variance vs ROP'),
            iSt = col('Reorder Status'), iVnd = col('Primary Vendor');
      rop.rows.forEach((r) => {
        const st = iSt >= 0 ? (r.cells[iSt] || '').trim().toUpperCase() : '';
        if (!st.includes('OUT OF STOCK') && !st.includes('LOW STOCK')) return;
        const ic = iIc >= 0 ? r.cells[iIc] : '';
        const name = iName >= 0 ? r.cells[iName] : ic;
        alerts.push({
          cat: 'rop',
          severity: st.includes('OUT OF STOCK') ? 'danger' : 'warn',
          tag: st.includes('OUT OF STOCK') ? 'OUT OF STOCK' : 'LOW STOCK',
          title: ic + ' · ' + name,
          sub: 'Stock: ' + (iIn >= 0 ? r.cells[iIn] : '0') + ' · ROP: ' + (iMin >= 0 ? r.cells[iMin] : '0') + ' · Variance: ' + (iVar >= 0 ? r.cells[iVar] : '0') + ' · Vendor: ' + (iVnd >= 0 ? r.cells[iVnd] || '-' : '-'),
          actionLabel: 'New Inward Bill',
          onAction: () => openBillEntryModal(name, iVnd >= 0 ? r.cells[iVnd] : '')
        });
      });
    }

    // 3. Master Inventory Calibration / Expiry & AVL Re-evaluation
    const mst = state.cache['Master Inventory'];
    if (mst) {
      const col = (n) => mst.headers.indexOf(n);
      const iIc = col('Item Code'), iName = col('Item Name'), iSc = col('Stock Code'), iExp = col('Expiry / Cal Due Date');
      mst.rows.forEach((r) => {
        const raw = iExp >= 0 ? (r.cells[iExp] || '').trim() : '';
        const d = parseDateSafe(raw);
        if (!d) return;
        const daysLeft = Math.ceil((d.getTime() - todayMs) / dayMs);
        if (daysLeft <= 30) {
          const ic = iIc >= 0 ? r.cells[iIc] : '';
          const sc = iSc >= 0 ? r.cells[iSc] : '';
          alerts.push({
            cat: 'cal',
            severity: daysLeft < 0 ? 'danger' : 'warn',
            tag: daysLeft < 0 ? 'CAL OVERDUE' : 'CAL DUE ' + daysLeft + 'D',
            title: (ic || sc) + ' · ' + (iName >= 0 ? r.cells[iName] : ''),
            sub: 'Stock Code: ' + (sc || '-') + ' · Due Date: ' + raw,
            actionLabel: 'Trace Item',
            onAction: () => openScanActionModal(sc || ic, 'timeline')
          });
        }
      });
    }

    const avl = state.cache['Approved Vendor List (AVL)'];
    if (avl) {
      const col = (n) => avl.headers.indexOf(n);
      const iId = col('Vendor ID'), iNm = col('Vendor Name'), iSt = col('AVL Status'), iNext = col('Next Re-eval Date');
      avl.rows.forEach((r) => {
        const st = iSt >= 0 ? (r.cells[iSt] || '').trim() : '';
        const raw = iNext >= 0 ? (r.cells[iNext] || '').trim() : '';
        const d = parseDateSafe(raw);
        const daysLeft = d ? Math.ceil((d.getTime() - todayMs) / dayMs) : null;
        if (/pending/i.test(st)) {
          alerts.push({
            cat: 'cal',
            severity: 'warn',
            tag: 'AVL PENDING',
            title: (iId >= 0 ? r.cells[iId] + ' · ' : '') + (iNm >= 0 ? r.cells[iNm] : ''),
            sub: 'Supplier awaiting ISO 13485 AVL qualification review',
            actionLabel: 'Review AVL',
            onAction: () => {
              const idx = state.config.tabs.findIndex((t) => t.id === 'Approved Vendor List (AVL)');
              if (idx >= 0) {
                selectTab(idx);
                state.searchQuery = iNm >= 0 ? r.cells[iNm] : '';
                $('searchInput').value = state.searchQuery;
                renderAll();
              }
            }
          });
        } else if (daysLeft !== null && daysLeft <= 30) {
          alerts.push({
            cat: 'cal',
            severity: daysLeft < 0 ? 'danger' : 'warn',
            tag: daysLeft < 0 ? 'AVL AUDIT OVERDUE' : 'AVL AUDIT ' + daysLeft + 'D',
            title: (iId >= 0 ? r.cells[iId] + ' · ' : '') + (iNm >= 0 ? r.cells[iNm] : ''),
            sub: 'Next Re-eval Date: ' + raw,
            actionLabel: 'Open AVL',
            onAction: () => {
              const idx = state.config.tabs.findIndex((t) => t.id === 'Approved Vendor List (AVL)');
              if (idx >= 0) selectTab(idx);
            }
          });
        }
      });
    }

    // 4. Pending Returnable Gate Passes (Document Log)
    const dlog = state.cache['Document Log'];
    if (dlog) {
      const hLow = dlog.headers.map((x) => x.toLowerCase().trim());
      const findColIdx = (exactTerms, includesTerms) => {
        const exact = hLow.findIndex((x) => exactTerms.includes(x));
        if (exact >= 0) return exact;
        return hLow.findIndex((x) => includesTerms.some((t) => x.includes(t)));
      };
      const iDocNo = findColIdx(['doc no.', 'doc no', 'voucher no.', 'voucher'], ['doc no', 'voucher', 'number']);
      const iType = findColIdx(['doc type', 'type'], ['doc type', 'gate pass', 'type', 'category', 'nature']);
      const iParty = findColIdx(['party name', 'party / customer name', 'customer name', 'vendor name'], ['party', 'vendor', 'customer', 'hospital']);
      const iItems = findColIdx(['items & serial / batch summary', 'items summary'], ['item', 'description', 'summary']);
      const iDue = findColIdx(['expected return / valid date', 'due / return date'], ['expected return', 'valid date', 'due']);
      const iStatus = findColIdx(['document status', 'status'], ['document status', 'status', 'state']);
      const iActualRet = (() => {
        const exact = hLow.findIndex((x) => x === 'actual return date' || x === 'return date');
        if (exact >= 0) return exact;
        return hLow.findIndex((x) => x.includes('actual') && x.includes('return'));
      })();

      dlog.rows.forEach((r) => {
        const typeStr = iType >= 0 ? (r.cells[iType] || '').trim() : r.cells.join(' ');
        if (!/rgp|returnable/i.test(typeStr)) return;
        const statusStr = iStatus >= 0 ? (r.cells[iStatus] || '').trim() : '';
        const actualRetStr = iActualRet >= 0 ? (r.cells[iActualRet] || '').trim() : '';
        if (/returned|closed|completed|received back/i.test(statusStr) || actualRetStr !== '') return;

        const docNo = (iDocNo >= 0 ? (r.cells[iDocNo] || '').trim() : '') || ('Row ' + r.rowNumber);
        const party = iParty >= 0 ? (r.cells[iParty] || '').trim() : '';
        const itemSummary = iItems >= 0 ? (r.cells[iItems] || '').trim() : '';
        const due = iDue >= 0 ? (r.cells[iDue] || '').trim() : '';
        const isSaving = state.alerts.rgpReturningRows.has(r.rowNumber);
        const isQueued = Boolean(r._queuedReturn);
        const docLabel = docNo + (itemSummary ? ' · ' + itemSummary.slice(0, 48) : ' · Row ' + r.rowNumber);

        alerts.push({
          cat: 'rgp',
          severity: isQueued ? 'ok' : 'warn',
          tag: isQueued ? 'RETURN QUEUED' : 'RGP PENDING RETURN',
          title: docNo + (party ? ' · ' + party : ''),
          sub: [
            itemSummary ? 'Item: ' + itemSummary : '',
            'Row ' + r.rowNumber,
            due ? 'Due: ' + due : '',
            statusStr ? 'Status: ' + statusStr : 'Open'
          ].filter(Boolean).join(' · '),
          actionLabel: isSaving ? 'Saving…' : (isQueued ? 'Queued (Offline)' : 'Mark Returned'),
          actionDisabled: isSaving || isQueued,
          onAction: () => markRgpReturned(r, { statusColIdx: iStatus, actualRetColIdx: iActualRet }, docLabel)
        });
      });
    }

    return alerts;
  }

  function markRgpReturned(row, cols, docLabel) {
    const dlog = state.cache['Document Log'];
    if (!dlog || !row) return;
    if (state.alerts.rgpReturningRows.has(row.rowNumber)) return;

    const statusColIdx = typeof cols === 'number' ? cols : (cols && typeof cols.statusColIdx === 'number' ? cols.statusColIdx : -1);
    const actualRetColIdx = cols && typeof cols === 'object' && typeof cols.actualRetColIdx === 'number' ? cols.actualRetColIdx : -1;
    const targetStatusIdx = statusColIdx >= 0 ? statusColIdx : dlog.headers.length - 1;
    const today = formatIsoDate(new Date());

    const totalLen = Math.max(dlog.headers.length, targetStatusIdx + 1, actualRetColIdx >= 0 ? actualRetColIdx + 1 : 0);
    const nextCells = Array.from({ length: totalLen }, (_, i) => (row.cells[i] == null ? '' : String(row.cells[i])));
    nextCells[targetStatusIdx] = 'Returned / Closed';
    if (actualRetColIdx >= 0 && actualRetColIdx !== targetStatusIdx) {
      nextCells[actualRetColIdx] = today;
    }

    const label = docLabel || ('Row ' + row.rowNumber);

    const exec = async (codeToUse) => {
      if (state.alerts.rgpReturningRows.has(row.rowNumber)) return;
      const payload = { action: 'update', sheet: 'Document Log', row: Number(row.rowNumber), values: nextCells, passcode: codeToUse };

      if (!state.online || codeToUse === '__OFFLINE__') {
        await idbQueueOutbox({ type: 'gasPost', label: 'Mark RGP Returned · ' + label, payload });
        row._queuedReturn = true;
        await refreshOfflineStatusUi();
        renderAll();
        showToast('Queued RGP return for ' + label + ' in offline outbox.');
        return;
      }

      state.alerts.rgpReturningRows.add(row.rowNumber);
      if (state.activeView === 'alerts') renderAlertsView();

      try {
        await postGas(payload);
        state.passcode = codeToUse;
        try { sessionStorage.setItem('pc', codeToUse); } catch {}
        updatePasscodeUi();

        // Optimistically update local cache & IndexedDB so the UI responds immediately
        const freshCache = state.cache['Document Log'];
        if (freshCache && Array.isArray(freshCache.rows)) {
          const cachedRow = freshCache.rows.find((x) => x.rowNumber === row.rowNumber);
          if (cachedRow) {
            cachedRow.cells = nextCells.slice(0, freshCache.headers.length);
            delete cachedRow._queuedReturn;
          }
          await idbSaveSheet('Document Log', freshCache);
        }

        state.alerts.rgpReturningRows.delete(row.rowNumber);
        renderAll();
        showToast('Marked ' + label + ' as Returned / Closed (' + today + ').');

        // Re-sync live sheet in background to confirm
        ensureSheetsLoaded(['Document Log'], true).then(() => {
          if (state.activeView === 'alerts') renderAlertsView();
        }).catch(() => {});
      } catch (err) {
        state.alerts.rgpReturningRows.delete(row.rowNumber);
        if (state.activeView === 'alerts') renderAlertsView();
        const msg = err instanceof Error ? err.message : String(err);
        if (/passcode/i.test(msg)) {
          state.passcode = '';
          try { sessionStorage.removeItem('pc'); } catch {}
          updatePasscodeUi();
          state.pendingCallback = (c) => exec(c);
          openPasscodeModal(msg);
        } else {
          showToast('Could not update RGP: ' + msg);
        }
      }
    };
    runWithPasscode(exec);
  }

  function renderAlertsView() {
    const all = computeIsoAlerts();
    const readyCount = getApprovedInwardReadyForMaster().length;
    const iqcCount = all.filter((a) => a.cat === 'iqc').length;
    const ropCount = all.filter((a) => a.cat === 'rop').length;
    const calRgpCount = all.filter((a) => a.cat === 'cal' || a.cat === 'rgp').length;

    const kpi = $('alertsKpiStrip');
    kpi.textContent = '';
    [
      { label: 'Total Active Alerts', value: String(all.length), sub: 'Across all ISO registers', tone: all.length > 0 ? 'warning' : 'positive' },
      { label: 'IQC & Master Queue', value: String(iqcCount), sub: readyCount + ' ready for Master Stock', tone: iqcCount > 0 ? 'warning' : 'positive' },
      { label: 'Low / Out of Stock', value: String(ropCount), sub: 'Below ROP threshold', tone: ropCount > 0 ? 'danger' : 'positive' },
      { label: 'Cal / AVL / RGP', value: String(calRgpCount), sub: 'Due in 30d or pending return', tone: calRgpCount > 0 ? 'warning' : 'positive' }
    ].forEach((m) => {
      const cell = document.createElement('div');
      cell.className = 'kpi-cell';
      cell.innerHTML = `<p class="kpi-label">${escHtml(m.label)}</p><p class="kpi-value mono ${m.tone ? 'tone-' + m.tone : ''}">${escHtml(m.value)}</p><p class="kpi-sub">${escHtml(m.sub)}</p>`;
      kpi.appendChild(cell);
    });

    $('alertsPromoteBtn').disabled = readyCount === 0;
    $('alertsPromoteBtn').textContent = readyCount > 0 ? `Promote Approved to Master (${readyCount})` : 'Master Stock Up to Date';

    $('alertsFilterTabs').querySelectorAll('button[data-alert-cat]').forEach((b) => {
      b.classList.toggle('active', b.dataset.alertCat === state.alerts.cat);
    });

    const filtered = state.alerts.cat === 'all' ? all.slice() : all.filter((a) => a.cat === state.alerts.cat);
    if (state.alerts.cat === 'all') {
      const rank = (a) => {
        if (a.cat === 'rgp') return 0;
        if (a.tag === 'READY FOR MASTER') return 1;
        if (a.severity === 'danger') return 2;
        if (a.cat === 'cal') return 3;
        return 4;
      };
      filtered.sort((a, b) => rank(a) - rank(b));
    }
    const listWrap = $('alertsListContainer');
    listWrap.textContent = '';

    if (filtered.length === 0) {
      listWrap.innerHTML = '<div class="empty-state"><h3>No active alerts in this category</h3><p>All checked ISO 13485 thresholds, IQC gates, calibrations, and stock balances are nominal.</p></div>';
      return;
    }

    const limit = 200;
    const ul = document.createElement('div');
    ul.className = 'alert-list';
    filtered.slice(0, limit).forEach((al) => {
      const card = document.createElement('div');
      card.className = 'alert-card';

      const main = document.createElement('div');
      main.className = 'alert-card-main';
      main.innerHTML = `
        <div class="alert-card-title">
          <span class="alert-tag ${escHtml(al.severity)}">${escHtml(al.tag)}</span>
          <span>${escHtml(al.title)}</span>
        </div>
        <div class="alert-card-sub">${escHtml(al.sub)}</div>
      `;

      const actWrap = document.createElement('div');
      actWrap.className = 'alert-card-actions';
      if (al.onAction) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn';
        btn.textContent = al.actionLabel || 'Open';
        btn.disabled = Boolean(al.actionDisabled);
        btn.onclick = al.onAction;
        actWrap.appendChild(btn);
      }

      card.appendChild(main);
      card.appendChild(actWrap);
      ul.appendChild(card);
    });
    if (filtered.length > limit) {
      const note = document.createElement('div');
      note.className = 'alert-card';
      note.innerHTML = `<div class="alert-card-sub">Showing first ${limit} of ${filtered.length} alerts. Use the category tabs above to view specific registers.</div>`;
      ul.appendChild(note);
    }
    listWrap.appendChild(ul);
  }

  // =========================================================================
  // BILL-FIRST MULTI-LINE INWARD ENTRY + GEMINI AUTO-READ
  // =========================================================================
  function createEmptyBillLine(desc) {
    return {
      description: desc || '',
      hsnSac: '',
      quantity: '1',
      unit: 'Nos',
      rate: '',
      taxableValue: '',
      gstRate: '18',
      totalAmount: '',
      batchNo: '',
      drawingRev: '',
      expiryDate: ''
    };
  }

  function computePreviewGrnNumber(invNo, invDate, vendorName) {
    const plan = buildGrnPreviewPlan();
    const fy = getFiscalYearCode(invDate);
    const invNorm = cleanNormText(invNo);
    const vndNorm = cleanNormText(vendorName);
    if (invNorm && vndNorm) {
      const existing = plan.items.find(
        (it) => cleanNormText(it.invoiceNo) === invNorm && cleanNormText(it.vendorName) === vndNorm && it.grnNo
      );
      if (existing) return existing.grnNo + ' (Existing Bill)';
    }
    let maxSeq = 0;
    plan.items.forEach((it) => {
      const m = String(it.grnNo || '').match(/^GRN\/(\d{2}-\d{2})\/(\d+)$/i);
      if (m && m[1] === fy) maxSeq = Math.max(maxSeq, Number(m[2]));
    });
    return 'GRN/' + fy + '/' + String(maxSeq + 1).padStart(3, '0');
  }

  function refreshBillEntryGrnBadge() {
    if (!$('bePreviewGrnBadge')) return;
    $('bePreviewGrnBadge').textContent =
      'Next GRN: ' + computePreviewGrnNumber($('beInvNo').value, $('beInvDate').value, $('beVendorName').value);
  }

  function populateVendorDatalist() {
    const dl = $('beVendorDatalist');
    if (!dl) return;
    dl.textContent = '';
    const seen = new Set();
    const addOpt = (name) => {
      const clean = String(name || '').trim();
      if (!clean || clean === '-' || seen.has(clean.toLowerCase())) return;
      seen.add(clean.toLowerCase());
      const op = document.createElement('option');
      op.value = clean;
      dl.appendChild(op);
    };
    const avl = state.cache['Approved Vendor List (AVL)'];
    if (avl) {
      const iNm = avl.headers.indexOf('Vendor Name');
      if (iNm >= 0) avl.rows.forEach((r) => addOpt(r.cells[iNm]));
    }
    const inw = state.cache['Inward Register'];
    if (inw) {
      const iNm = inw.headers.indexOf('Vendor Name');
      if (iNm >= 0) inw.rows.forEach((r) => addOpt(r.cells[iNm]));
    }
  }

  function autofillVendorFromLookup(vendorName) {
    const target = cleanNormText(vendorName);
    if (!target) return;
    const avl = state.cache['Approved Vendor List (AVL)'];
    if (avl) {
      const iN = avl.headers.indexOf('Vendor Name'), iG = avl.headers.indexOf('Vendor GSTIN'),
            iC = avl.headers.indexOf('Contact Details'), iL = avl.headers.indexOf('Location');
      const match = avl.rows.find((r) => cleanNormText(r.cells[iN]) === target);
      if (match) {
        if (iG >= 0 && !$('beVendorGstin').value && match.cells[iG] !== '-') $('beVendorGstin').value = match.cells[iG] || '';
        if (iC >= 0 && !$('beVendorContact').value && match.cells[iC] !== '-') $('beVendorContact').value = match.cells[iC] || '';
        if (iL >= 0 && !$('beVendorLoc').value && match.cells[iL] !== '-') $('beVendorLoc').value = match.cells[iL] || '';
        return;
      }
    }
    const inw = state.cache['Inward Register'];
    if (inw) {
      const iN = inw.headers.indexOf('Vendor Name'), iG = inw.headers.indexOf('Vendor GSTIN'),
            iC = inw.headers.indexOf('Vendor Contact'), iL = inw.headers.indexOf('Vendor Location');
      const match = inw.rows.find((r) => cleanNormText(r.cells[iN]) === target);
      if (match) {
        if (iG >= 0 && !$('beVendorGstin').value && match.cells[iG] !== '-') $('beVendorGstin').value = match.cells[iG] || '';
        if (iC >= 0 && !$('beVendorContact').value && match.cells[iC] !== '-') $('beVendorContact').value = match.cells[iC] || '';
        if (iL >= 0 && !$('beVendorLoc').value && match.cells[iL] !== '-') $('beVendorLoc').value = match.cells[iL] || '';
      }
    }
  }

  function renderBillEntryItems() {
    const wrap = $('beItemsList');
    wrap.textContent = '';
    state.billEntry.items.forEach((it, idx) => {
      const card = document.createElement('div');
      card.className = 'be-line-card';
      card.innerHTML = `
        <div class="be-line-head">
          <span>Line Item #${idx + 1}</span>
          ${state.billEntry.items.length > 1 ? '<button type="button" class="btn" data-remove-line="' + idx + '" style="padding:3px 9px;font-size:11.5px;">Remove</button>' : ''}
        </div>
        <div class="be-line-grid">
          <div style="grid-column:1 / -1;">
            <label class="field-label">Item Description *</label>
            <input type="text" class="field-input" data-be-field="description" data-idx="${idx}" value="${escHtml(it.description)}" placeholder="Part name / specification" />
          </div>
          <div>
            <label class="field-label">Qty *</label>
            <input type="text" class="field-input mono" data-be-field="quantity" data-idx="${idx}" value="${escHtml(it.quantity)}" />
          </div>
          <div>
            <label class="field-label">Unit</label>
            <input type="text" class="field-input" data-be-field="unit" data-idx="${idx}" value="${escHtml(it.unit)}" placeholder="Nos" />
          </div>
          <div>
            <label class="field-label">HSN / SAC</label>
            <input type="text" class="field-input mono" data-be-field="hsnSac" data-idx="${idx}" value="${escHtml(it.hsnSac)}" />
          </div>
          <div>
            <label class="field-label">Rate</label>
            <input type="text" class="field-input mono" data-be-field="rate" data-idx="${idx}" value="${escHtml(it.rate)}" />
          </div>
          <div>
            <label class="field-label">Taxable Value</label>
            <input type="text" class="field-input mono" data-be-field="taxableValue" data-idx="${idx}" value="${escHtml(it.taxableValue)}" />
          </div>
          <div>
            <label class="field-label">GST %</label>
            <input type="text" class="field-input mono" data-be-field="gstRate" data-idx="${idx}" value="${escHtml(it.gstRate)}" />
          </div>
          <div>
            <label class="field-label">Line Total</label>
            <input type="text" class="field-input mono" data-be-field="totalAmount" data-idx="${idx}" value="${escHtml(it.totalAmount)}" />
          </div>
          <div>
            <label class="field-label">Batch / Serial No.</label>
            <input type="text" class="field-input mono" data-be-field="batchNo" data-idx="${idx}" value="${escHtml(it.batchNo)}" />
          </div>
          <div>
            <label class="field-label">Cal / Expiry Date</label>
            <input type="text" class="field-input mono" data-be-field="expiryDate" data-idx="${idx}" value="${escHtml(it.expiryDate)}" placeholder="YYYY-MM-DD" />
          </div>
        </div>
      `;
      card.querySelectorAll('[data-be-field]').forEach((inp) => {
        inp.addEventListener('input', (e) => {
          const field = e.target.dataset.beField;
          const i = Number(e.target.dataset.idx);
          state.billEntry.items[i][field] = e.target.value;
        });
      });
      const remBtn = card.querySelector('[data-remove-line]');
      if (remBtn) {
        remBtn.onclick = () => {
          state.billEntry.items.splice(idx, 1);
          renderBillEntryItems();
        };
      }
      wrap.appendChild(card);
    });
  }

  async function openBillEntryModal(prefillDesc, prefillVendor) {
    state.billEntry = {
      fileName: '',
      mimeType: '',
      base64: '',
      dataUrl: '',
      reading: false,
      saving: false,
      items: [createEmptyBillLine(prefillDesc || '')]
    };
    $('billEntryFileInput').value = '';
    $('billEntryFileName').textContent = '1. Attach Vendor Bill (PDF or Photo)';
    $('billEntryFileHint').textContent = 'Attached file is stored in Google Drive (with passcode) and can be auto-read into invoice & item fields below.';
    $('billEntryAutoReadBtn').disabled = true;
    $('billEntryAutoReadBtn').textContent = 'Auto-Read Bill';
    $('billEntryErrorBox').classList.add('hidden');
    $('billEntryOkBox').classList.add('hidden');

    $('beInvNo').value = '';
    $('beInvDate').value = formatIsoDate(new Date());
    $('bePurpose').value = 'Stock';
    $('beIqcStatus').value = 'Pending IQC';
    $('beVendorName').value = prefillVendor || '';
    $('beVendorGstin').value = '';
    $('beVendorContact').value = '';
    $('beVendorLoc').value = '';
    $('bePoNo').value = '';
    $('beBillUrl').value = '';

    renderBillEntryItems();
    $('billEntryBackdrop').classList.remove('hidden');

    await ensureSheetsLoaded(['Inward Register', 'Master Inventory', 'Approved Vendor List (AVL)']);
    populateVendorDatalist();
    if (prefillVendor) autofillVendorFromLookup(prefillVendor);
    refreshBillEntryGrnBadge();
  }

  function handleBillEntryFileChange(file) {
    if (!file) return;
    $('billEntryErrorBox').classList.add('hidden');
    $('billEntryOkBox').classList.add('hidden');
    if (file.size > 10 * 1024 * 1024) {
      $('billEntryErrorBox').textContent = 'Selected file exceeds 10 MB limit. Please upload a smaller PDF or compressed photo.';
      $('billEntryErrorBox').classList.remove('hidden');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
      state.billEntry.fileName = file.name;
      state.billEntry.mimeType = file.type || 'application/pdf';
      state.billEntry.base64 = base64;
      state.billEntry.dataUrl = dataUrl;
      $('billEntryFileName').textContent = 'Attached: ' + file.name + ' (' + Math.round(file.size / 1024) + ' KB)';
      $('billEntryFileHint').textContent = file.size > 6 * 1024 * 1024
        ? 'Note: File is over 6 MB for Google Apps Script Drive upload; you can still Auto-Read it and paste a Drive URL manually.'
        : 'Ready to Auto-Read invoice details or save directly to Google Drive & Inward Register.';
      $('billEntryAutoReadBtn').disabled = false;
    };
    reader.readAsDataURL(file);
  }

  async function autoReadBillFile() {
    if (!state.billEntry.base64) return;
    state.billEntry.reading = true;
    $('billEntryAutoReadBtn').disabled = true;
    $('billEntryAutoReadBtn').textContent = 'Reading Bill...';
    $('billEntryErrorBox').classList.add('hidden');
    $('billEntryOkBox').classList.add('hidden');

    try {
      const res = await fetch('/api/extract-bill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: state.billEntry.fileName,
          mimeType: state.billEntry.mimeType,
          base64: state.billEntry.base64
        })
      });
      const raw = await res.text();
      let json = null;
      try { json = JSON.parse(raw); } catch {}
      if (res.status === 413) {
        throw new Error('Bill file is too large for Vercel serverless limit (~4.5 MB). Upload a compressed photo or smaller PDF (under 3 MB).');
      }
      if (!res.ok || !json || !json.ok) {
        throw new Error((json && json.error) || ('Could not auto-read bill (HTTP ' + res.status + ').'));
      }
      const d = json.data || {};
      if (d.invoiceNo) $('beInvNo').value = d.invoiceNo;
      if (d.invoiceDate && /^\d{4}-\d{2}-\d{2}$/.test(d.invoiceDate)) $('beInvDate').value = d.invoiceDate;
      if (d.vendorName) $('beVendorName').value = d.vendorName;
      if (d.vendorGstin) $('beVendorGstin').value = d.vendorGstin;
      if (d.vendorContact) $('beVendorContact').value = d.vendorContact;
      if (d.vendorLocation) $('beVendorLoc').value = d.vendorLocation;
      if (d.poNo) $('bePoNo').value = d.poNo;
      if (d.billPurpose) {
        const opts = Array.from($('bePurpose').options).map((o) => o.value);
        if (opts.includes(d.billPurpose)) $('bePurpose').value = d.billPurpose;
      }
      if (Array.isArray(d.items) && d.items.length > 0) {
        state.billEntry.items = d.items.map((it) => ({
          description: it.description || '',
          hsnSac: it.hsnSac || '',
          quantity: it.quantity || '1',
          unit: it.unit || 'Nos',
          rate: it.rate || '',
          taxableValue: it.taxableValue || '',
          gstRate: it.gstRate || '18',
          totalAmount: it.totalAmount || '',
          batchNo: '',
          drawingRev: '',
          expiryDate: ''
        }));
      }
      autofillVendorFromLookup($('beVendorName').value);
      renderBillEntryItems();
      refreshBillEntryGrnBadge();
      $('billEntryOkBox').textContent = 'Extracted ' + state.billEntry.items.length + ' line item(s) from ' + state.billEntry.fileName + '. Review values below before saving.';
      $('billEntryOkBox').classList.remove('hidden');
    } catch (err) {
      $('billEntryErrorBox').textContent = err instanceof Error ? err.message : String(err);
      $('billEntryErrorBox').classList.remove('hidden');
    } finally {
      state.billEntry.reading = false;
      $('billEntryAutoReadBtn').disabled = !state.billEntry.base64;
      $('billEntryAutoReadBtn').textContent = 'Auto-Read Bill';
    }
  }

  function collectBillEntryPayload() {
    const invNo = $('beInvNo').value.trim();
    const invDate = $('beInvDate').value.trim();
    const vendorName = $('beVendorName').value.trim();
    const validItems = state.billEntry.items.filter((it) => (it.description || '').trim() !== '');
    if (!invNo || !invDate || !vendorName || validItems.length === 0) {
      throw new Error('Invoice No., Invoice Date, Vendor Name, and at least one Item Description are required.');
    }
    return {
      invNo,
      invDate,
      purpose: $('bePurpose').value,
      iqcStatus: $('beIqcStatus').value,
      vendorName,
      vendorGstin: $('beVendorGstin').value.trim().toUpperCase(),
      vendorContact: $('beVendorContact').value.trim(),
      vendorLoc: $('beVendorLoc').value.trim(),
      poNo: $('bePoNo').value.trim(),
      billUrl: $('beBillUrl').value.trim(),
      items: validItems,
      fileName: state.billEntry.fileName,
      mimeType: state.billEntry.mimeType,
      base64: state.billEntry.base64
    };
  }

  async function executeBillEntryPayload(payload, codeToUse) {
    await ensureSheetsLoaded(['Inward Register', 'Master Inventory', 'Approved Vendor List (AVL)']);
    const inw = state.cache['Inward Register'];
    if (!inw) throw new Error('Inward Register headers are unavailable.');

    const h = inw.headers;
    const col = (n) => h.indexOf(n);

    // Compute unified GRN and sequential Item Codes
    const plan = buildGrnPreviewPlan();
    const fy = getFiscalYearCode(payload.invDate);
    const invNorm = cleanNormText(payload.invNo);
    const vndNorm = cleanNormText(payload.vendorName);
    let grnNo = '';
    const existingBill = plan.items.find(
      (it) => cleanNormText(it.invoiceNo) === invNorm && cleanNormText(it.vendorName) === vndNorm && it.grnNo
    );
    if (existingBill) {
      grnNo = existingBill.grnNo;
    } else {
      let maxSeq = 0;
      plan.items.forEach((it) => {
        const m = String(it.grnNo || '').match(/^GRN\/(\d{2}-\d{2})\/(\d+)$/i);
        if (m && m[1] === fy) maxSeq = Math.max(maxSeq, Number(m[2]));
      });
      grnNo = 'GRN/' + fy + '/' + String(maxSeq + 1).padStart(3, '0');
    }

    const usedCodes = new Set();
    const prefixMax = { STK: 0, TLS: 0, MFG: 0, INF: 0, TRN: 0, OFC: 0, MAT: 0 };
    const masterByName = {};
    const mst = state.cache['Master Inventory'];
    if (mst) {
      const mC = mst.headers.indexOf('Item Code'), mN = mst.headers.indexOf('Item Name');
      mst.rows.forEach((r) => {
        const c = mC >= 0 ? (r.cells[mC] || '').trim() : '';
        const nm = mN >= 0 ? cleanNormText(r.cells[mN]) : '';
        if (c && c !== '-') usedCodes.add(c);
        if (nm && c && c !== '-') masterByName[nm] = c;
      });
    }
    inw.rows.forEach((r) => {
      const ic = col('Item Code') >= 0 ? (r.cells[col('Item Code')] || '').trim() : '';
      if (ic && ic !== '-') {
        usedCodes.add(ic);
        const pm = ic.match(/^([A-Z]{3})-(\d+)$/);
        if (pm && prefixMax[pm[1]] !== undefined) prefixMax[pm[1]] = Math.max(prefixMax[pm[1]], Number(pm[2]));
      }
    });

    // Check AVL Verified
    let avlVerified = isExpensePurpose(payload.purpose) ? 'N/A' : 'No';
    const avl = state.cache['Approved Vendor List (AVL)'];
    if (avl && !isExpensePurpose(payload.purpose)) {
      const aG = avl.headers.indexOf('Vendor GSTIN'), aN = avl.headers.indexOf('Vendor Name'), aS = avl.headers.indexOf('AVL Status');
      const avlHit = avl.rows.find((r) => {
        const g = aG >= 0 ? (r.cells[aG] || '').trim().toUpperCase() : '';
        const nm = aN >= 0 ? cleanNormText(r.cells[aN]) : '';
        return (payload.vendorGstin && g === payload.vendorGstin) || (nm && nm === vndNorm);
      });
      if (avlHit && /^(approved|conditional)$/i.test(avlHit.cells[aS] || '')) avlVerified = 'Yes';
    }

    let billUrl = payload.billUrl || '';
    let deferredUpload = false;
    if (!billUrl && payload.base64 && payload.base64.length <= 8.5 * 1024 * 1024) {
      try {
        const upRes = await postGas({
          action: 'uploadBill',
          sheet: 'Inward Register',
          fileName: payload.fileName,
          mimeType: payload.mimeType || 'application/pdf',
          base64: payload.base64,
          invoiceNo: payload.invNo,
          grnNo,
          vendorName: payload.vendorName,
          passcode: codeToUse
        });
        if (upRes && upRes.url) billUrl = upRes.url;
      } catch (err) {
        if (/bad row/i.test(String(err.message || err))) {
          deferredUpload = true;
        } else if (/passcode/i.test(String(err.message || err))) {
          throw err;
        }
      }
    }

    const vk = cleanCodeToken(payload.vendorName).slice(0, 8) || 'VENDOR';
    const ymd = payload.invDate.replace(/-/g, '') || '00000000';
    const appendedRows = [];

    for (const item of payload.items) {
      const dNorm = cleanNormText(item.description);
      let itemCode = masterByName[dNorm];
      if (!itemCode) {
        const pref = purposePrefix(payload.purpose);
        do {
          prefixMax[pref] = (prefixMax[pref] || 0) + 1;
          itemCode = pref + '-' + String(prefixMax[pref]).padStart(3, '0');
        } while (usedCodes.has(itemCode));
        usedCodes.add(itemCode);
        if (dNorm) masterByName[dNorm] = itemCode;
      }

      const rowArr = h.map(() => '');
      const setV = (name, val) => { const idx = col(name); if (idx >= 0) rowArr[idx] = val; };
      setV('Invoice No', payload.invNo);
      setV('Invoice Date', payload.invDate);
      setV('Bill purpose', payload.purpose);
      setV('PO / Order No', payload.poNo);
      setV('Vendor Name', payload.vendorName);
      setV('Vendor GSTIN', payload.vendorGstin || '-');
      setV('Vendor Contact', payload.vendorContact || '-');
      setV('Vendor Location', payload.vendorLoc || '-');
      setV('Bill File (PDF / Image)', billUrl);
      setV('Item Code', itemCode);
      setV('Item Description', item.description);
      setV('HSN / SAC', item.hsnSac || '-');
      setV('Quantity', item.quantity || '1');
      setV('Unit', item.unit || 'Nos');
      setV('Rate', item.rate || '');
      setV('Taxable Value', item.taxableValue || '');
      setV('GST Rate', item.gstRate || '');
      setV('Total Amount', item.totalAmount || '');
      setV('GRN No.', grnNo);
      setV('Receipt Date', payload.invDate);
      setV('Drawing / Spec Rev', item.drawingRev || '');
      setV('Supplier Batch / Serial No.', item.batchNo || '');
      setV('AVL Verified', avlVerified);
      setV('COA / MTC Verified', isExpensePurpose(payload.purpose) ? 'N/A' : 'No');
      setV('IQC Status', payload.iqcStatus || 'Pending IQC');
      setV('Expiry / Cal Due Date', item.expiryDate || '');
      setV('Vendor Key', vk);
      const amtNum = parseNumeric(item.taxableValue || item.totalAmount || '0').toFixed(2);
      setV('Line Key', [vk, ymd, amtNum, cleanCodeToken(item.description).slice(0, 20)].join('|'));

      const appRes = await postGas({ action: 'append', sheet: 'Inward Register', values: rowArr, passcode: codeToUse });
      appendedRows.push({ rowNumber: appRes && appRes.row ? Number(appRes.row) : null, values: rowArr });
    }

    if (deferredUpload && appendedRows[0] && appendedRows[0].rowNumber && payload.base64) {
      try {
        const upRes = await postGas({
          action: 'uploadBill',
          sheet: 'Inward Register',
          row: appendedRows[0].rowNumber,
          fileName: payload.fileName,
          mimeType: payload.mimeType || 'application/pdf',
          base64: payload.base64,
          invoiceNo: payload.invNo,
          grnNo,
          passcode: codeToUse
        });
        if (upRes && upRes.url && col('Bill File (PDF / Image)') >= 0) {
          const billColIdx = col('Bill File (PDF / Image)');
          for (let idx = 1; idx < appendedRows.length; idx++) {
            const ar = appendedRows[idx];
            if (ar.rowNumber) {
              ar.values[billColIdx] = upRes.url;
              await postGas({ action: 'update', sheet: 'Inward Register', row: ar.rowNumber, values: ar.values, passcode: codeToUse });
            }
          }
        }
      } catch {}
    }

    if (payload.iqcStatus === 'Approved' && !isExpensePurpose(payload.purpose)) {
      await ensureSheetsLoaded(['Inward Register', 'Master Inventory'], true);
      await promoteAllApprovedToMaster(codeToUse);
    }
    return { grnNo, count: appendedRows.length };
  }

  async function saveBillEntryToSheet(codeToUse) {
    let payload;
    try {
      payload = collectBillEntryPayload();
    } catch (err) {
      $('billEntryErrorBox').textContent = err instanceof Error ? err.message : String(err);
      $('billEntryErrorBox').classList.remove('hidden');
      return;
    }

    $('billEntryErrorBox').classList.add('hidden');
    state.billEntry.saving = true;
    $('beSaveBtn').disabled = true;
    $('beSaveBtn').textContent = 'Saving Bill & GRN...';

    if (!state.online || codeToUse === '__OFFLINE__') {
      await idbQueueOutbox({
        type: 'billEntry',
        label: 'Inward Bill ' + payload.invNo + ' (' + payload.items.length + ' items)',
        payload
      });
      state.billEntry.saving = false;
      $('beSaveBtn').disabled = false;
      $('beSaveBtn').textContent = 'Save Bill & Create GRN';
      $('billEntryBackdrop').classList.add('hidden');
      showToast('Bill ' + payload.invNo + ' saved to offline outbox (' + payload.items.length + ' line items).');
      return;
    }

    try {
      const res = await executeBillEntryPayload(payload, codeToUse);
      state.passcode = codeToUse;
      try { sessionStorage.setItem('pc', codeToUse); } catch {}
      updatePasscodeUi();
      await ensureSheetsLoaded(['Inward Register', 'Master Inventory', 'Approved Vendor List (AVL)'], true);
      $('billEntryBackdrop').classList.add('hidden');
      renderAll();
      showToast('Saved ' + res.count + ' bill line(s) under ' + res.grnNo + '.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/passcode/i.test(msg)) {
        state.passcode = '';
        try { sessionStorage.removeItem('pc'); } catch {}
        updatePasscodeUi();
        state.pendingCallback = (c) => saveBillEntryToSheet(c);
        openPasscodeModal(msg);
      } else {
        $('billEntryErrorBox').textContent = msg;
        $('billEntryErrorBox').classList.remove('hidden');
      }
    } finally {
      state.billEntry.saving = false;
      $('beSaveBtn').disabled = false;
      $('beSaveBtn').textContent = 'Save Bill & Create GRN';
    }
  }

  // =========================================================================
  // QUICK SCAN ACTION MODAL (TIMELINE, QUICK ISSUE, IQC UPDATE)
  // =========================================================================
  function findScannedContext(rawCode, overrideInward) {
    const qRaw = String(rawCode || '').trim();
    const q = qRaw.toLowerCase();
    const mst = state.cache['Master Inventory'];
    const inw = state.cache['Inward Register'];
    const out = state.cache['Outward Issue Log'];
    const avl = state.cache['Approved Vendor List (AVL)'];

    let masterRow = null;
    if (mst) {
      const mCol = (n) => mst.headers.indexOf(n);
      const exactCols = ['Bar Code', 'Stock Code', 'Item Code', 'Supplier Batch / Serial No.', 'GRN Ref'].map(mCol).filter((i) => i >= 0);
      masterRow =
        mst.rows.find((r) => exactCols.some((ci) => (r.cells[ci] || '').trim().toLowerCase() === q)) ||
        mst.rows.find((r) => r.cells.join(' ').toLowerCase().includes(q)) ||
        null;
    }

    let itemCode = '';
    let stockCode = '';
    let grnRef = '';
    let itemName = '';
    let barcodeVal = qRaw;
    let vendorName = '';
    let availableQty = null;

    if (masterRow && mst) {
      const mGet = (n) => { const idx = mst.headers.indexOf(n); return idx >= 0 ? (masterRow.cells[idx] || '').trim() : ''; };
      itemCode = mGet('Item Code');
      stockCode = mGet('Stock Code');
      grnRef = mGet('GRN Ref');
      itemName = mGet('Item Name');
      vendorName = mGet('Primary Vendor');
      const bc = mGet('Bar Code');
      if (bc && bc !== '-') barcodeVal = bc;
      availableQty = parseNumeric(mGet('Available Stock'));
    }

    const inwardRows = [];
    if (overrideInward && overrideInward.inwardRow) {
      inwardRows.push(overrideInward.inwardRow);
    }
    if (inw) {
      const iGet = (r, n) => { const idx = inw.headers.indexOf(n); return idx >= 0 ? (r.cells[idx] || '').trim() : ''; };
      inw.rows.forEach((r) => {
        if (inwardRows.some((x) => x.rowNumber === r.rowNumber)) return;
        const ic = iGet(r, 'Item Code').toLowerCase();
        const grn = iGet(r, 'GRN No.').toLowerCase();
        const inv = iGet(r, 'Invoice No').toLowerCase();
        const desc = iGet(r, 'Item Description').toLowerCase();
        const matched =
          (itemCode && ic === itemCode.toLowerCase()) ||
          (grnRef && grn === grnRef.toLowerCase()) ||
          ic === q ||
          grn === q ||
          inv === q ||
          (!masterRow && desc.includes(q));
        if (matched) inwardRows.push(r);
      });
      if (!itemName && inwardRows[0]) {
        itemCode = itemCode || iGet(inwardRows[0], 'Item Code');
        grnRef = grnRef || iGet(inwardRows[0], 'GRN No.');
        itemName = iGet(inwardRows[0], 'Item Description');
        vendorName = vendorName || iGet(inwardRows[0], 'Vendor Name');
      }
    }

    const outwardRows = [];
    if (out) {
      const oGet = (r, n) => { const idx = out.headers.indexOf(n); return idx >= 0 ? (r.cells[idx] || '').trim() : ''; };
      out.rows.forEach((r) => {
        const ic = oGet(r, 'Item Code').toLowerCase();
        const sc = oGet(r, 'Stock Code / Internal Batch').toLowerCase();
        const iss = oGet(r, 'Issue ID').toLowerCase();
        const wo = oGet(r, 'Work Order / Device Serial No.').toLowerCase();
        if (
          (itemCode && ic === itemCode.toLowerCase()) ||
          (stockCode && sc === stockCode.toLowerCase()) ||
          iss === q ||
          sc === q ||
          ic === q ||
          wo === q
        ) {
          outwardRows.push(r);
        }
      });
    }

    let avlRow = null;
    if (avl && vendorName) {
      const aN = avl.headers.indexOf('Vendor Name');
      if (aN >= 0) avlRow = avl.rows.find((r) => cleanNormText(r.cells[aN]) === cleanNormText(vendorName)) || null;
    }

    if (!barcodeVal || barcodeVal === qRaw) {
      barcodeVal = (masterRow ? barcodeVal : (grnRef || itemCode || qRaw || 'SMD-TRACE'));
    }

    return {
      query: qRaw,
      masterRow,
      inwardRows,
      outwardRows,
      avlRow,
      itemCode,
      stockCode,
      grnRef,
      itemName: itemName || qRaw,
      barcodeVal,
      vendorName,
      availableQty
    };
  }

  async function handleCodeLookup(rawCode) {
    const code = String(rawCode || '').trim();
    if (!code) return;
    await openScanActionModal(code, 'timeline');
  }

  function switchScanTab(tab) {
    state.scanAction.tab = tab;
    $('scanTabTimeline').classList.toggle('active', tab === 'timeline');
    $('scanTabIssue').classList.toggle('active', tab === 'issue');
    $('scanTabIqc').classList.toggle('active', tab === 'iqc');
    $('scanPanelTimeline').classList.toggle('hidden', tab !== 'timeline');
    $('scanPanelIssue').classList.toggle('hidden', tab !== 'issue');
    $('scanPanelIqc').classList.toggle('hidden', tab !== 'iqc');
  }

  async function openScanActionModal(rawCode, defaultTab, extraOpt) {
    state.scanAction.query = rawCode;
    $('scanActionErrorBox').classList.add('hidden');
    $('scanActionOkBox').classList.add('hidden');
    $('scanActionBackdrop').classList.remove('hidden');
    $('scanMatchTitle').textContent = 'Looking up ' + rawCode + '...';
    $('scanMatchSub').textContent = 'Searching Inward, Master, Outward & AVL';

    await ensureSheetsLoaded(['Master Inventory', 'Inward Register', 'Outward Issue Log', 'Approved Vendor List (AVL)']);
    const ctx = findScannedContext(rawCode, extraOpt);
    state.scanAction.ctx = ctx;

    const hasAny = Boolean(ctx.masterRow || ctx.inwardRows.length || ctx.outwardRows.length);
    $('scanMatchTitle').textContent = hasAny ? ctx.itemName : 'No exact register match for "' + rawCode + '"';
    $('scanMatchSub').textContent = [
      ctx.itemCode ? 'Item: ' + ctx.itemCode : '',
      ctx.stockCode ? 'Stock: ' + ctx.stockCode : '',
      ctx.grnRef ? 'GRN: ' + ctx.grnRef : ''
    ].filter(Boolean).join(' · ') || 'Searched across all traceability registers';

    $('scanHeroMeta').innerHTML = `
      <div class="scan-hero-title">${escHtml(hasAny ? ctx.itemName : 'Unmatched Scan: ' + rawCode)}</div>
      <div class="scan-hero-meta">
        <span>Item Code: <strong class="mono">${escHtml(ctx.itemCode || '—')}</strong></span>
        <span>Stock Code: <strong class="mono">${escHtml(ctx.stockCode || '—')}</strong></span>
        <span>Available Qty: <strong class="mono">${ctx.availableQty !== null ? escHtml(String(ctx.availableQty)) : '—'}</strong></span>
        <span>Vendor: <strong>${escHtml(ctx.vendorName || '—')}</strong></span>
      </div>
    `;
    $('scanBarcodeSvg').innerHTML =
      renderBarcodeSvg(ctx.barcodeVal || rawCode, 38) +
      '<div class="barcode-svg-text mono">' + escHtml(ctx.barcodeVal || rawCode) + '</div>';

    // Render Timeline Panel
    const tl = $('scanPanelTimeline');
    tl.textContent = '';
    const list = document.createElement('div');
    list.className = 'timeline-list';

    if (ctx.avlRow) {
      const avl = state.cache['Approved Vendor List (AVL)'];
      const aGet = (n) => { const idx = avl.headers.indexOf(n); return idx >= 0 ? ctx.avlRow.cells[idx] : ''; };
      const el = document.createElement('div');
      el.className = 'timeline-item';
      el.innerHTML = `
        <div class="timeline-item-head"><span>1. Approved Vendor (AVL)</span><span class="mono">${escHtml(aGet('Vendor ID') || '')}</span></div>
        <div class="timeline-item-body"><strong>${escHtml(aGet('Vendor Name'))}</strong> · Status: <strong>${escHtml(aGet('AVL Status'))}</strong> · Next Re-eval: <span class="mono">${escHtml(aGet('Next Re-eval Date') || '—')}</span></div>
      `;
      list.appendChild(el);
    }

    if (ctx.inwardRows.length > 0) {
      const inw = state.cache['Inward Register'];
      const iGet = (r, n) => { const idx = inw.headers.indexOf(n); return idx >= 0 ? (r.cells[idx] || '').trim() : ''; };
      ctx.inwardRows.slice(0, 5).forEach((ir) => {
        const billUrl = iGet(ir, 'Bill File (PDF / Image)');
        const el = document.createElement('div');
        el.className = 'timeline-item';
        el.innerHTML = `
          <div class="timeline-item-head"><span>2. Inward Receipt &amp; IQC</span><span class="mono">${escHtml(iGet(ir, 'GRN No.') || 'No GRN')}</span></div>
          <div class="timeline-item-body">
            Inv <span class="mono">${escHtml(iGet(ir, 'Invoice No') || '-')}</span> (${escHtml(iGet(ir, 'Invoice Date') || '-')}) · Qty <strong class="mono">${escHtml(iGet(ir, 'Quantity') || '-')} ${escHtml(iGet(ir, 'Unit') || '')}</strong> · IQC: <strong>${escHtml(iGet(ir, 'IQC Status') || 'Pending')}</strong>
          </div>
        `;
        if (billUrl && /^(https?:|data:)/i.test(billUrl)) {
          const vb = document.createElement('button');
          vb.type = 'button';
          vb.className = 'btn';
          vb.style.marginTop = '6px';
          vb.style.padding = '4px 10px';
          vb.style.fontSize = '11.5px';
          vb.textContent = 'View Vendor Bill';
          vb.onclick = () => openBillViewer(billUrl, ir, inw.headers);
          el.appendChild(vb);
        }
        list.appendChild(el);
      });
    }

    if (ctx.masterRow) {
      const mst = state.cache['Master Inventory'];
      const mGet = (n) => { const idx = mst.headers.indexOf(n); return idx >= 0 ? ctx.masterRow.cells[idx] : ''; };
      const el = document.createElement('div');
      el.className = 'timeline-item';
      el.innerHTML = `
        <div class="timeline-item-head"><span>3. Master Inventory Stock</span><span class="mono">${escHtml(mGet('Stock Status'))}</span></div>
        <div class="timeline-item-body">
          Location: <strong>${escHtml(mGet('Stock Location') || '—')}</strong> · In: <span class="mono">${escHtml(mGet('Inward') || '0')}</span> · Out: <span class="mono">${escHtml(mGet('Outward') || '0')}</span> · Available: <strong class="mono">${escHtml(mGet('Available Stock') || '0')}</strong> · QA: <strong>${escHtml(mGet('QA Release Status') || '—')}</strong>
        </div>
      `;
      list.appendChild(el);
    }

    if (ctx.outwardRows.length > 0) {
      const out = state.cache['Outward Issue Log'];
      const oGet = (r, n) => { const idx = out.headers.indexOf(n); return idx >= 0 ? (r.cells[idx] || '').trim() : ''; };
      ctx.outwardRows.slice(0, 6).forEach((or) => {
        const el = document.createElement('div');
        el.className = 'timeline-item';
        el.innerHTML = `
          <div class="timeline-item-head"><span>4. Outward Issue</span><span class="mono">${escHtml(oGet(or, 'Issue ID') || '')}</span></div>
          <div class="timeline-item-body">
            Date <span class="mono">${escHtml(oGet(or, 'Issue Date') || '-')}</span> · Qty <strong class="mono">${escHtml(oGet(or, 'Qty Issued') || '-')}</strong> · WO/Serial: <span class="mono">${escHtml(oGet(or, 'Work Order / Device Serial No.') || '-')}</span> · By: ${escHtml(oGet(or, 'Issued By') || '-')}
          </div>
        `;
        list.appendChild(el);
      });
    }

    if (list.childNodes.length === 0) {
      tl.innerHTML = '<div class="empty-state" style="padding:24px;"><h3>No matching traceability records</h3><p>Check the barcode or use "Filter Table" to search partial text across the active register.</p></div>';
    } else {
      tl.appendChild(list);
    }

    // Prefill Quick Issue Form & IQC Form
    $('sqIssueDate').value = formatIsoDate(new Date());
    $('sqIssueQty').value = '1';
    $('sqWorkOrder').value = '';
    $('sqEquipModel').value = '';
    $('sqIssuedBy').value = '';
    $('sqReceivedBy').value = '';
    $('sqQaVerified').value = 'Yes';
    $('sqIssueRemarks').value = '';
    $('sqIssueSubmitBtn').disabled = !ctx.masterRow && !ctx.itemCode;

    if (ctx.inwardRows[0] && state.cache['Inward Register']) {
      const inw = state.cache['Inward Register'];
      const r0 = ctx.inwardRows[0];
      const getI = (n) => { const idx = inw.headers.indexOf(n); return idx >= 0 ? (r0.cells[idx] || '').trim() : ''; };
      $('sqIqcStatus').value = getI('IQC Status') || 'Approved';
      $('sqAvlVerified').value = getI('AVL Verified') || 'Yes';
      $('sqCoaVerified').value = getI('COA / MTC Verified') || 'Yes';
      $('sqInspector').value = getI('IQC Inspector & Date') || ('QA / ' + formatIsoDate(new Date()));
      $('sqIqcSubmitBtn').disabled = false;
    } else {
      $('sqIqcSubmitBtn').disabled = true;
    }

    switchScanTab(defaultTab || 'timeline');
  }

  async function executeQuickIssuePayload(payload, codeToUse) {
    await ensureSheetsLoaded(['Outward Issue Log', 'Master Inventory']);
    const out = state.cache['Outward Issue Log'];
    if (!out) throw new Error('Outward Issue Log unavailable.');
    const oCol = (n) => out.headers.indexOf(n);

    let maxIss = 0;
    const fy = getFiscalYearCode(payload.issueDate);
    out.rows.forEach((r) => {
      const m = String(r.cells[oCol('Issue ID')] || '').match(/(\d+)$/);
      if (m) maxIss = Math.max(maxIss, Number(m[1]));
    });
    const issueId = 'ISS/' + fy + '/' + String(maxIss + 1).padStart(3, '0');

    const rowArr = out.headers.map(() => '');
    const setO = (n, v) => { const idx = oCol(n); if (idx >= 0) rowArr[idx] = v; };
    setO('Issue ID', issueId);
    setO('Issue Date', payload.issueDate);
    setO('Item Code', payload.itemCode);
    setO('Item Name', payload.itemName);
    setO('Stock Code / Internal Batch', payload.stockCode);
    setO('Supplier Batch / Serial No.', payload.supplierSerial || '-');
    setO('Qty Issued', String(payload.qty));
    setO('UOM', payload.uom || 'Nos');
    setO('Work Order / Device Serial No.', payload.workOrder);
    setO('Equipment Model', payload.equipModel);
    setO('Issued By', payload.issuedBy);
    setO('Received By', payload.receivedBy);
    setO('QA Released Verified', payload.qaVerified);
    setO('Remarks', payload.remarks);

    await postGas({ action: 'append', sheet: 'Outward Issue Log', values: rowArr, passcode: codeToUse });

    // Auto-update Master Inventory stock levels
    const mst = state.cache['Master Inventory'];
    if (mst && payload.masterRowNumber) {
      const targetRow = mst.rows.find((r) => r.rowNumber === payload.masterRowNumber);
      if (targetRow) {
        const mCol = (n) => mst.headers.indexOf(n);
        const cells = targetRow.cells.slice();
        const inVal = parseNumeric(mCol('Inward') >= 0 ? cells[mCol('Inward')] : '0');
        const prevOut = parseNumeric(mCol('Outward') >= 0 ? cells[mCol('Outward')] : '0');
        const nextOut = prevOut + payload.qty;
        const nextAvail = Math.max(0, inVal - nextOut);
        if (mCol('Outward') >= 0) cells[mCol('Outward')] = String(nextOut);
        if (mCol('Available Stock') >= 0) cells[mCol('Available Stock')] = String(nextAvail);
        if (mCol('Stock Status') >= 0) cells[mCol('Stock Status')] = nextAvail > 0 ? 'IN' : 'OUT';
        if (mCol('Issued To (WO / Device S/N)') >= 0 && payload.workOrder) cells[mCol('Issued To (WO / Device S/N)')] = payload.workOrder;
        await postGas({ action: 'update', sheet: 'Master Inventory', row: targetRow.rowNumber, values: cells, passcode: codeToUse });
      }
    }
    return issueId;
  }

  async function executeQuickIqcPayload(payload, codeToUse) {
    await ensureSheetsLoaded(['Inward Register', 'Master Inventory']);
    const inw = state.cache['Inward Register'];
    if (!inw) throw new Error('Inward Register unavailable.');
    const target = inw.rows.find((r) => r.rowNumber === payload.inwardRowNumber);
    if (!target) throw new Error('Target Inward Register row was not found.');

    const iCol = (n) => inw.headers.indexOf(n);
    const cells = target.cells.slice();
    if (iCol('IQC Status') >= 0) cells[iCol('IQC Status')] = payload.iqcStatus;
    if (iCol('AVL Verified') >= 0) cells[iCol('AVL Verified')] = payload.avlVerified;
    if (iCol('COA / MTC Verified') >= 0) cells[iCol('COA / MTC Verified')] = payload.coaVerified;
    if (iCol('IQC Inspector & Date') >= 0) cells[iCol('IQC Inspector & Date')] = payload.inspector;

    await postGas({ action: 'update', sheet: 'Inward Register', row: target.rowNumber, values: cells, passcode: codeToUse });
    if (payload.autoPromote && payload.iqcStatus === 'Approved') {
      await ensureSheetsLoaded(['Inward Register', 'Master Inventory'], true);
      await promoteAllApprovedToMaster(codeToUse);
    }
  }

  function submitQuickIssue(e) {
    e.preventDefault();
    const ctx = state.scanAction.ctx;
    if (!ctx) return;
    const qty = parseNumeric($('sqIssueQty').value);
    const workOrder = $('sqWorkOrder').value.trim();
    if (qty <= 0 || !workOrder) {
      $('scanActionErrorBox').textContent = 'Enter a valid Qty (> 0) and Work Order / Device Serial No.';
      $('scanActionErrorBox').classList.remove('hidden');
      return;
    }

    const mst = state.cache['Master Inventory'];
    const mGet = (n) => {
      if (!ctx.masterRow || !mst) return '';
      const idx = mst.headers.indexOf(n);
      return idx >= 0 ? (ctx.masterRow.cells[idx] || '').trim() : '';
    };
    const payload = {
      itemCode: ctx.itemCode || mGet('Item Code'),
      itemName: ctx.itemName || mGet('Item Name'),
      stockCode: ctx.stockCode || mGet('Stock Code'),
      supplierSerial: mGet('Supplier Batch / Serial No.'),
      uom: mGet('UOM') || 'Nos',
      qty,
      issueDate: $('sqIssueDate').value || formatIsoDate(new Date()),
      workOrder,
      equipModel: $('sqEquipModel').value.trim(),
      issuedBy: $('sqIssuedBy').value.trim(),
      receivedBy: $('sqReceivedBy').value.trim(),
      qaVerified: $('sqQaVerified').value,
      remarks: $('sqIssueRemarks').value.trim(),
      masterRowNumber: ctx.masterRow ? ctx.masterRow.rowNumber : null
    };

    $('scanActionErrorBox').classList.add('hidden');
    $('scanActionOkBox').classList.add('hidden');
    const execIssue = async (codeToUse) => {
      if (!state.online || codeToUse === '__OFFLINE__') {
        await idbQueueOutbox({ type: 'quickIssue', label: 'Issue ' + qty + ' × ' + payload.itemCode + ' to ' + workOrder, payload });
        $('scanActionOkBox').textContent = 'Saved outward issue to offline outbox — will sync & update Master stock when online.';
        $('scanActionOkBox').classList.remove('hidden');
        return;
      }
      $('sqIssueSubmitBtn').disabled = true;
      $('sqIssueSubmitBtn').textContent = 'Issuing Stock...';
      try {
        const issueId = await executeQuickIssuePayload(payload, codeToUse);
        state.passcode = codeToUse;
        try { sessionStorage.setItem('pc', codeToUse); } catch {}
        updatePasscodeUi();
        await ensureSheetsLoaded(['Outward Issue Log', 'Master Inventory', 'Stock Summary & ROP'], true);
        await openScanActionModal(state.scanAction.query, 'timeline');
        $('scanActionOkBox').textContent = 'Created ' + issueId + ' and updated Master Inventory balance.';
        $('scanActionOkBox').classList.remove('hidden');
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (/passcode/i.test(msg)) {
          state.passcode = '';
          try { sessionStorage.removeItem('pc'); } catch {}
          updatePasscodeUi();
          state.pendingCallback = (c) => execIssue(c);
          openPasscodeModal(msg);
        } else {
          $('scanActionErrorBox').textContent = msg;
          $('scanActionErrorBox').classList.remove('hidden');
        }
      } finally {
        $('sqIssueSubmitBtn').disabled = false;
        $('sqIssueSubmitBtn').textContent = 'Issue Stock & Update Master';
      }
    };
    runWithPasscode(execIssue);
  }

  function submitQuickIqc(e) {
    e.preventDefault();
    const ctx = state.scanAction.ctx;
    if (!ctx || !ctx.inwardRows[0]) return;
    const payload = {
      inwardRowNumber: ctx.inwardRows[0].rowNumber,
      iqcStatus: $('sqIqcStatus').value,
      avlVerified: $('sqAvlVerified').value,
      coaVerified: $('sqCoaVerified').value,
      inspector: $('sqInspector').value.trim(),
      autoPromote: $('sqAutoPromoteChk').checked
    };
    $('scanActionErrorBox').classList.add('hidden');
    $('scanActionOkBox').classList.add('hidden');

    const execIqc = async (codeToUse) => {
      if (!state.online || codeToUse === '__OFFLINE__') {
        await idbQueueOutbox({ type: 'quickIqc', label: 'Update IQC (' + payload.iqcStatus + ') for row ' + payload.inwardRowNumber, payload });
        $('scanActionOkBox').textContent = 'Saved IQC update to offline outbox — will sync when online.';
        $('scanActionOkBox').classList.remove('hidden');
        return;
      }
      $('sqIqcSubmitBtn').disabled = true;
      $('sqIqcSubmitBtn').textContent = 'Updating IQC...';
      try {
        await executeQuickIqcPayload(payload, codeToUse);
        state.passcode = codeToUse;
        try { sessionStorage.setItem('pc', codeToUse); } catch {}
        updatePasscodeUi();
        await ensureSheetsLoaded(['Inward Register', 'Master Inventory', 'Stock Summary & ROP'], true);
        await openScanActionModal(state.scanAction.query, 'timeline');
        $('scanActionOkBox').textContent = 'Updated Inward IQC status to ' + payload.iqcStatus + '.';
        $('scanActionOkBox').classList.remove('hidden');
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (/passcode/i.test(msg)) {
          state.passcode = '';
          try { sessionStorage.removeItem('pc'); } catch {}
          updatePasscodeUi();
          state.pendingCallback = (c) => execIqc(c);
          openPasscodeModal(msg);
        } else {
          $('scanActionErrorBox').textContent = msg;
          $('scanActionErrorBox').classList.remove('hidden');
        }
      } finally {
        $('sqIqcSubmitBtn').disabled = false;
        $('sqIqcSubmitBtn').textContent = 'Save IQC Status';
      }
    };
    runWithPasscode(execIqc);
  }

  // =========================================================================
  // SERVICE & INSTALLATION REPORT GOOGLE SHEETS SYNC ('Service Log')
  // =========================================================================
  function collectServiceReportRow() {
    const activeVisitBtn = $('docVisitTypes').querySelector('.choice-btn.active');
    const activeStatusBtn = $('docStatusChoices').querySelector('.choice-btn.active-ok, .choice-btn.active-warn');
    const reportNo = $('docReportNo').value.trim() || ('SR-' + formatIsoDate(new Date()).replace(/-/g, '') + '-' + String(Date.now()).slice(-4));
    if (!$('docReportNo').value.trim()) $('docReportNo').value = reportNo;
    return [
      reportNo,
      $('docVisitDate').value || formatIsoDate(new Date()),
      activeVisitBtn ? activeVisitBtn.dataset.visit : 'Installation',
      $('docInstName').value.trim(),
      $('docInstLocation').value.trim(),
      $('docContactPerson').value.trim(),
      $('docContactNumber').value.trim(),
      $('docEquipModel').value.trim(),
      $('docSerialNo').value.trim(),
      $('docWorkDate').value || '',
      $('docEngineerName').value.trim(),
      $('docWorkDone').value.trim(),
      $('docPartsReplaced').value.trim(),
      activeStatusBtn ? activeStatusBtn.dataset.status : 'Working',
      $('docCustName').value.trim(),
      new Date().toISOString()
    ];
  }

  function saveServiceReportToSheet() {
    const inst = $('docInstName').value.trim();
    const model = $('docEquipModel').value.trim();
    if (!inst && !model) {
      showToast('Enter at least Institute Name or Equipment Model before saving.');
      return;
    }
    const values = collectServiceReportRow();
    const execSaveDoc = async (codeToUse) => {
      const payload = { action: 'append', sheet: 'Service Log', values, passcode: codeToUse };
      if (!state.online || codeToUse === '__OFFLINE__') {
        await idbQueueOutbox({ type: 'gasPost', label: 'Service Report ' + values[0] + ' (' + (inst || model) + ')', payload });
        showToast('Saved report ' + values[0] + ' to offline outbox — will sync when online.');
        return;
      }
      $('docSaveSheetBtn').disabled = true;
      $('docSaveSheetBtn').textContent = 'Saving...';
      try {
        await postGas(payload);
        state.passcode = codeToUse;
        try { sessionStorage.setItem('pc', codeToUse); } catch {}
        updatePasscodeUi();
        await ensureSheetsLoaded(['Service Log'], true);
        showToast('Saved Service Report ' + values[0] + ' to Google Sheets (Service Log).');
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (/passcode/i.test(msg)) {
          state.passcode = '';
          try { sessionStorage.removeItem('pc'); } catch {}
          updatePasscodeUi();
          state.pendingCallback = (c) => execSaveDoc(c);
          openPasscodeModal(msg);
        } else if (/unknown sheet/i.test(msg)) {
          await idbQueueOutbox({ type: 'gasPost', label: 'Service Report ' + values[0] + ' (' + (inst || model) + ')', payload });
          showToast('Saved locally in queue — redeploy vercel.gs (GRN Studio -> Sheet Automation) to enable Service Log tab.');
        } else {
          showToast('Save failed: ' + msg);
        }
      } finally {
        $('docSaveSheetBtn').disabled = false;
        $('docSaveSheetBtn').textContent = 'Save to Sheet';
      }
    };
    runWithPasscode(execSaveDoc);
  }

  function loadServiceRowIntoForm(vals) {
    $('docReportNo').value = vals[0] || '';
    $('docVisitDate').value = vals[1] || formatIsoDate(new Date());
    $('docVisitTypes').querySelectorAll('button[data-visit]').forEach((b) => {
      b.classList.toggle('active', b.dataset.visit === (vals[2] || 'Installation'));
    });
    $('docInstName').value = vals[3] || '';
    $('docInstLocation').value = vals[4] || '';
    $('docContactPerson').value = vals[5] || '';
    $('docContactNumber').value = vals[6] || '';
    $('docEquipModel').value = vals[7] || '';
    $('docSerialNo').value = vals[8] || '';
    $('docWorkDate').value = vals[9] || '';
    $('docEngineerName').value = vals[10] || '';
    $('docWorkDone').value = vals[11] || '';
    $('docPartsReplaced').value = vals[12] || '';
    $('docStatusChoices').querySelectorAll('button[data-status]').forEach((b) => {
      b.classList.remove('active-ok', 'active-warn');
      if (b.dataset.status === (vals[13] || 'Working')) {
        b.classList.add(b.dataset.status === 'Working' ? 'active-ok' : 'active-warn');
      }
    });
    $('docCustName').value = vals[14] || '';
    $('docEngName2').value = vals[10] || '';
    $('docSavedLogBackdrop').classList.add('hidden');
    showToast('Loaded Service Report ' + (vals[0] || '') + ' into form.');
  }

  async function openServiceSavedLogModal() {
    $('docSavedLogBackdrop').classList.remove('hidden');
    $('docSavedLogBody').textContent = 'Loading saved service reports...';
    await ensureSheetsLoaded(['Service Log'], state.online);
    const outbox = await idbGetOutbox();
    const queuedReports = outbox.filter((o) => o.payload && o.payload.sheet === 'Service Log').map((o) => ({ queued: true, cells: o.payload.values || [] }));
    const sheetRows = (state.cache['Service Log']?.rows || []).slice().reverse().map((r) => ({ queued: false, cells: r.cells }));
    const combined = [...queuedReports, ...sheetRows];

    const body = $('docSavedLogBody');
    body.textContent = '';
    if (combined.length === 0) {
      body.innerHTML = '<div class="empty-state"><h3>No saved service reports yet</h3><p>Fill out the form and click "Save to Sheet" to create entries in the Service Log tab.</p></div>';
      return;
    }

    const list = document.createElement('div');
    list.className = 'alert-list';
    combined.slice(0, 100).forEach((item) => {
      const c = item.cells;
      const card = document.createElement('div');
      card.className = 'alert-card';
      card.innerHTML = `
        <div class="alert-card-main">
          <div class="alert-card-title">
            <span class="alert-tag ${item.queued ? 'warn' : 'ok'}">${item.queued ? 'QUEUED OFFLINE' : escHtml(c[0] || 'REPORT')}</span>
            <span>${escHtml(c[3] || c[7] || 'Service Visit')}</span>
          </div>
          <div class="alert-card-sub">
            <span class="mono">${escHtml(c[1] || '')}</span> · ${escHtml(c[2] || '')} · Model: <strong>${escHtml(c[7] || '—')}</strong> · S/N: <span class="mono">${escHtml(c[8] || '—')}</span> · Status: ${escHtml(c[13] || '—')}
          </div>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.textContent = 'Load into Form';
      btn.onclick = () => loadServiceRowIntoForm(c);
      card.appendChild(btn);
      list.appendChild(card);
    });
    body.appendChild(list);
  }

  async function loadAutomationScript() {
    if (state.grn.scriptText) return;
    try {
      const res = await fetch('/vercel.gs');
      state.grn.scriptText = await res.text();
      $('scriptPreviewBox').textContent = state.grn.scriptText;
    } catch (err) {
      $('scriptPreviewBox').textContent = '// Failed to load vercel.gs: ' + (err.message || err);
    }
  }

  function wireEvents() {
    $('themeToggleDesktop').onclick = () => applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    $('themeToggleMobile').onclick = () => applyTheme(state.theme === 'dark' ? 'light' : 'dark');

    $('offlineCacheBtn').onclick = cacheAllSheetsOffline;
    $('syncOutboxTopBtn').onclick = () => runWithPasscode((c) => flushOutboxQueue(c));
    $('offlineRetrySyncBtn').onclick = () => runWithPasscode((c) => flushOutboxQueue(c));

    window.addEventListener('online', async () => {
      state.online = true;
      await refreshOfflineStatusUi();
      renderAll();
      if (state.outboxCount > 0 && state.passcode) {
        flushOutboxQueue(state.passcode);
      }
    });
    window.addEventListener('offline', async () => {
      state.online = false;
      await refreshOfflineStatusUi();
      renderAll();
    });

    $('passcodeToggleBtn').onclick = () => {
      if (state.passcode) {
        state.passcode = '';
        try { sessionStorage.removeItem('pc'); } catch {}
        updatePasscodeUi();
        showToast('Session passcode cleared.');
      } else {
        state.pendingSaveValues = null;
        state.pendingAction = null;
        state.pendingCallback = null;
        openPasscodeModal(null);
      }
    };

    $('searchInput').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      state.page = 1;
      renderAll();
    });
    $('searchClearBtn').onclick = () => {
      state.searchQuery = '';
      $('searchInput').value = '';
      state.page = 1;
      renderAll();
    };
    $('secondaryFilterSelect').addEventListener('change', (e) => {
      state.secondaryFilter = e.target.value;
      state.page = 1;
      renderAll();
    });

    $('colKeyBtn').onclick = () => { state.columnMode = 'key'; renderAll(); };
    $('colAllBtn').onclick = () => { state.columnMode = 'all'; renderAll(); };
    $('newBillBtn').onclick = () => openBillEntryModal();
    $('grnNewBillOpenBtn').onclick = () => openBillEntryModal();
    $('inwardGrnQuickBtn').onclick = () => selectGrnView('batch');
    $('exportCsvBtn').onclick = exportCsv;
    $('refreshBtn').onclick = () => loadTab(state.activeTabIndex);
    $('retryBtn').onclick = () => loadTab(state.activeTabIndex);
    $('toastCloseBtn').onclick = () => $('toastBanner').classList.add('hidden');
    $('newRecordBtn').onclick = () => {
      if (!activeTab().readOnly && activeData()) openDrawer('create', null);
    };

    // ISO Alerts view events
    $('alertsReloadBtn').onclick = async () => {
      await ensureSheetsLoaded([
        'Inward Register',
        'Master Inventory',
        'Outward Issue Log',
        'Approved Vendor List (AVL)',
        'Stock Summary & ROP',
        'Document Log'
      ], true);
      renderAll();
      showToast('Refreshed all ISO 13485 alert sources.');
    };
    $('alertsPromoteBtn').onclick = () => runWithPasscode((c) => promoteAllApprovedToMaster(c));
    $('alertsFilterTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-alert-cat]');
      if (!btn) return;
      state.alerts.cat = btn.dataset.alertCat;
      renderAlertsView();
    });

    // Service Log events
    $('docSaveSheetBtn').onclick = saveServiceReportToSheet;
    $('docSavedLogBtn').onclick = openServiceSavedLogModal;
    $('docSavedLogCloseBtn').onclick = () => $('docSavedLogBackdrop').classList.add('hidden');
    $('docSavedLogBackdrop').addEventListener('click', (e) => {
      if (e.target === $('docSavedLogBackdrop')) $('docSavedLogBackdrop').classList.add('hidden');
    });

    // Bill-First Multi-Line Entry modal events
    $('billEntryCloseBtn').onclick = () => $('billEntryBackdrop').classList.add('hidden');
    $('beCancelBtn').onclick = () => $('billEntryBackdrop').classList.add('hidden');
    $('billEntryChooseBtn').onclick = () => $('billEntryFileInput').click();
    $('billEntryFileInput').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) handleBillEntryFileChange(f);
    });
    $('billEntryAutoReadBtn').onclick = autoReadBillFile;
    $('beAddLineBtn').onclick = () => {
      state.billEntry.items.push(createEmptyBillLine(''));
      renderBillEntryItems();
    };
    $('beVendorName').addEventListener('change', (e) => {
      autofillVendorFromLookup(e.target.value);
      refreshBillEntryGrnBadge();
    });
    $('beInvNo').addEventListener('input', refreshBillEntryGrnBadge);
    $('beInvDate').addEventListener('change', refreshBillEntryGrnBadge);
    $('beSaveBtn').onclick = () => runWithPasscode((c) => saveBillEntryToSheet(c));

    // GRN & Barcode Studio events
    $('grnTabBatch').onclick = () => selectGrnView('batch');
    $('grnTabBarcodes').onclick = () => selectGrnView('barcodes');
    $('grnTabScript').onclick = () => selectGrnView('script');

    $('grnSearchInput').addEventListener('input', (e) => { state.grn.search = e.target.value; renderGrnStudio(); });
    $('grnFilterSelect').addEventListener('change', (e) => { state.grn.filter = e.target.value; renderGrnStudio(); });
    $('grnReloadDataBtn').onclick = async () => {
      delete state.cache['Inward Register'];
      delete state.cache['Master Inventory'];
      delete state.cache['Approved Vendor List (AVL)'];
      delete state.cache['Outward Issue Log'];
      state.grn.error = null;
      await selectGrnView(state.grn.subTab);
      showToast('Reloaded sheets from Google Sheets.');
    };
    $('grnExportCsvBtn').onclick = exportGrnCsv;
    $('grnSyncAllBtn').onclick = () => {
      if (!state.passcode) {
        state.pendingAction = 'syncGrns';
        openPasscodeModal(null);
        return;
      }
      syncAllGrnsToSheet(state.passcode);
    };

    $('barcodeSearchInput').addEventListener('input', (e) => { state.grn.barcodeSearch = e.target.value; renderBarcodeStudioPanel(); });
    $('barcodeSourceSelect').addEventListener('change', (e) => {
      state.grn.barcodeSource = e.target.value;
      state.grn.selectedBarcodes.clear();
      renderBarcodeStudioPanel();
    });
    $('barcodeFilterSelect').addEventListener('change', (e) => { state.grn.barcodeFilter = e.target.value; renderBarcodeStudioPanel(); });
    $('barcodeSelectVisibleBtn').onclick = () => {
      const q = state.grn.barcodeSearch.trim().toLowerCase();
      const f = state.grn.barcodeFilter;
      const items = buildBarcodeItems().filter((it) => {
        if (f === 'missing' && it.hasBarcode) return false;
        if (q && ![it.code, it.name, it.itemCode, it.stockCode, it.grnRef, it.serial, it.location].join(' ').toLowerCase().includes(q)) return false;
        return true;
      });
      items.slice(0, 120).forEach((it) => state.grn.selectedBarcodes.add(it.key));
      renderBarcodeStudioPanel();
    };
    $('barcodeSyncSheetBtn').onclick = () => {
      if (!state.passcode) {
        state.pendingAction = 'syncBarcodes';
        openPasscodeModal(null);
        return;
      }
      syncMissingBarcodesToSheet(state.passcode);
    };
    $('barcodePrintSelectedBtn').onclick = () => {
      const selected = buildBarcodeItems().filter((it) => state.grn.selectedBarcodes.has(it.key));
      openStickerSheetPreview(selected);
    };

    $('scriptSyncDriveBtn').onclick = () => runWithPasscode(async (codeToUse) => {
      if (codeToUse === '__OFFLINE__') {
        state.grn.error = 'Connect to the internet to scan and link Google Drive folder bills.';
        renderGrnStudio();
        return;
      }
      state.grn.error = null;
      state.grn.toast = 'Scanning Google Drive folder for matching vendor bills...';
      renderGrnStudio();
      try {
        const res = await postGas({ action: 'syncDriveBills', passcode: codeToUse });
        await ensureSheetsLoaded(['Inward Register'], true);
        state.grn.toast = 'Scanned ' + (res.scannedFiles || 0) + ' files in Drive folder; linked ' + (res.linkedRows || 0) + ' Inward rows.';
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        state.grn.error = /unknown action/i.test(msg)
          ? 'Please paste the updated Code.gs / vercel.gs script into Google Apps Script and deploy a New version first.'
          : msg;
      }
      renderGrnStudio();
    });

    $('scriptCopyBtn').onclick = async () => {
      await loadAutomationScript();
      if (state.grn.scriptText && navigator.clipboard) {
        await navigator.clipboard.writeText(state.grn.scriptText);
        state.grn.toast = 'Copied Code.gs / vercel.gs automation script to clipboard.';
        renderGrnStudio();
      }
    };
    $('scriptDownloadBtn').onclick = async () => {
      await loadAutomationScript();
      const blob = new Blob([state.grn.scriptText || ''], { type: 'text/plain;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Code.gs';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };

    // Bill Viewer & Print Preview events
    $('billViewerCloseBtn').onclick = closeBillViewer;
    $('billViewerBackdrop').addEventListener('click', (e) => {
      if (e.target === $('billViewerBackdrop')) closeBillViewer();
    });
    $('printPreviewCloseBtn').onclick = () => $('printPreviewBackdrop').classList.add('hidden');
    $('printPreviewBackdrop').addEventListener('click', (e) => {
      if (e.target === $('printPreviewBackdrop')) $('printPreviewBackdrop').classList.add('hidden');
    });
    $('printPreviewTriggerBtn').onclick = triggerStagePrint;

    // Drawer events
    $('drawerCloseBtn').onclick = closeDrawer;
    $('drawerCancelBtn').onclick = closeDrawer;
    $('drawerBackdrop').addEventListener('click', (e) => {
      if (e.target === $('drawerBackdrop')) closeDrawer();
    });
    $('drawerSwitchEditBtn').onclick = () => {
      state.drawer.mode = 'edit';
      renderDrawer();
    };
    $('drawerSaveBtn').onclick = () => {
      const vals = collectDrawerValues();
      if (!vals.some((v) => v.trim() !== '')) {
        state.drawer.error = 'Enter at least one field value before saving.';
        renderDrawer();
        return;
      }
      if (!state.passcode) {
        if (!state.online) {
          executeSave(vals, '__OFFLINE__');
          return;
        }
        state.pendingSaveValues = vals;
        openPasscodeModal(null);
        return;
      }
      executeSave(vals, state.passcode);
    };

    // Passcode modal events
    $('passcodeCloseBtn').onclick = closePasscodeModal;
    $('passcodeCancelBtn').onclick = closePasscodeModal;
    $('passcodeForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const code = $('passcodeInput').value.trim();
      if (!code) return;
      $('passcodeBackdrop').classList.add('hidden');
      if (state.pendingSaveValues) {
        const vals = state.pendingSaveValues;
        state.pendingSaveValues = null;
        executeSave(vals, code);
      } else if (state.pendingCallback) {
        const cb = state.pendingCallback;
        state.pendingCallback = null;
        cb(code);
      } else if (state.pendingAction === 'syncGrns') {
        state.pendingAction = null;
        syncAllGrnsToSheet(code);
      } else if (state.pendingAction === 'syncBarcodes') {
        state.pendingAction = null;
        syncMissingBarcodesToSheet(code);
      } else {
        state.passcode = code;
        try { sessionStorage.setItem('pc', code); } catch {}
        updatePasscodeUi();
        showToast('Editing passcode unlocked for this session.');
      }
    });

    // Scanner & Quick Scan Action Modal events
    $('scanBtnDesktop').onclick = openScanner;
    $('scanBtnMobile').onclick = openScanner;
    $('scannerCloseBtn').onclick = closeScanner;
    $('scannerFooterCloseBtn').onclick = closeScanner;
    $('scannerLookupBtn').onclick = () => {
      const v = $('scannerManualInput').value.trim();
      if (v) {
        closeScanner();
        handleCodeLookup(v);
      }
    };
    $('scannerManualInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const v = $('scannerManualInput').value.trim();
        if (v) {
          closeScanner();
          handleCodeLookup(v);
        }
      }
    });

    $('scanActionCloseBtn').onclick = () => $('scanActionBackdrop').classList.add('hidden');
    $('scanActionBackdrop').addEventListener('click', (e) => {
      if (e.target === $('scanActionBackdrop')) $('scanActionBackdrop').classList.add('hidden');
    });
    $('scanFilterTableBtn').onclick = () => {
      const ctx = state.scanAction.ctx;
      const q = (ctx && ctx.itemCode) || state.scanAction.query;
      $('scanActionBackdrop').classList.add('hidden');
      if (ctx && ctx.masterRow) {
        const mIdx = state.config.tabs.findIndex((t) => t.id === 'Master Inventory');
        if (mIdx >= 0) state.activeTabIndex = mIdx;
      } else if (ctx && ctx.inwardRows.length > 0) {
        const iIdx = state.config.tabs.findIndex((t) => t.id === 'Inward Register');
        if (iIdx >= 0) state.activeTabIndex = iIdx;
      }
      state.activeView = 'register';
      state.searchQuery = q;
      $('searchInput').value = q;
      state.page = 1;
      renderAll();
    };
    $('scanTabTimeline').onclick = () => switchScanTab('timeline');
    $('scanTabIssue').onclick = () => switchScanTab('issue');
    $('scanTabIqc').onclick = () => switchScanTab('iqc');
    $('scanPanelIssue').addEventListener('submit', submitQuickIssue);
    $('scanPanelIqc').addEventListener('submit', submitQuickIqc);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!$('billViewerBackdrop').classList.contains('hidden')) closeBillViewer();
        if (!$('billEntryBackdrop').classList.contains('hidden')) $('billEntryBackdrop').classList.add('hidden');
        if (!$('scanActionBackdrop').classList.contains('hidden')) $('scanActionBackdrop').classList.add('hidden');
        if (!$('docSavedLogBackdrop').classList.contains('hidden')) $('docSavedLogBackdrop').classList.add('hidden');
        if (!$('iosInstallBackdrop').classList.contains('hidden')) $('iosInstallBackdrop').classList.add('hidden');
        if (!$('printPreviewBackdrop').classList.contains('hidden')) $('printPreviewBackdrop').classList.add('hidden');
        if (!$('drawerBackdrop').classList.contains('hidden')) closeDrawer();
        if (!$('scannerBackdrop').classList.contains('hidden')) closeScanner();
        if (!$('passcodeBackdrop').classList.contains('hidden')) closePasscodeModal();
      }
    });
  }

  async function init() {
    applyTheme(readTheme());
    state.passcode = readPasscode();
    updatePasscodeUi();
    setupPwaInstallUi();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    try {
      const res = await fetch('/config.json');
      state.config = await res.json();
    } catch (err) {
      $('errorBanner').classList.remove('hidden');
      $('errorBannerText').textContent = 'Failed to load config.json: ' + err.message;
      return;
    }

    initDocumentControls();
    wireEvents();
    await refreshOfflineStatusUi();

    const params = new URLSearchParams(window.location.search || '');
    const viewParam = params.get('view');
    if (viewParam === 'alerts') {
      await selectAlertsView();
    } else if (viewParam === 'document') {
      selectDocumentView();
      await loadTab(0);
    } else if (viewParam === 'grn') {
      await selectGrnView('batch');
    } else {
      renderAll();
      await loadTab(0);
    }

    // Warm secondary registers quietly for instant Alerts badge, Scanner & Presets
    ensureSheetsLoaded([
      'Master Inventory',
      'Approved Vendor List (AVL)',
      'Stock Summary & ROP',
      'Outward Issue Log',
      'Document Log'
    ]).then(() => renderNav());
  }

  document.addEventListener('DOMContentLoaded', init);
})();
