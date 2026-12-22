import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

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

export async function proxyGasRequest(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { status: 400, payload: { error: 'Invalid JSON request body.' } };
  }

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
        // GAS web apps execute doPost on the initial POST and serve JSON on the redirected echo URL via GET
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

    // If the GET echo hop transiently returned HTML/5xx, retry only the safe GET echo URL once
    if (
      echoHopUrl &&
      (!upstream.ok || /<!doctype|<html/i.test(raw))
    ) {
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
