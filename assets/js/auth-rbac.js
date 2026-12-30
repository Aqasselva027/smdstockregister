import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  browserLocalPersistence,
  setPersistence,
  onAuthStateChanged,
  getRedirectResult,
  signInWithCredential,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';

const USERS_SHEET_NAME = 'Users & Access';
const BOOTSTRAP_ADMINS = ['aqasteamchat@gmail.com'];

const AREAS = [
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

const USERS_HEADERS = [
  'Email',
  'Full Name',
  'Role',
  'Active',
  ...AREAS,
  'Last Login',
  'Updated By',
  'Notes',
];

const ROLE_PRESETS = {
  Admin: {
    'Inward Register': 'Edit',
    'Master Inventory': 'Edit',
    'Outward Issue Log': 'Edit',
    AVL: 'Edit',
    'Stock Summary & ROP': 'View',
    'ISO Alerts': 'Edit',
    'Gate Pass & Activity': 'Edit',
    'GRN & Barcode': 'Edit',
    'Documents Studio': 'Edit',
    'Service Report': 'Edit',
    'Users & Access': 'Edit',
  },
  Storekeeper: {
    'Inward Register': 'Edit',
    'Master Inventory': 'Edit',
    'Outward Issue Log': 'Edit',
    AVL: 'View',
    'Stock Summary & ROP': 'View',
    'ISO Alerts': 'View',
    'Gate Pass & Activity': 'Edit',
    'GRN & Barcode': 'Edit',
    'Documents Studio': 'View',
    'Service Report': 'None',
    'Users & Access': 'None',
  },
  'Service Engineer': {
    'Inward Register': 'None',
    'Master Inventory': 'View',
    'Outward Issue Log': 'View',
    AVL: 'None',
    'Stock Summary & ROP': 'View',
    'ISO Alerts': 'View',
    'Gate Pass & Activity': 'Edit',
    'GRN & Barcode': 'None',
    'Documents Studio': 'View',
    'Service Report': 'Edit',
    'Users & Access': 'None',
  },
  'Sales & Docs': {
    'Inward Register': 'None',
    'Master Inventory': 'View',
    'Outward Issue Log': 'None',
    AVL: 'View',
    'Stock Summary & ROP': 'View',
    'ISO Alerts': 'None',
    'Gate Pass & Activity': 'View',
    'GRN & Barcode': 'None',
    'Documents Studio': 'Edit',
    'Service Report': 'View',
    'Users & Access': 'None',
  },
  Viewer: {
    'Inward Register': 'View',
    'Master Inventory': 'View',
    'Outward Issue Log': 'View',
    AVL: 'View',
    'Stock Summary & ROP': 'View',
    'ISO Alerts': 'View',
    'Gate Pass & Activity': 'View',
    'GRN & Barcode': 'View',
    'Documents Studio': 'View',
    'Service Report': 'View',
    'Users & Access': 'None',
  },
};

const OAUTH_SCOPES = [
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
];

let appInstance = null;
let authInstance = null;
let providerInstance = null;
let isSigningIn = false;

// Strictly in-memory access token cache (never stored in localStorage / sessionStorage)
let cachedAccessToken = null;

let currentUser = null;
let currentAccess = null;
let initPromise = null;
let configCache = null;

function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function makeAllAdminPermissions() {
  return { ...ROLE_PRESETS.Admin };
}

function makeEmptyPermissions() {
  const perms = {};
  AREAS.forEach((a) => {
    perms[a] = 'None';
  });
  return perms;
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

function ensureGateStyles() {
  if (document.getElementById('smdAuthGateStyles')) return;
  const style = document.createElement('style');
  style.id = 'smdAuthGateStyles';
  style.textContent = `
    .smd-auth-gate {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background:
        radial-gradient(circle at 12% 18%, rgba(11,110,110,0.14), transparent 44%),
        radial-gradient(circle at 88% 82%, rgba(31,53,80,0.14), transparent 42%),
        var(--bg, #f4f7f9);
      font-family: "DM Sans", "Inter", system-ui, -apple-system, sans-serif;
      color: var(--text, #0f172a);
    }
    html.dark .smd-auth-gate {
      background:
        radial-gradient(circle at 12% 18%, rgba(20,184,166,0.14), transparent 44%),
        radial-gradient(circle at 88% 82%, rgba(56,189,248,0.08), transparent 42%),
        #0b1117;
      color: #f1f5f9;
    }
    .smd-auth-card {
      width: 100%;
      max-width: 440px;
      background: var(--surface, #ffffff);
      border: 1px solid var(--border, #e2e8f0);
      border-radius: 16px;
      padding: 32px 28px 28px;
      box-shadow: 0 22px 48px rgba(15, 23, 42, 0.14);
      text-align: center;
    }
    html.dark .smd-auth-card {
      background: #111820;
      border-color: #1e293b;
      box-shadow: 0 24px 56px rgba(0, 0, 0, 0.55);
    }
    .smd-auth-logos {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      margin-bottom: 18px;
    }
    .smd-auth-logos img {
      height: 44px;
      width: auto;
      object-fit: contain;
    }
    .smd-auth-divider {
      width: 1px;
      height: 30px;
      background: var(--border-strong, #cbd5e1);
    }
    .smd-auth-eyebrow {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #0b6e6e;
      margin: 0 0 6px;
    }
    html.dark .smd-auth-eyebrow {
      color: #2dd4bf;
    }
    .smd-auth-title {
      font-family: "Plus Jakarta Sans", "Inter", system-ui, sans-serif;
      font-size: 22px;
      font-weight: 700;
      margin: 0 0 8px;
      line-height: 1.25;
      color: inherit;
    }
    .smd-auth-sub {
      font-size: 13.5px;
      line-height: 1.55;
      color: var(--text-secondary, #475569);
      margin: 0 0 22px;
    }
    html.dark .smd-auth-sub {
      color: #cbd5e1;
    }
    .smd-auth-caps {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      text-align: left;
      margin: 0 0 22px;
      padding: 12px 14px;
      border-radius: 10px;
      background: var(--surface-muted, #f1f5f9);
      border: 1px solid var(--border, #e2e8f0);
      font-size: 12px;
      color: var(--text-secondary, #334155);
    }
    html.dark .smd-auth-caps {
      background: #0d131a;
      border-color: #1e293b;
      color: #cbd5e1;
    }
    .smd-auth-caps span {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .smd-auth-caps b {
      color: #0b6e6e;
      font-weight: 700;
    }
    html.dark .smd-auth-caps b {
      color: #2dd4bf;
    }
    .smd-auth-notice {
      margin: 14px 0 0;
      padding: 10px 12px;
      border-radius: 8px;
      background: #fff1f2;
      border: 1px solid #fecdd3;
      color: #be123c;
      font-size: 12.5px;
      line-height: 1.45;
      text-align: left;
    }
    html.dark .smd-auth-notice {
      background: rgba(136, 19, 55, 0.28);
      border-color: rgba(244, 63, 94, 0.35);
      color: #fda4af;
    }
    .smd-auth-info {
      margin: 14px 0 0;
      padding: 10px 12px;
      border-radius: 8px;
      background: #f0fdfa;
      border: 1px solid #99f6e4;
      color: #0f766e;
      font-size: 12px;
      line-height: 1.45;
      text-align: left;
    }
    .smd-auth-user-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border-radius: 999px;
      background: var(--surface-muted, #f1f5f9);
      border: 1px solid var(--border, #e2e8f0);
      font-size: 12.5px;
      font-weight: 600;
      margin-bottom: 14px;
    }
    .smd-auth-btn-row {
      display: flex;
      gap: 10px;
      justify-content: center;
      margin-top: 16px;
      flex-wrap: wrap;
    }
    .smd-auth-sec-btn {
      padding: 9px 16px;
      border-radius: 8px;
      border: 1px solid var(--border-strong, #cbd5e1);
      background: var(--surface, #fff);
      color: var(--text, #0f172a);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .smd-auth-sec-btn:hover {
      background: var(--surface-muted, #f1f5f9);
    }
    .smd-auth-sec-btn.primary {
      background: #0b6e6e;
      border-color: #0b6e6e;
      color: #fff;
    }
    .smd-auth-sec-btn.primary:hover {
      background: #095959;
    }
    .smd-auth-foot {
      margin-top: 18px;
      font-size: 11.5px;
      color: var(--text-muted, #64748b);
    }
    .smd-auth-spinner {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 3px solid var(--border, #e2e8f0);
      border-top-color: #0b6e6e;
      animation: smdAuthSpin 0.8s linear infinite;
      margin: 12px auto 14px;
    }
    @keyframes smdAuthSpin { to { transform: rotate(360deg); } }

    /* Official Google Sign-In Material Button */
    .gsi-material-button {
      -moz-user-select: none;
      -webkit-user-select: none;
      -ms-user-select: none;
      -webkit-appearance: none;
      background-color: #ffffff;
      background-image: none;
      border: 1px solid #747775;
      border-radius: 20px;
      box-sizing: border-box;
      color: #1f1f1f;
      cursor: pointer;
      font-family: "Roboto", "DM Sans", arial, sans-serif;
      font-size: 14px;
      font-weight: 500;
      height: 44px;
      letter-spacing: 0.25px;
      outline: none;
      overflow: hidden;
      padding: 0 18px;
      position: relative;
      text-align: center;
      transition: background-color .218s, border-color .218s, box-shadow .218s;
      vertical-align: middle;
      white-space: nowrap;
      width: 100%;
      max-width: 320px;
      margin: 0 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .gsi-material-button:hover {
      box-shadow: 0 1px 2px 0 rgba(60, 64, 67, .30), 0 1px 3px 1px rgba(60, 64, 67, .15);
      background-color: #f8fafd;
    }
    .gsi-material-button:disabled {
      cursor: wait;
      opacity: 0.65;
    }
    .gsi-material-button-content-wrapper {
      align-items: center;
      display: flex;
      flex-direction: row;
      flex-wrap: nowrap;
      height: 100%;
      justify-content: center;
      position: relative;
      width: 100%;
      gap: 10px;
    }
    .gsi-material-button-icon {
      height: 20px;
      width: 20px;
      min-width: 20px;
    }
    .gsi-material-button-contents {
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `;
  document.head.appendChild(style);
}

function getOrCreateGateEl() {
  ensureGateStyles();
  let el = document.getElementById('smdAuthGate');
  if (!el) {
    el = document.createElement('div');
    el.id = 'smdAuthGate';
    el.className = 'smd-auth-gate';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Google Sign-In');
    document.body.appendChild(el);
  }
  return el;
}

function hideGate() {
  const el = document.getElementById('smdAuthGate');
  if (el) el.remove();
  document.body.classList.remove('smd-auth-locked');
}

function lockPageBehindGate() {
  document.body.classList.add('smd-auth-locked');
}

function renderLoadingGate(message = 'Checking Google sign-in…') {
  lockPageBehindGate();
  const el = getOrCreateGateEl();
  el.innerHTML = `
    <div class="smd-auth-card">
      <div class="smd-auth-logos">
        <img src="/assets/smd-logo.png" alt="Sastha Medistek" />
        <span class="smd-auth-divider"></span>
        <img src="/assets/arramex-logo.png" alt="ArrameX" />
      </div>
      <div class="smd-auth-spinner" aria-hidden="true"></div>
      <p class="smd-auth-eyebrow">ISO 13485 Workspace</p>
      <h1 class="smd-auth-title">Sastha Medistek</h1>
      <p class="smd-auth-sub" style="margin-bottom:0">${esc(message)}</p>
    </div>
  `;
}

function googleButtonHtml(label = 'Sign in with Google', disabled = false) {
  return `
    <button type="button" class="gsi-material-button" id="smdGsiBtn" ${disabled ? 'disabled' : ''}>
      <div class="gsi-material-button-state"></div>
      <div class="gsi-material-button-content-wrapper">
        <div class="gsi-material-button-icon">
          <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style="display:block;">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
            <path fill="none" d="M0 0h48v48H0z"></path>
          </svg>
        </div>
        <span class="gsi-material-button-contents">${esc(label)}</span>
      </div>
    </button>
  `;
}

function safeCurrentUrl() {
  try {
    const u = new URL(window.location.href);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : '';
  } catch {
    return '';
  }
}

function canUsePopup() {
  try {
    return typeof window.open === 'function';
  } catch {
    return false;
  }
}

function isEmbeddedFrame() {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function isMobileOrInAppBrowser() {
  const ua = (navigator && navigator.userAgent) || '';
  return /Android|iPhone|iPad|iPod|\bwv\b|WebView|FBAN|FBAV|Instagram|WhatsApp|LinkedInApp|Twitter|Line\/|MicroMessenger/i.test(ua);
}

const REDIR_FLAG_KEY = 'smd_redir_attempt';

function setRedirectAttemptFlag() {
  try { sessionStorage.setItem(REDIR_FLAG_KEY, '1'); } catch {}
}

function consumeRedirectAttemptFlag() {
  try {
    const val = sessionStorage.getItem(REDIR_FLAG_KEY);
    if (val) sessionStorage.removeItem(REDIR_FLAG_KEY);
    return val === '1';
  } catch {
    return false;
  }
}

function isPopupUnavailableError(err) {
  const code = err && err.code ? String(err.code) : '';
  const msg = err && err.message ? String(err.message) : String(err || '');
  return (
    code === 'auth/popup-blocked' ||
    code === 'auth/operation-not-supported-in-this-environment' ||
    code === 'auth/web-storage-unsupported' ||
    /window\.open|open is not a function|not a function|popup.*not.*supported|popup.*blocked/i.test(msg)
  );
}

function describeSignInError(err) {
  const code = err && err.code ? String(err.code) : '';
  const host = window.location.hostname || '';
  if (code === 'auth/unauthorized-domain') {
    return {
      text: `This domain (${host}) is not authorized in Firebase Sign-In yet. Add "${host}" under Firebase Console → Authentication → Settings → Authorized domains (project: psyched-cab-455705-e7).`,
      copyHost: host,
      showOpenTab: false,
      showCopyLink: false,
      showRedirectBtn: false,
    };
  }
  if (code === 'smd/open-in-browser') {
    return {
      text: 'This window blocks Google Sign-In pop-ups. Use the Google button below, open this link in Chrome/Safari, or copy the link.',
      copyHost: '',
      showOpenTab: true,
      showCopyLink: true,
      showRedirectBtn: true,
    };
  }
  if (code === 'auth/popup-closed-by-user') {
    return {
      text: 'Sign-in window was closed before finishing. Please try again.',
      copyHost: '',
      showOpenTab: false,
      showCopyLink: false,
      showRedirectBtn: false,
    };
  }
  if (isPopupUnavailableError(err)) {
    return {
      text: 'Pop-up sign-in is blocked or unavailable in this browser. Open this link directly in Chrome or Safari (or allow pop-ups / third-party cookies for firebaseapp.com).',
      copyHost: '',
      showOpenTab: true,
      showCopyLink: true,
      showRedirectBtn: true,
    };
  }
  return {
    text: (err && err.message) || 'Could not complete Google Sign-In. Please try again.',
    copyHost: '',
    showOpenTab: false,
    showCopyLink: false,
    showRedirectBtn: false,
  };
}

let gisLoadPromise = null;

function loadGisScript() {
  if (window.google && window.google.accounts && window.google.accounts.id) {
    return Promise.resolve(true);
  }
  if (gisLoadPromise) return gisLoadPromise;
  gisLoadPromise = new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.defer = true;
    s.onload = () => resolve(Boolean(window.google && window.google.accounts && window.google.accounts.id));
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
  return gisLoadPromise;
}

async function mountGisButtonIfAvailable(container) {
  if (!container) return;
  try {
    await ensureFirebaseInitialized();
    const clientId = configCache && configCache.oAuthClientId ? String(configCache.oAuthClientId).trim() : '';
    if (!clientId) return;
    const ok = await loadGisScript();
    if (!ok || !container.isConnected) return;

    window.google.accounts.id.initialize({
      client_id: clientId,
      use_fedcm_for_prompt: true,
      auto_select: false,
      callback: async (response) => {
        if (!response || !response.credential) return;
        isSigningIn = true;
        renderLoadingGate('Completing Google sign-in…');
        try {
          const cred = GoogleAuthProvider.credential(response.credential);
          const result = await signInWithCredential(authInstance, cred);
          currentUser = result.user;
        } catch (err) {
          const info = describeSignInError(err);
          renderSignedOutGate(info.text, false, info);
        } finally {
          isSigningIn = false;
        }
      },
    });
    container.textContent = '';
    window.google.accounts.id.renderButton(container, {
      theme: 'outline',
      size: 'large',
      shape: 'pill',
      text: 'continue_with',
      width: 280,
    });
  } catch {
    // Keep standard sign-in button silently if GIS is unavailable or blocked
  }
}

function renderSignedOutGate(notice = '', busy = false, options = null) {
  lockPageBehindGate();
  const el = getOrCreateGateEl();
  const opts = options || {};
  const openUrl = safeCurrentUrl();
  const copyHost = opts.copyHost || '';
  const showOpenTab = Boolean(opts.showOpenTab && openUrl);
  const showCopyLink = Boolean(opts.showCopyLink && openUrl);
  const showRedirectBtn = Boolean(opts.showRedirectBtn);
  const showHelpers = Boolean(copyHost || showOpenTab || showCopyLink || showRedirectBtn);
  el.innerHTML = `
    <div class="smd-auth-card">
      <div class="smd-auth-logos">
        <img src="/assets/smd-logo.png" alt="Sastha Medistek" />
        <span class="smd-auth-divider"></span>
        <img src="/assets/arramex-logo.png" alt="ArrameX" />
      </div>
      <p class="smd-auth-eyebrow">Sastha Medistek Devices</p>
      <h1 class="smd-auth-title">Sign in to Stock &amp; Documents</h1>
      <p class="smd-auth-sub">
        Use your approved Google account to access live Google Sheets registers, Gate Pass logs, and Documents Studio based on your assigned View or Edit role.
      </p>
      <div class="smd-auth-caps">
        <span><b>✓</b> Inward &amp; Master Stock</span>
        <span><b>✓</b> Gate Pass &amp; Activity</span>
        <span><b>✓</b> GRN &amp; ISO Alerts</span>
        <span><b>✓</b> Role-based Edit / View</span>
      </div>
      ${googleButtonHtml(busy ? (opts.busyLabel || 'Opening Google Sign-In…') : 'Sign in with Google', busy)}
      <div id="smdGisFallback" style="display:flex;justify-content:center;margin-top:12px;"></div>
      ${notice ? `<div class="smd-auth-notice" role="alert">${esc(notice)}</div>` : ''}
      ${showHelpers ? `
        <div class="smd-auth-btn-row" style="margin-top:12px;">
          ${copyHost ? `<button type="button" class="smd-auth-sec-btn primary" id="smdAuthCopyDomainBtn">Copy Domain</button>` : ''}
          ${showOpenTab ? `<a href="${esc(openUrl)}" target="_blank" rel="noopener noreferrer" class="smd-auth-sec-btn primary" style="text-decoration:none;">Open in Browser</a>` : ''}
          ${showCopyLink ? `<button type="button" class="smd-auth-sec-btn" id="smdAuthCopyLinkBtn">Copy Link</button>` : ''}
          ${showRedirectBtn ? `<button type="button" class="smd-auth-sec-btn" id="smdAuthRedirectBtn">Try Redirect</button>` : ''}
        </div>
      ` : ''}
      <p class="smd-auth-foot">Access is controlled by your administrator in the <strong>Users &amp; Access</strong> sheet.</p>
    </div>
  `;
  const btn = el.querySelector('#smdGsiBtn');
  if (btn) {
    btn.onclick = () => {
      // Trigger sign-in directly inside click gesture (no unnecessary await before popup)
      const promise = signInWithGoogle();
      renderSignedOutGate('', true, {
        busyLabel: canUsePopup() ? 'Opening Google Sign-In…' : 'Checking sign-in options…',
      });
      promise
        .then((res) => {
          if (res && res.redirected) {
            renderLoadingGate('Redirecting to Google Sign-In…');
          }
        })
        .catch((err) => {
          const info = describeSignInError(err);
          renderSignedOutGate(info.text, false, info);
        });
    };
  }
  const gisBox = el.querySelector('#smdGisFallback');
  if (gisBox && !busy && (!canUsePopup() || opts.showCopyLink || opts.showOpenTab)) {
    mountGisButtonIfAvailable(gisBox);
  }
  const copyBtn = el.querySelector('#smdAuthCopyDomainBtn');
  if (copyBtn && copyHost) {
    copyBtn.onclick = async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(copyHost);
          copyBtn.textContent = 'Copied!';
        } else {
          copyBtn.textContent = copyHost;
        }
      } catch {
        copyBtn.textContent = copyHost;
      }
    };
  }
  const copyLinkBtn = el.querySelector('#smdAuthCopyLinkBtn');
  if (copyLinkBtn && openUrl) {
    copyLinkBtn.onclick = async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(openUrl);
          copyLinkBtn.textContent = 'Link Copied!';
        } else {
          copyLinkBtn.textContent = 'Copy URL bar';
        }
      } catch {
        copyLinkBtn.textContent = 'Copy URL bar';
      }
    };
  }
  const redirBtn = el.querySelector('#smdAuthRedirectBtn');
  if (redirBtn) {
    redirBtn.onclick = () => {
      renderLoadingGate('Redirecting to Google Sign-In…');
      signInWithGoogleRedirect().catch((err) => {
        const info = describeSignInError(err);
        renderSignedOutGate(info.text, false, info);
      });
    };
  }
}

function renderUnauthorizedGate(email, reason, onRetry) {
  lockPageBehindGate();
  const el = getOrCreateGateEl();
  el.innerHTML = `
    <div class="smd-auth-card">
      <div class="smd-auth-logos">
        <img src="/assets/smd-logo.png" alt="Sastha Medistek" />
        <span class="smd-auth-divider"></span>
        <img src="/assets/arramex-logo.png" alt="ArrameX" />
      </div>
      <div class="smd-auth-user-pill">Signed in as ${esc(email)}</div>
      <p class="smd-auth-eyebrow" style="color:#be123c">Access Required</p>
      <h1 class="smd-auth-title">Account Not Authorized</h1>
      <p class="smd-auth-sub">${esc(reason || 'Your Google account has not been granted access yet. Ask your administrator to add your email to the Users & Access sheet.')}</p>
      <div class="smd-auth-btn-row">
        <button type="button" class="smd-auth-sec-btn primary" id="smdAuthRetryBtn">Check Access Again</button>
        <button type="button" class="smd-auth-sec-btn" id="smdAuthSwitchBtn">Sign Out</button>
      </div>
      <p class="smd-auth-foot">Admin contact: <strong>aqasteamchat@gmail.com</strong></p>
    </div>
  `;
  const retryBtn = el.querySelector('#smdAuthRetryBtn');
  const switchBtn = el.querySelector('#smdAuthSwitchBtn');
  if (retryBtn) retryBtn.onclick = () => onRetry();
  if (switchBtn) switchBtn.onclick = () => signOut();
}

async function loadFirebaseConfig() {
  if (configCache) return configCache;
  const res = await fetch('/firebase-applet-config.json', { cache: 'no-store' });
  if (!res.ok) throw new Error('Could not load firebase-applet-config.json');
  configCache = await res.json();
  return configCache;
}

async function fetchPermissionsFromServer(user, forceRefresh = false) {
  const idToken = await user.getIdToken(false);
  try {
    const res = await fetch('/api/gas', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ action: 'myPermissions', refresh: forceRefresh }),
    });
    if (res.status !== 404 && res.status !== 405) {
      const data = await res.json().catch(() => ({}));
      if (res.ok && data && typeof data.authorized === 'boolean') {
        return data;
      }
      if (res.status === 401) {
        const freshToken = await user.getIdToken(true);
        const retryRes = await fetch('/api/gas', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${freshToken}`,
          },
          body: JSON.stringify({ action: 'myPermissions', refresh: forceRefresh }),
        });
        const retryData = await retryRes.json().catch(() => ({}));
        if (retryRes.ok && retryData && typeof retryData.authorized === 'boolean') {
          return retryData;
        }
        throw new Error(retryData.error || 'Session expired. Please sign in again.');
      }
      throw new Error(data.error || `Permission check failed (${res.status}).`);
    }
  } catch (err) {
    if (err && err.message && !/failed to fetch|networkerror|load failed/i.test(err.message)) {
      throw err;
    }
  }

  // Static-host fallback (when /api/gas is unavailable)
  const email = String(user.email || '').trim().toLowerCase();
  const isOwner = BOOTSTRAP_ADMINS.includes(email);
  try {
    const appCfg = await fetch('/config.json', { cache: 'no-store' }).then((r) => r.json());
    const directRes = await fetch(appCfg.apiUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'list', sheet: USERS_SHEET_NAME }),
    });
    const json = await directRes.json();
    if (json && json.error) {
      if (isOwner) {
        return {
          authorized: true,
          email,
          fullName: user.displayName || 'Administrator',
          role: 'Admin',
          active: true,
          permissions: makeAllAdminPermissions(),
          sheetReady: false,
          sheetNotice: 'Users & Access sheet is not deployed in Apps Script yet.',
        };
      }
      return {
        authorized: false,
        email,
        reason: 'Access control sheet is not ready yet. Contact aqasteamchat@gmail.com.',
        sheetReady: false,
      };
    }
    const vals = Array.isArray(json.values) ? json.values : [];
    const headers = vals[0] ? vals[0].map((h) => String(h || '').trim()) : [];
    const emailIdx = headers.indexOf('Email');
    for (let i = 1; i < vals.length; i++) {
      const r = vals[i];
      if (!r || String(r[emailIdx] || '').trim().toLowerCase() !== email) continue;
      const activeIdx = headers.indexOf('Active');
      const activeRaw = activeIdx >= 0 ? String(r[activeIdx] || '').trim().toLowerCase() : 'yes';
      const active = activeRaw === 'yes' || activeRaw === 'true' || activeRaw === '1';
      if (!active) {
        return {
          authorized: false,
          email,
          reason: 'Your account has been deactivated by the administrator.',
          sheetReady: true,
        };
      }
      const permissions = makeEmptyPermissions();
      AREAS.forEach((a) => {
        const idx = headers.indexOf(a);
        permissions[a] = idx >= 0 ? normalizeLevel(r[idx], a) : 'None';
      });
      if (isOwner) permissions['Users & Access'] = 'Edit';
      const roleIdx = headers.indexOf('Role');
      const nameIdx = headers.indexOf('Full Name');
      return {
        authorized: true,
        email,
        fullName: nameIdx >= 0 ? String(r[nameIdx] || '').trim() || user.displayName || '' : user.displayName || '',
        role: roleIdx >= 0 ? String(r[roleIdx] || '').trim() || 'Custom' : 'Custom',
        active: true,
        permissions,
        sheetReady: true,
      };
    }
  } catch {
    // ignore fallback fetch failure
  }

  if (isOwner) {
    return {
      authorized: true,
      email,
      fullName: user.displayName || 'Administrator',
      role: 'Admin',
      active: true,
      permissions: makeAllAdminPermissions(),
      sheetReady: false,
    };
  }
  return {
    authorized: false,
    email,
    reason: 'Your Google account is not yet authorized for this workspace.',
    sheetReady: true,
  };
}

async function ensureFirebaseInitialized() {
  if (authInstance) return;
  const fbCfg = await loadFirebaseConfig();
  appInstance = initializeApp(fbCfg);
  authInstance = getAuth(appInstance);
  try {
    await setPersistence(authInstance, browserLocalPersistence);
  } catch {
    // Browser may restrict localStorage; Firebase keeps its fallback persistence
  }
  providerInstance = new GoogleAuthProvider();
  OAUTH_SCOPES.forEach((scope) => providerInstance.addScope(scope));
  providerInstance.setCustomParameters({ prompt: 'select_account' });
}

function signInWithGoogleRedirect() {
  const start = () => {
    setRedirectAttemptFlag();
    return signInWithRedirect(authInstance, providerInstance).then(() => ({ redirected: true }));
  };
  if (authInstance && providerInstance) {
    isSigningIn = true;
    return start().finally(() => { isSigningIn = false; });
  }
  return ensureFirebaseInitialized().then(() => {
    isSigningIn = true;
    return start().finally(() => { isSigningIn = false; });
  });
}

function signInWithGoogle() {
  const run = () => {
    isSigningIn = true;
    const handlePopupFallback = (err) => {
      // Do NOT auto-redirect because modern browsers drop cross-domain firebaseapp.com redirect cookies.
      // Let describeSignInError present the zero-popup GIS button, Open in Browser, Copy Link, and optional Redirect.
      if (isPopupUnavailableError(err) && isEmbeddedFrame()) {
        const e = new Error('Embedded frame blocks popup sign-in.');
        e.code = 'smd/open-in-browser';
        throw e;
      }
      throw err;
    };

    if (!canUsePopup()) {
      const e = new Error('Popup sign-in is unavailable (window.open is not a function).');
      e.code = isEmbeddedFrame() ? 'smd/open-in-browser' : 'auth/popup-blocked';
      isSigningIn = false;
      return Promise.reject(e);
    }

    return signInWithPopup(authInstance, providerInstance)
      .then((result) => {
        const credential = GoogleAuthProvider.credentialFromResult(result);
        cachedAccessToken = credential && credential.accessToken ? credential.accessToken : null;
        currentUser = result.user;
        return result.user;
      })
      .catch(handlePopupFallback)
      .finally(() => { isSigningIn = false; });
  };

  // Keep popup call synchronous inside the click gesture when Firebase is already ready
  if (authInstance && providerInstance) {
    return run();
  }
  return ensureFirebaseInitialized().then(run);
}

async function signOut() {
  cachedAccessToken = null;
  currentUser = null;
  currentAccess = null;
  if (authInstance) {
    await fbSignOut(authInstance);
  }
  window.location.reload();
}

async function getIdToken(forceRefresh = false) {
  if (!authInstance || !authInstance.currentUser) return '';
  return await authInstance.currentUser.getIdToken(forceRefresh);
}

async function getAccessToken() {
  return cachedAccessToken;
}

function getUser() {
  if (!currentUser) return null;
  return {
    uid: currentUser.uid,
    email: String(currentUser.email || '').trim().toLowerCase(),
    displayName: (currentAccess && currentAccess.fullName) || currentUser.displayName || '',
    photoURL: currentUser.photoURL || '',
    role: (currentAccess && currentAccess.role) || '',
  };
}

function getPermissions() {
  return (currentAccess && currentAccess.permissions) || makeEmptyPermissions();
}

function canView(area) {
  if (!currentAccess || !currentAccess.authorized) return false;
  const lvl = currentAccess.permissions && currentAccess.permissions[area];
  return lvl === 'View' || lvl === 'Edit';
}

function canEdit(area) {
  if (!currentAccess || !currentAccess.authorized) return false;
  if (area === 'Stock Summary & ROP') return false;
  const lvl = currentAccess.permissions && currentAccess.permissions[area];
  return lvl === 'Edit';
}

function isAdmin() {
  return canEdit('Users & Access');
}

function getAccessState() {
  return currentAccess;
}

async function refreshPermissions() {
  if (!currentUser) return null;
  currentAccess = await fetchPermissionsFromServer(currentUser, true);
  return currentAccess;
}

function waitForAuthorizedUser() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    renderLoadingGate('Checking Google sign-in…');
    try {
      await ensureFirebaseInitialized();
    } catch (err) {
      renderSignedOutGate('Sign-in configuration failed to load: ' + (err?.message || err), false);
      return new Promise(() => {});
    }

    const cameFromRedirect = consumeRedirectAttemptFlag();
    let redirectNotice = null;
    let redirectUser = null;
    try {
      const redirRes = await getRedirectResult(authInstance);
      if (redirRes && redirRes.user) {
        const credential = GoogleAuthProvider.credentialFromResult(redirRes);
        cachedAccessToken = credential && credential.accessToken ? credential.accessToken : null;
        currentUser = redirRes.user;
        redirectUser = redirRes.user;
      }
    } catch (err) {
      redirectNotice = describeSignInError(err);
    }

    if (!redirectUser && !redirectNotice && cameFromRedirect && !authInstance.currentUser) {
      redirectNotice = {
        text: 'Your browser blocked the Google Sign-In redirect session (third-party cookies blocked for firebaseapp.com). Open this link in Chrome or Safari and allow pop-ups, or use the "Continue with Google" button below.',
        copyHost: '',
        showOpenTab: true,
        showCopyLink: true,
        showRedirectBtn: false,
      };
    }

    return new Promise((resolve) => {
      let resolved = false;
      const resolveAuthorized = async (user) => {
        currentUser = user;
        renderLoadingGate('Verifying access permissions…');
        try {
          const access = await fetchPermissionsFromServer(user, false);
          currentAccess = access;
          if (!access.authorized) {
            renderUnauthorizedGate(user.email || '', access.reason, () => {
              resolveAuthorized(user);
            });
            return;
          }
          hideGate();
          window.dispatchEvent(new CustomEvent('smd-auth-changed', { detail: { user: getUser(), access } }));
          if (!resolved) {
            resolved = true;
            resolve({ user: getUser(), access });
          }
        } catch (err) {
          renderUnauthorizedGate(
            user.email || '',
            err?.message || 'Could not verify your access right now. Please retry.',
            () => resolveAuthorized(user)
          );
        }
      };

      if (redirectUser) {
        resolveAuthorized(redirectUser);
      }

      onAuthStateChanged(authInstance, (user) => {
        if (user) {
          redirectNotice = null;
          if (redirectUser && user.uid === redirectUser.uid) {
            redirectUser = null;
            return;
          }
          resolveAuthorized(user);
        } else {
          if (redirectUser) return;
          cachedAccessToken = null;
          currentUser = null;
          currentAccess = null;
          if (!isSigningIn) {
            if (redirectNotice) {
              const info = redirectNotice;
              redirectNotice = null;
              renderSignedOutGate(info.text, false, info);
            } else {
              renderSignedOutGate('', false);
            }
          }
        }
      });
    });
  })();
  return initPromise;
}

window.SMDAuth = {
  USERS_SHEET_NAME,
  BOOTSTRAP_ADMINS,
  AREAS,
  USERS_HEADERS,
  ROLE_PRESETS,
  waitForAuthorizedUser,
  signInWithGoogle,
  signInWithGoogleRedirect,
  signOut,
  getIdToken,
  getAccessToken,
  getUser,
  getPermissions,
  getAccessState,
  refreshPermissions,
  canView,
  canEdit,
  isAdmin,
  normalizeLevel,
  makeEmptyPermissions,
};

window.addEventListener('unhandledrejection', (event) => {
  const reason = event && event.reason;
  if (isPopupUnavailableError(reason) && document.getElementById('smdAuthGate')) {
    event.preventDefault();
    const info = describeSignInError(reason);
    renderSignedOutGate(info.text, false, info);
  }
});

window.SMDAuthReady = waitForAuthorizedUser();
