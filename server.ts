import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import * as XLSX from 'xlsx';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// 1. Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 2. Fetch Google Sheet data endpoint (Proxy server to keep secrets hidden)
app.get('/api/sheets/fetch', async (req, res) => {
  try {
    const spreadsheetId =
      (req.query.spreadsheetId as string) ||
      process.env.GOOGLE_SHEET_ID ||
      '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms';
    const sheetName =
      (req.query.sheetName as string) ||
      process.env.GOOGLE_SHEET_NAME ||
      'party_wise_sale_analysis';

    const apiKey = process.env.GOOGLE_API_KEY;

    // Strategy 1: If Google API Key is provided, use Google Sheets API v4
    if (apiKey) {
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(
        sheetName
      )}?key=${apiKey}`;

      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        return res.json({
          success: true,
          values: data.values || [],
          source: 'google_sheets_api_v4',
        });
      }
    }

    // Strategy 2: Fetch public sheet CSV export endpoint
    const csvUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
      sheetName
    )}`;

    const response = await fetch(csvUrl);
    if (response.ok) {
      const csvText = await response.text();
      const workbook = XLSX.read(csvText, { type: 'string' });
      const firstSheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[firstSheetName];
      const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1 });

      return res.json({
        success: true,
        values: matrix,
        source: 'google_sheets_csv',
      });
    }

    return res.status(400).json({
      success: false,
      error:
        'Unable to access Google Sheet. Please ensure the Google Sheet is published or shared, or provide valid API credentials.',
    });
  } catch (err: unknown) {
    const error = err as Error;
    console.error('Error in /api/sheets/fetch:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch Google Sheet data.',
    });
  }
});

// 3. Test Google Sheets Connection endpoint
app.post('/api/sheets/test', async (req, res) => {
  const { spreadsheetId, sheetName } = req.body;
  if (!spreadsheetId) {
    return res.status(400).json({ success: false, error: 'Spreadsheet ID is required.' });
  }

  try {
    const targetSheet = sheetName || 'party_wise_sale_analysis';
    const csvUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
      targetSheet
    )}`;

    const response = await fetch(csvUrl);
    if (response.ok) {
      return res.json({
        success: true,
        message: 'Successfully connected to Google Sheet.',
      });
    }

    return res.json({
      success: false,
      error: 'Google Sheet returned a non-200 status. Check permissions and ID.',
    });
  } catch (err: unknown) {
    const error = err as Error;
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Vite middleware for development vs Static file serving for production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Sales Analytics Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
