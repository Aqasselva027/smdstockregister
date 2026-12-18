import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '15mb' }));

let aiClient = null;
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return aiClient;
}

const BILL_EXTRACT_SCHEMA = {
  type: 'object',
  properties: {
    invoiceNo: { type: 'string', description: 'Vendor tax invoice or bill number' },
    invoiceDate: { type: 'string', description: 'Invoice date normalized as YYYY-MM-DD if clear' },
    vendorName: { type: 'string', description: 'Supplier / seller legal or trade name' },
    vendorGstin: { type: 'string', description: '15-character supplier GSTIN if present, else empty' },
    vendorContact: { type: 'string', description: 'Supplier phone or email if printed' },
    vendorLocation: { type: 'string', description: 'Supplier city / state' },
    poNo: { type: 'string', description: 'Buyer PO / order reference number if printed' },
    billPurpose: {
      type: 'string',
      description:
        'Best matching category from: Stock, Tools, Expense for Equipment Mfg, Expense for Infrastructure, Expense for Office, Transport Charge for Accessories, Transport Charges Sales',
    },
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          description: { type: 'string', description: 'Line item description / part name' },
          hsnSac: { type: 'string', description: 'HSN or SAC code' },
          quantity: { type: 'string', description: 'Numeric quantity' },
          unit: { type: 'string', description: 'Unit of measurement e.g. Nos, Pcs, Set, Kg, Mtr' },
          rate: { type: 'string', description: 'Unit rate before tax' },
          taxableValue: { type: 'string', description: 'Line taxable value' },
          gstRate: { type: 'string', description: 'GST percentage e.g. 18 or 12 or 5' },
          totalAmount: { type: 'string', description: 'Line total amount including GST if shown' },
        },
        required: ['description', 'quantity', 'unit'],
      },
    },
  },
  required: ['invoiceNo', 'vendorName', 'items'],
};

app.post('/api/extract-bill', async (req, res) => {
  try {
    const { fileName, mimeType, base64 } = req.body || {};
    if (!base64 || typeof base64 !== 'string') {
      return res.status(400).json({ error: 'Uploaded bill file content is missing.' });
    }

    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Bill auto-read is unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
    }

    const cleanMime = String(mimeType || 'application/pdf').split(';')[0].trim().toLowerCase();
    const isPdf = cleanMime === 'application/pdf' || /\.pdf$/i.test(String(fileName || ''));
    const isImage = cleanMime.startsWith('image/');
    if (!isPdf && !isImage) {
      return res.status(400).json({ error: 'Only PDF and image files (PNG, JPG, WEBP) are supported.' });
    }

    const mediaBlock = isPdf
      ? { type: 'document', mime_type: 'application/pdf', data: base64 }
      : { type: 'image', mime_type: cleanMime, data: base64 };

    const promptText =
      'Extract vendor bill / tax invoice fields for Sastha Medistek Devices Private Limited (buyer GSTIN 33ABMCS1572P1ZR — do NOT return buyer GSTIN as vendorGstin; extract the SELLER / SUPPLIER details and line items). ' +
      'Return clean values, normalizing invoiceDate to YYYY-MM-DD when readable, and split all billed products/services into the items array. Use empty string for unknown scalar fields.';

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: [mediaBlock, { type: 'text', text: promptText }],
      system_instruction:
        'You are an accurate Indian GST invoice and medical manufacturing procurement parser. Extract only values clearly present in the document.',
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: BILL_EXTRACT_SCHEMA,
      },
      store: false,
    });

    const rawText = (interaction.output_text || '').trim();
    if (!rawText) {
      return res.status(502).json({ error: 'Could not extract structured fields from this bill file.' });
    }
    const parsed = JSON.parse(rawText);
    return res.json({ ok: true, data: parsed });
  } catch (err) {
    const msg = err && err.message ? err.message : 'Failed to extract bill details.';
    const status = /PERMISSION_DENIED|API_KEY_INVALID/i.test(msg)
      ? 403
      : /RESOURCE_EXHAUSTED|429/i.test(msg)
      ? 429
      : 500;
    return res.status(status).json({ error: msg });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    driveFolderId: '1ZUv0LkznSPu_M3HdgY5HUus__33ZeHbT',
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
  ['/manifest.json', 'manifest.json'],
  ['/sw.js', 'sw.js'],
  ['/service-register.html', 'service-register.html'],
  ['/vercel.gs', 'vercel.gs'],
  ['/Code.gs', 'vercel.gs'],
  ['/code.gs', 'vercel.gs'],
]);

app.use('/assets', express.static(path.join(__dirname, 'assets')));

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }
  const file = STATIC_FILES.get(req.path);
  if (file) {
    if (file === 'sw.js') {
      res.setHeader('Service-Worker-Allowed', '/');
      res.setHeader('Cache-Control', 'no-cache');
    }
    return res.sendFile(path.join(__dirname, file));
  }
  return res.status(404).send('Not Found');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Static app serving on http://0.0.0.0:${PORT}`);
});
