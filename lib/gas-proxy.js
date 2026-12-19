import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_GAS_PREFIX = 'https://script.google.com/macros/s/';
const ALLOWED_GAS_SUFFIX = '/exec';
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
    const upstream = await fetch(targetUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const raw = await upstream.text();
    if (!upstream.ok) {
      return {
        status: 502,
        payload: { error: `Google Sheets endpoint returned HTTP ${upstream.status}.` },
      };
    }

    let json;
    try {
      json = JSON.parse(raw);
    } catch {
      const hint = /<!doctype|<html/i.test(raw)
        ? 'Google Apps Script returned HTML instead of JSON. Verify deployment access is set to "Anyone".'
        : 'Unexpected non-JSON response from Google Sheets endpoint.';
      return { status: 502, payload: { error: hint } };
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
