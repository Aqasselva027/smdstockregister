import { GoogleGenAI } from '@google/genai';

export const DRIVE_FOLDER_ID = '1ZUv0LkznSPu_M3HdgY5HUus__33ZeHbT';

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

export const BILL_EXTRACT_SCHEMA = {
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

export async function extractBillFromPayload(body) {
  const { fileName, mimeType, base64 } = body || {};
  if (!base64 || typeof base64 !== 'string') {
    return { status: 400, payload: { error: 'Uploaded bill file content is missing.' } };
  }

  const ai = getAiClient();
  if (!ai) {
    return {
      status: 503,
      payload: {
        error:
          'Bill auto-read is unavailable because GEMINI_API_KEY is not configured in environment variables (Vercel Project Settings > Environment Variables).',
      },
    };
  }

  const cleanMime = String(mimeType || 'application/pdf').split(';')[0].trim().toLowerCase();
  const isPdf = cleanMime === 'application/pdf' || /\.pdf$/i.test(String(fileName || ''));
  const isImage = cleanMime.startsWith('image/');
  if (!isPdf && !isImage) {
    return {
      status: 400,
      payload: { error: 'Only PDF and image files (PNG, JPG, WEBP) are supported.' },
    };
  }

  const mediaBlock = isPdf
    ? { type: 'document', mime_type: 'application/pdf', data: base64 }
    : { type: 'image', mime_type: cleanMime, data: base64 };

  const promptText =
    'Extract vendor bill / tax invoice fields for Sastha Medistek Devices Private Limited (buyer GSTIN 33ABMCS1572P1ZR — do NOT return buyer GSTIN as vendorGstin; extract the SELLER / SUPPLIER details and line items). ' +
    'Return clean values, normalizing invoiceDate to YYYY-MM-DD when readable, and split all billed products/services into the items array. Use empty string for unknown scalar fields.';

  try {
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
      return {
        status: 502,
        payload: { error: 'Could not extract structured fields from this bill file.' },
      };
    }

    const parsed = JSON.parse(rawText);
    return { status: 200, payload: { ok: true, data: parsed } };
  } catch (err) {
    const msg = err && err.message ? err.message : 'Failed to extract bill details.';
    const status = /PERMISSION_DENIED|API_KEY_INVALID/i.test(msg)
      ? 403
      : /RESOURCE_EXHAUSTED|429/i.test(msg)
      ? 429
      : 500;
    return { status, payload: { error: msg } };
  }
}
