import { extractBearerToken } from '../lib/auth-verify.js';
import { proxyGasRequest } from '../lib/gas-proxy.js';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '15mb',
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
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const bearerToken = extractBearerToken(req.headers);
    const result = await proxyGasRequest(body, bearerToken);
    return res.status(result.status).json(result.payload);
  } catch (err) {
    const msg = err && err.message ? err.message : 'Invalid request payload.';
    return res.status(400).json({ error: msg });
  }
}
