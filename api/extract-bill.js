import { extractBearerToken, readFirebaseConfig, verifyFirebaseIdToken } from '../lib/auth-verify.js';
import { extractBillFromPayload } from '../lib/extract-bill.js';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    const fbCfg = readFirebaseConfig();
    if (fbCfg && fbCfg.projectId) {
      const token = extractBearerToken(req.headers);
      if (!token) {
        return res.status(401).json({ error: 'Sign in with Google to auto-read vendor bills.' });
      }
      try {
        await verifyFirebaseIdToken(token);
      } catch (err) {
        return res.status(401).json({ error: err?.message || 'Invalid sign-in session.' });
      }
    }
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const result = await extractBillFromPayload(body);
    return res.status(result.status).json(result.payload);
  } catch (err) {
    const msg = err && err.message ? err.message : 'Invalid request payload.';
    return res.status(400).json({ error: msg });
  }
}
