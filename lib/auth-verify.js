import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts = null;
let cachedCertsExpiry = 0;

export function readFirebaseConfig() {
  const candidates = [
    path.join(__dirname, '..', 'firebase-applet-config.json'),
    path.join(process.cwd(), 'firebase-applet-config.json'),
  ];
  for (const file of candidates) {
    try {
      if (fs.existsSync(file)) {
        const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (parsed && parsed.projectId) {
          return parsed;
        }
      }
    } catch {
      // try next candidate
    }
  }
  if (process.env.FIREBASE_PROJECT_ID) {
    return { projectId: String(process.env.FIREBASE_PROJECT_ID).trim() };
  }
  return null;
}

function base64UrlToBuffer(str) {
  const padded = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

function parseJsonSegment(seg) {
  return JSON.parse(base64UrlToBuffer(seg).toString('utf8'));
}

async function getGooglePublicCerts() {
  const now = Date.now();
  if (cachedCerts && now < cachedCertsExpiry) {
    return cachedCerts;
  }
  const res = await fetch(GOOGLE_CERTS_URL, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error('Could not fetch Google token signing certificates.');
  }
  const certs = await res.json();
  const cc = res.headers.get('cache-control') || '';
  const maxAgeMatch = cc.match(/max-age=(\d+)/i);
  const ttlSec = maxAgeMatch ? Math.min(3600, Math.max(60, Number(maxAgeMatch[1]))) : 300;
  cachedCerts = certs;
  cachedCertsExpiry = now + ttlSec * 1000;
  return certs;
}

export function extractBearerToken(reqHeaders) {
  const raw =
    (reqHeaders && (reqHeaders.authorization || reqHeaders.Authorization)) || '';
  const m = String(raw).match(/^Bearer\s+(.+)$/i);
  return m ? m[1].trim() : '';
}

export async function verifyFirebaseIdToken(idToken) {
  const cfg = readFirebaseConfig();
  if (!cfg || !cfg.projectId) {
    throw new Error('Firebase project configuration is missing on server.');
  }
  if (!idToken || typeof idToken !== 'string') {
    throw new Error('Missing sign-in token.');
  }

  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed sign-in token.');
  }

  let header;
  let payload;
  try {
    header = parseJsonSegment(parts[0]);
    payload = parseJsonSegment(parts[1]);
  } catch {
    throw new Error('Invalid sign-in token encoding.');
  }

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported sign-in token algorithm.');
  }

  const certs = await getGooglePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    // Refresh once in case Google rotated keys
    cachedCertsExpiry = 0;
    const freshCerts = await getGooglePublicCerts();
    if (!freshCerts[header.kid]) {
      throw new Error('Unknown sign-in token signing key.');
    }
    const ok = crypto
      .createVerify('RSA-SHA256')
      .update(parts[0] + '.' + parts[1])
      .end()
      .verify(freshCerts[header.kid], base64UrlToBuffer(parts[2]));
    if (!ok) {
      throw new Error('Invalid sign-in token signature.');
    }
  } else {
    const ok = crypto
      .createVerify('RSA-SHA256')
      .update(parts[0] + '.' + parts[1])
      .end()
      .verify(certPem, base64UrlToBuffer(parts[2]));
    if (!ok) {
      throw new Error('Invalid sign-in token signature.');
    }
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIss = `https://securetoken.google.com/${cfg.projectId}`;
  if (payload.iss !== expectedIss) {
    throw new Error('Invalid sign-in token issuer.');
  }
  if (payload.aud !== cfg.projectId) {
    throw new Error('Invalid sign-in token audience.');
  }
  if (!payload.sub || typeof payload.sub !== 'string') {
    throw new Error('Invalid sign-in token subject.');
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec - 30) {
    throw new Error('Sign-in session expired. Please sign in again.');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 120) {
    throw new Error('Invalid sign-in token issued-at time.');
  }

  const email = String(payload.email || '').trim().toLowerCase();
  if (!email) {
    throw new Error('Google account email is missing from sign-in token.');
  }
  if (payload.email_verified === false) {
    throw new Error('Google account email is not verified.');
  }

  return {
    uid: payload.sub,
    email,
    emailVerified: Boolean(payload.email_verified),
    name: String(payload.name || '').trim(),
    picture: String(payload.picture || '').trim(),
  };
}
