import { DRIVE_FOLDER_ID } from '../lib/extract-bill.js';

export default function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  return res.status(200).json({
    ok: true,
    runtime: 'vercel-serverless',
    driveFolderId: DRIVE_FOLDER_ID,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
}
