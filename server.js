import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { extractBearerToken, readFirebaseConfig, verifyFirebaseIdToken } from './lib/auth-verify.js';
import { DRIVE_FOLDER_ID, extractBillFromPayload } from './lib/extract-bill.js';
import { proxyGasRequest } from './lib/gas-proxy.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '15mb' }));

app.post('/api/extract-bill', async (req, res) => {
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
  const result = await extractBillFromPayload(req.body);
  return res.status(result.status).json(result.payload);
});

app.post('/api/gas', async (req, res) => {
  const bearerToken = extractBearerToken(req.headers);
  const result = await proxyGasRequest(req.body, bearerToken);
  return res.status(result.status).json(result.payload);
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    runtime: 'express',
    driveFolderId: DRIVE_FOLDER_ID,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

const STATIC_FILES = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/documents.html', 'documents.html'],
  ['/documents', 'documents.html'],
  ['/styles.css', 'styles.css'],
  ['/app.js', 'app.js'],
  ['/config.json', 'config.json'],
  ['/firebase-applet-config.json', 'firebase-applet-config.json'],
  ['/manifest.json', 'manifest.json'],
  ['/sw.js', 'sw.js'],
  ['/service-register.html', 'service-register.html'],
  ['/vercel.gs', 'vercel.gs'],
  ['/Code.gs', 'vercel.gs'],
  ['/code.gs', 'vercel.gs'],
]);

app.use('/assets', express.static(path.join(__dirname, 'assets'), {
  setHeaders(res, filePath) {
    if (/\.(js|css|json)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    }
  },
}));

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }
  const file = STATIC_FILES.get(req.path);
  if (file) {
    if (file === 'sw.js') {
      res.setHeader('Service-Worker-Allowed', '/');
    }
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    return res.sendFile(path.join(__dirname, file));
  }
  return res.status(404).send('Not Found');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Static app serving on http://0.0.0.0:${PORT}`);
});
