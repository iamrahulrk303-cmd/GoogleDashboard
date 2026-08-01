import { getAccessToken } from './googleAuth';
import { parseRawSalesData } from './salesDataService';
import { ParsedDataset, SalesRecord } from '../types';
import * as XLSX from 'xlsx';

export interface DriveSpreadsheetFile {
  id: string;
  name: string;
  modifiedTime: string;
  webViewLink?: string;
}

export interface SheetTabInfo {
  sheetId: number;
  title: string;
}

/**
 * Extract spreadsheet ID from Google Sheets URL or raw ID string
 */
export function extractSpreadsheetId(urlOrId: string): string | null {
  if (!urlOrId) return null;
  const trimmed = urlOrId.trim();
  
  // Pattern for Google Sheets URL: https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/...
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }

  // Pattern for published/embedded links e.g. /spreadsheets/d/e/{ID}/pubhtml
  const matchPub = trimmed.match(/\/spreadsheets\/d\/e\/([a-zA-Z0-9-_]+)/);
  if (matchPub && matchPub[1]) {
    return matchPub[1];
  }

  // Pattern for key= parameter
  const matchKey = trimmed.match(/[?&](key|id)=([a-zA-Z0-9-_]+)/);
  if (matchKey && matchKey[2]) {
    return matchKey[2];
  }

  // If user entered a plain ID string (typically 20-60 chars)
  if (/^[a-zA-Z0-9-_]{20,70}$/.test(trimmed)) {
    return trimmed;
  }
  
  return null;
}

/**
 * List spreadsheets from user's Google Drive
 */
export async function listUserSpreadsheets(accessToken?: string): Promise<DriveSpreadsheetFile[]> {
  const token = accessToken || getAccessToken();
  if (!token) {
    throw new Error('No access token available. Please sign in with Google first.');
  }

  const query = encodeURIComponent("mimeType='application/vnd.google-apps.spreadsheet' and trashed=false");
  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,modifiedTime,webViewLink)&orderBy=modifiedTime desc&pageSize=30`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to fetch Google Drive files (${response.status})`);
  }

  const data = await response.json();
  return data.files || [];
}

/**
 * Get sheet tabs metadata for a given spreadsheet ID
 */
export async function getSpreadsheetTabs(spreadsheetId: string, accessToken?: string): Promise<{ title: string; sheets: SheetTabInfo[] }> {
  const token = accessToken || getAccessToken();
  if (!token) {
    return {
      title: 'Google Sheet (Public)',
      sheets: [{ sheetId: 0, title: 'Sheet1' }],
    };
  }

  try {
    const response = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=properties(title),sheets(properties(sheetId,title))`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.ok) {
      const data = await response.json();
      const sheets: SheetTabInfo[] = (data.sheets || []).map((s: any) => ({
        sheetId: s.properties.sheetId,
        title: s.properties.title,
      }));

      return {
        title: data.properties?.title || 'Google Sheet',
        sheets: sheets.length > 0 ? sheets : [{ sheetId: 0, title: 'Sheet1' }],
      };
    }
  } catch (err) {
    console.warn('Could not fetch spreadsheet metadata via Sheets API:', err);
  }

  return {
    title: 'Google Sheet',
    sheets: [{ sheetId: 0, title: 'Sheet1' }],
  };
}

/**
 * Fetch rows from a Google Sheet tab and convert to ParsedDataset
 */
export async function fetchSheetData(
  spreadsheetId: string,
  sheetName: string = 'Sheet1',
  accessToken?: string
): Promise<ParsedDataset> {
  const token = accessToken || getAccessToken();
  let rawRows: (string | number | boolean | null | undefined)[][] = [];
  let apiError: string | null = null;

  // 1. Attempt fetching via Google Sheets API v4 if token is available
  if (token) {
    try {
      const cleanTabName = sheetName.replace(/'/g, "''");
      const rangeParam = encodeURIComponent(`'${cleanTabName}'`);
      const response = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${rangeParam}?valueRenderOption=FORMATTED_VALUE`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        rawRows = data.values || [];
      } else {
        const errorData = await response.json().catch(() => ({}));
        apiError = errorData.error?.message || `Sheets API status ${response.status}`;
        console.warn('Google Sheets API response not OK, attempting fallback CSV fetch...', apiError);
      }
    } catch (err: any) {
      apiError = err.message || 'Network error on Sheets API';
      console.warn('Google Sheets API error, trying fallback CSV fetch...', err);
    }
  }

  // 2. Fallback: Fetch public CSV export endpoint if API returned no rows
  if (!rawRows || rawRows.length === 0) {
    try {
      const csvUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
      const csvRes = await fetch(csvUrl);
      if (csvRes.ok) {
        const csvText = await csvRes.text();
        const workbook = XLSX.read(csvText, { type: 'string' });
        if (workbook.SheetNames.length > 0) {
          const sheet = workbook.Sheets[workbook.SheetNames[0]];
          rawRows = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as (string | number | boolean | null | undefined)[][];
        }
      }
    } catch (fallbackErr) {
      console.warn('Fallback CSV fetch also failed:', fallbackErr);
    }
  }

  // If still no rows, throw descriptive error
  if (!rawRows || rawRows.length === 0) {
    if (!token) {
      throw new Error('Could not access Google Sheet. Please sign in with your Google Account or ensure the sheet is shared as "Anyone with the link can view".');
    }
    throw new Error(apiError ? `Google Sheets API Error: ${apiError}` : `The selected Google Sheet tab "${sheetName}" is empty or could not be loaded.`);
  }

  return parseRawSalesData(rawRows, 'sheets', sheetName, spreadsheetId);
}

/**
 * Export records to a new Google Sheet
 */
export async function exportToNewGoogleSheet(
  title: string,
  records: SalesRecord[],
  accessToken?: string
): Promise<{ spreadsheetId: string; url: string }> {
  const token = accessToken || getAccessToken();
  if (!token) {
    throw new Error('No access token available. Please sign in with Google first.');
  }

  // 1. Create new spreadsheet
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: title || `Sales Analytics Export - ${new Date().toLocaleDateString()}`,
      },
    }),
  });

  if (!createRes.ok) {
    const err = await createRes.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to create new Google Sheet');
  }

  const sheetData = await createRes.json();
  const spreadsheetId = sheetData.spreadsheetId;
  const url = sheetData.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;

  // 2. Format records into rows
  const headers = [
    'Party Name',
    'Bill No',
    'Date',
    'Month',
    'Type',
    'Item Name',
    'MRP',
    'Qty',
    'Taxable Amount',
    'Tax Amount',
    'Bill Amount',
    'Company Name',
  ];

  const rows = records.map((r) => [
    r.partyName,
    r.billNo,
    r.date,
    r.month,
    r.type,
    r.itemName,
    r.mrp,
    r.qty,
    r.taxableAmount,
    r.taxAmount,
    r.billAmount,
    r.companyName,
  ]);

  const values = [headers, ...rows];

  // 3. Update values
  const updateRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values,
      }),
    }
  );

  if (!updateRes.ok) {
    const err = await updateRes.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Created sheet but failed to populate rows.');
  }

  return { spreadsheetId, url };
}
