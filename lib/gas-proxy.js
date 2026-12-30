import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { readFirebaseConfig, verifyFirebaseIdToken } from './auth-verify.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_GAS_PREFIX = 'https://script.google.com/macros/s/';
const ALLOWED_GAS_SUFFIX = '/exec';
const ALLOWED_REDIRECT_HOSTS = new Set([
  'script.google.com',
  'script.googleusercontent.com',
]);
const MAX_REDIRECTS = 4;
const REQUEST_TIMEOUT_MS = 28000;

export const USERS_SHEET_NAME = 'Users & Access';
export const BOOTSTRAP_ADMINS = new Set(['aqasteamchat@gmail.com']);

export const RBAC_AREAS = [
  'Inward Register',
  'Master Inventory',
  'Outward Issue Log',
  'AVL',
  'Stock Summary & ROP',
  'ISO Alerts',
  'Gate Pass & Activity',
  'GRN & Barcode',
  'Documents Studio',
  'Service Report',
  'Users & Access',
];

const SHEET_READ_AREAS = {
  'Inward Register': ['Inward Register', 'ISO Alerts', 'GRN & Barcode', 'Gate Pass & Activity'],
  'Master Inventory': ['Master Inventory', 'ISO Alerts', 'GRN & Barcode', 'Gate Pass & Activity', 'Documents Studio', 'Service Report'],
  'Outward Issue Log': ['Outward Issue Log', 'ISO Alerts', 'GRN & Barcode', 'Gate Pass & Activity'],
  'Approved Vendor List (AVL)': ['AVL', 'Inward Register', 'ISO Alerts', 'GRN & Barcode', 'Documents Studio'],
  'Stock Summary & ROP': ['Stock Summary & ROP', 'ISO Alerts'],
  'Document Log': ['Documents Studio', 'Gate Pass & Activity', 'ISO Alerts'],
  'Products Catalog': ['Documents Studio'],
  'Product Groups': ['Documents Studio'],
  'Service Log': ['Service Report', 'Gate Pass & Activity'],
  'Activity Log': ['Gate Pass & Activity', 'ISO Alerts'],
  'Users & Access': ['Users & Access'],
};

const SHEET_WRITE_AREAS = {
  'Inward Register': ['Inward Register', 'GRN & Barcode', 'ISO Alerts'],
  'Master Inventory': ['Master Inventory', 'GRN & Barcode', 'ISO Alerts', 'Gate Pass & Activity', 'Documents Studio'],
  'Outward Issue Log': ['Outward Issue Log', 'Gate Pass & Activity', 'Master Inventory'],
  'Approved Vendor List (AVL)': ['AVL'],
  'Stock Summary & ROP': [],
  'Document Log': ['Documents Studio', 'Gate Pass & Activity', 'ISO Alerts'],
  'Products Catalog': ['Documents Studio'],
  'Product Groups': ['Documents Studio'],
  'Service Log': ['Service Report'],
  'Activity Log': [
    'Gate Pass & Activity', 'Inward Register', 'Master Inventory',
    'Outward Issue Log', 'ISO Alerts', 'GRN & Barcode', 'Documents Studio', 'Service Report',
  ],
  'Users & Access': ['Users & Access'],
};

const ACTION_WRITE_AREAS = {
  autoGrn: ['GRN & Barcode', 'Inward Register'],
  promoteInward: ['GRN & Barcode', 'ISO Alerts', 'Master Inventory'],
  autoBarcode: ['GRN & Barcode', 'Master Inventory'],
  syncDriveBills: ['Inward Register', 'GRN & Barcode'],
  processIncomingBills: ['Inward Register', 'GRN & Barcode'],
  uploadBill: ['Inward Register', 'GRN & Barcode'],
  uploadExportPdf: ['Documents Studio', 'Gate Pass & Activity', 'GRN & Barcode', 'Service Report'],
  upsertUserAccess: ['Users & Access'],
  ensureUsersAccessSheet: ['Users & Access'],
};

const READ_ACTIONS = new Set(['status', 'list', 'exportCsv', 'myPermissions']);

let usersCache = null;
let usersCacheTime = 0;
const USERS_CACHE_TTL_MS = 10000;

function readConfiguredGasUrl() {
  const envUrl = String(process.env.GAS_API_URL || '').trim();
  if (envUrl) return envUrl;

  const candidates = [
    path.join(__dirname, '..', 'config.json'),
    path.join(process.cwd(), 'config.json'),
  ];
  for (const file of candidates) {
    try {
      if (fs.existsSync(file)) {
        const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (parsed && typeof parsed.apiUrl === 'string' && parsed.apiUrl.trim()) {
          return parsed.apiUrl.trim();
        }
      }
    } catch {
      // try next candidate
    }
  }
  return '';
}

function isValidGasUrl(url) {
  return (
    typeof url === 'string' &&
    url.startsWith(ALLOWED_GAS_PREFIX) &&
    url.endsWith(ALLOWED_GAS_SUFFIX)
  );
}

function parseSafeRedirect(locationHeader, baseUrl) {
  if (!locationHeader) return null;
  try {
    return new URL(locationHeader, baseUrl);
  } catch {
    return null;
  }
}

function extractHtmlSummary(raw) {
  const src = String(raw || '');
  const titleMatch = src.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch && titleMatch[1]
    ? titleMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60)
    : '';
  const bodyMatch = src.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const bodyText = (bodyMatch ? bodyMatch[1] : src)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 260);
  if (title && bodyText && bodyText.toLowerCase().startsWith(title.toLowerCase())) {
    return bodyText;
  }
  return [title, bodyText].filter(Boolean).join(' — ').slice(0, 280);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function makeAllAdminPermissions() {
  const permissions = {};
  for (const area of RBAC_AREAS) {
    permissions[area] = area === 'Stock Summary & ROP' ? 'View' : 'Edit';
  }
  return permissions;
}

function normalizeLevel(raw, area) {
  const v = String(raw || '').trim().toLowerCase();
  if (v === 'edit' || v === 'write' || v === 'full' || v === 'rw') {
    return area === 'Stock Summary & ROP' ? 'View' : 'Edit';
  }
  if (v === 'view' || v === 'read' || v === 'readonly' || v === 'ro') {
    return 'View';
  }
  return 'None';
}

function buildUserRecordFromSheet(email, headers, row) {
  const map = {};
  headers.forEach((h, i) => {
    map[String(h || '').trim()] = i;
  });
  const permissions = {};
  for (const area of RBAC_AREAS) {
    const idx = map[area];
    permissions[area] = idx >= 0 ? normalizeLevel(row[idx], area) : 'None';
  }
  const activeRaw = map.Active >= 0 ? String(row[map.Active] || '').trim().toLowerCase() : 'yes';
  const active = activeRaw === 'yes' || activeRaw === 'true' || activeRaw === '1' || activeRaw === 'active';
  const role = map.Role >= 0 ? String(row[map.Role] || '').trim() || 'Custom' : 'Custom';
  const fullName = map['Full Name'] >= 0 ? String(row[map['Full Name']] || '').trim() : '';
  return { email, fullName, role, active, permissions };
}

function canReadArea(permissions, area) {
  const lvl = permissions && permissions[area];
  return lvl === 'View' || lvl === 'Edit';
}

function canEditArea(permissions, area) {
  const lvl = permissions && permissions[area];
  return lvl === 'Edit';
}

async function rawForwardGas(payload) {
  const targetUrl = readConfiguredGasUrl();
  if (!isValidGasUrl(targetUrl)) {
    return {
      status: 500,
      payload: { error: 'Google Apps Script apiUrl is missing or invalid in config.json.' },
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    let currentUrl = targetUrl;
    let currentMethod = 'POST';
    let upstream = null;
    let echoHopUrl = '';
    let lastHopLabel = 'POST';

    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      lastHopLabel = currentMethod === 'POST' ? 'POST' : (echoHopUrl ? 'GET echo' : 'GET redirect');
      const fetchOpts = {
        method: currentMethod,
        redirect: 'manual',
        headers: { Accept: 'application/json, text/plain, */*' },
        signal: controller.signal,
      };
      if (currentMethod === 'POST') {
        fetchOpts.headers['Content-Type'] = 'text/plain;charset=utf-8';
        fetchOpts.body = JSON.stringify(payload);
      }

      upstream = await fetch(currentUrl, fetchOpts);

      if (upstream.status >= 300 && upstream.status < 400) {
        const nextUrl = parseSafeRedirect(upstream.headers.get('location'), currentUrl);
        if (!nextUrl) {
          return {
            status: 502,
            payload: { error: `Google Apps Script returned HTTP ${upstream.status} without a valid redirect location.` },
          };
        }
        if (nextUrl.hostname === 'accounts.google.com') {
          return {
            status: 502,
            payload: {
              error: 'Google Apps Script redirected to Google Sign-In. Open Apps Script > Deploy > Manage deployments > Edit, set Who has access to "Anyone", and redeploy.',
            },
          };
        }
        if (nextUrl.protocol !== 'https:' || !ALLOWED_REDIRECT_HOSTS.has(nextUrl.hostname)) {
          return {
            status: 502,
            payload: { error: `Unexpected redirect host from Google Apps Script: ${nextUrl.hostname}` },
          };
        }
        currentUrl = nextUrl.toString();
        if (upstream.status === 301 || upstream.status === 302 || upstream.status === 303) {
          currentMethod = 'GET';
          if (nextUrl.hostname === 'script.googleusercontent.com') {
            echoHopUrl = currentUrl;
          }
        }
        continue;
      }

      break;
    }

    if (!upstream) {
      return { status: 502, payload: { error: 'No response from Google Apps Script.' } };
    }

    let raw = await upstream.text();

    if (echoHopUrl && (!upstream.ok || /<!doctype|<html/i.test(raw))) {
      await sleep(350);
      const retryRes = await fetch(echoHopUrl, {
        method: 'GET',
        redirect: 'manual',
        headers: { Accept: 'application/json, text/plain, */*' },
        signal: controller.signal,
      });
      if (retryRes.ok) {
        const retryText = await retryRes.text();
        if (retryText && !/<!doctype|<html/i.test(retryText)) {
          upstream = retryRes;
          raw = retryText;
        }
      }
    }

    if (!upstream.ok) {
      const htmlNote = /<!doctype|<html/i.test(raw) ? extractHtmlSummary(raw) : '';
      return {
        status: 502,
        payload: {
          error: htmlNote
            ? `Google Sheets endpoint returned HTTP ${upstream.status} on ${lastHopLabel}: ${htmlNote}`
            : `Google Sheets endpoint returned HTTP ${upstream.status} on ${lastHopLabel}.`,
        },
      };
    }

    let json;
    try {
      json = JSON.parse(raw);
    } catch {
      if (/<!doctype|<html/i.test(raw)) {
        const summary = extractHtmlSummary(raw);
        console.warn('[gas-proxy] HTML response on', lastHopLabel, 'HTTP', upstream.status, summary);
        const isAuth = /sign in|authorization|permission|accounts\.google|登入|授權|權限/i.test(summary);
        const hint = isAuth
          ? `Google Apps Script requires authorization (${summary || 'HTML page'}). In Apps Script, run any function once to authorize, then Deploy > Manage deployments > Edit > Execute as: "Me", Who has access: "Anyone".`
          : `Google Apps Script returned HTML on ${lastHopLabel} (HTTP ${upstream.status})${summary ? ': ' + summary : ''}.`;
        return { status: 502, payload: { error: hint } };
      }
      return { status: 502, payload: { error: 'Unexpected non-JSON response from Google Sheets endpoint.' } };
    }

    return { status: 200, payload: json };
  } catch (err) {
    const isAbort = err && err.name === 'AbortError';
    return {
      status: isAbort ? 504 : 502,
      payload: {
        error: isAbort
          ? 'Google Sheets request timed out. Please try again.'
          : 'Could not reach Google Sheets endpoint from server. ' + (err && err.message ? err.message : ''),
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchUsersAccessTable(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && usersCache && now - usersCacheTime < USERS_CACHE_TTL_MS) {
    return usersCache;
  }
  const res = await rawForwardGas({ action: 'list', sheet: USERS_SHEET_NAME });
  if (res.status !== 200) {
    return { sheetReady: false, error: res.payload?.error || 'Could not load Users & Access sheet.', users: new Map() };
  }
  if (res.payload && res.payload.error) {
    const isMissingSheet = /unknown sheet|not found/i.test(String(res.payload.error));
    const entry = {
      sheetReady: !isMissingSheet,
      error: String(res.payload.error),
      users: new Map(),
    };
    if (isMissingSheet) {
      usersCache = entry;
      usersCacheTime = now;
    }
    return entry;
  }
  const values = Array.isArray(res.payload?.values) ? res.payload.values : [];
  if (values.length === 0) {
    const entry = { sheetReady: true, error: null, users: new Map() };
    usersCache = entry;
    usersCacheTime = now;
    return entry;
  }
  const headers = values[0].map((h) => String(h || '').trim());
  const emailIdx = headers.indexOf('Email');
  const users = new Map();
  if (emailIdx >= 0) {
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      if (!Array.isArray(row)) continue;
      const email = String(row[emailIdx] || '').trim().toLowerCase();
      if (!email || !email.includes('@')) continue;
      users.set(email, buildUserRecordFromSheet(email, headers, row));
    }
  }
  const entry = { sheetReady: true, error: null, users };
  usersCache = entry;
  usersCacheTime = now;
  return entry;
}

export async function resolveUserAccess(verifiedUser, forceRefresh = false) {
  const email = verifiedUser.email.toLowerCase();
  const isBootstrapOwner = BOOTSTRAP_ADMINS.has(email);
  const table = await fetchUsersAccessTable(forceRefresh);

  if (!table.sheetReady) {
    if (isBootstrapOwner) {
      return {
        authorized: true,
        email,
        fullName: verifiedUser.name || 'Administrator',
        role: 'Admin',
        active: true,
        permissions: makeAllAdminPermissions(),
        sheetReady: false,
        sheetNotice: 'Users & Access sheet is not deployed in Apps Script yet. Update vercel.gs and deploy a New Version.',
      };
    }
    return {
      authorized: false,
      email,
      reason: 'Access control sheet is not ready yet. Please contact the administrator (aqasteamchat@gmail.com).',
      sheetReady: false,
    };
  }

  const record = table.users.get(email);
  if (record) {
    if (!record.active) {
      return {
        authorized: false,
        email,
        fullName: record.fullName || verifiedUser.name,
        role: record.role,
        active: false,
        reason: 'Your account has been deactivated by the administrator.',
        sheetReady: true,
      };
    }
    // Always protect bootstrap owner from accidental complete lockout
    if (isBootstrapOwner) {
      record.permissions['Users & Access'] = 'Edit';
    }
    return {
      authorized: true,
      email,
      fullName: record.fullName || verifiedUser.name,
      role: record.role,
      active: true,
      permissions: record.permissions,
      sheetReady: true,
    };
  }

  if (isBootstrapOwner) {
    return {
      authorized: true,
      email,
      fullName: verifiedUser.name || 'Administrator',
      role: 'Admin',
      active: true,
      permissions: makeAllAdminPermissions(),
      sheetReady: true,
    };
  }

  return {
    authorized: false,
    email,
    reason: 'Your Google account is not yet authorized for this workspace. Ask the admin to add your email in Users & Access.',
    sheetReady: true,
  };
}

export async function proxyGasRequest(payload, bearerToken = '') {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { status: 400, payload: { error: 'Invalid JSON request body.' } };
  }

  const firebaseCfg = readFirebaseConfig();
  const action = String(payload.action || '').trim();
  const sheet = String(payload.sheet || '').trim();

  // Require verified Google / Firebase sign-in token when Firebase is configured
  let verifiedUser = null;
  let access = null;
  if (firebaseCfg && firebaseCfg.projectId) {
    if (!bearerToken) {
      return {
        status: 401,
        payload: { error: 'Sign in with Google to access Sastha Medistek registers.' },
      };
    }
    try {
      verifiedUser = await verifyFirebaseIdToken(bearerToken);
    } catch (err) {
      return {
        status: 401,
        payload: { error: err && err.message ? err.message : 'Invalid sign-in session.' },
      };
    }

    const forceFresh = action === 'myPermissions' && Boolean(payload.refresh);
    access = await resolveUserAccess(verifiedUser, forceFresh);

    if (action === 'myPermissions') {
      return {
        status: 200,
        payload: {
          ok: true,
          user: {
            email: verifiedUser.email,
            name: verifiedUser.name,
            picture: verifiedUser.picture,
          },
          ...access,
        },
      };
    }

    if (!access.authorized) {
      return {
        status: 403,
        payload: { error: access.reason || 'Access denied for this Google account.' },
      };
    }

    // Per-area RBAC enforcement on server
    if (action === 'list' && sheet) {
      const allowedAreas = SHEET_READ_AREAS[sheet] || [];
      if (allowedAreas.length > 0 && !allowedAreas.some((a) => canReadArea(access.permissions, a))) {
        return {
          status: 403,
          payload: { error: `You do not have View access to "${sheet}".` },
        };
      }
    } else if (action === 'exportCsv' && sheet) {
      const allowedAreas = SHEET_READ_AREAS[sheet] || [];
      if (allowedAreas.length > 0 && !allowedAreas.some((a) => canReadArea(access.permissions, a))) {
        return {
          status: 403,
          payload: { error: `You do not have permission to export "${sheet}".` },
        };
      }
    } else if (!READ_ACTIONS.has(action)) {
      if (sheet && SHEET_WRITE_AREAS[sheet] !== undefined) {
        const writeAreas = SHEET_WRITE_AREAS[sheet];
        if (!writeAreas.some((a) => canEditArea(access.permissions, a))) {
          return {
            status: 403,
            payload: { error: `View-only access: you cannot edit "${sheet}".` },
          };
        }
      } else if (ACTION_WRITE_AREAS[action]) {
        const writeAreas = ACTION_WRITE_AREAS[action];
        if (!writeAreas.some((a) => canEditArea(access.permissions, a))) {
          return {
            status: 403,
            payload: { error: `You do not have Edit permission to run "${action}".` },
          };
        }
      }
    }
  } else if (action === 'myPermissions') {
    return {
      status: 200,
      payload: {
        ok: true,
        authorized: true,
        role: 'Admin',
        active: true,
        permissions: makeAllAdminPermissions(),
        sheetReady: false,
      },
    };
  }

  const res = await rawForwardGas(payload);

  // Invalidate cached permissions whenever Users & Access sheet is written
  const isUsersMutation =
    sheet === USERS_SHEET_NAME ||
    action === 'upsertUserAccess' ||
    action === 'ensureUsersAccessSheet';
  if (isUsersMutation && !READ_ACTIONS.has(action) && res.status === 200 && !res.payload?.error) {
    usersCache = null;
    usersCacheTime = 0;
  }

  return res;
}
