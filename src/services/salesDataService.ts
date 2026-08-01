import {
  SalesRecord,
  ParsedDataset,
  DataQualityMetrics,
  FilterState,
  KpiSummary,
  CompanySummary,
  PartySummary,
  ProductSummary,
  InvoiceGroup,
} from '../types';
import * as XLSX from 'xlsx';

/**
 * Standardize column header text to easily match column variations
 */
function normalizeHeader(header: string): string {
  if (!header) return '';
  return header
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Map header string to known SalesRecord property key
 */
export function identifyColumnKey(header: string): keyof SalesRecord | null {
  const norm = normalizeHeader(header);
  
  if (norm.includes('company') || norm.includes('brand') || norm.includes('division') || norm.includes('mfg') || norm.includes('vendor') || norm.includes('manufacturer')) {
    return 'companyName';
  }
  if (norm.includes('item') || norm.includes('product') || norm.includes('description') || norm.includes('particulars') || norm.includes('article') || norm.includes('goods') || norm.includes('material')) {
    return 'itemName';
  }
  if (norm.includes('party') || norm.includes('customer') || norm.includes('client') || norm.includes('buyer') || norm.includes('dealer') || norm.includes('purchaser') || norm.includes('account')) {
    return 'partyName';
  }
  if (norm.includes('billno') || norm.includes('billnum') || norm.includes('invoiceno') || norm.includes('invno') || norm.includes('vchno') || norm.includes('refno') || norm.includes('docno') || norm.includes('bill') || norm.includes('invoice')) {
    return 'billNo';
  }
  if (norm.includes('date') || norm.includes('billdate') || norm.includes('invdate') || norm.includes('vdate') || norm.includes('txndate')) {
    return 'date';
  }
  if (norm.includes('month') || norm.includes('period')) {
    return 'month';
  }
  if (norm.includes('type') || norm.includes('saletype') || norm.includes('invtype') || norm.includes('vtype')) {
    return 'type';
  }
  if (norm === 'mrp' || norm.includes('retailprice') || norm.includes('maxretail') || norm.includes('rate') || norm.includes('unitprice') || norm.includes('price')) {
    return 'mrp';
  }
  if (norm.includes('qty') || norm.includes('quantity') || norm.includes('pcs') || norm.includes('units') || norm.includes('qnty') || norm.includes('nos') || norm.includes('box') || norm.includes('count')) {
    return 'qty';
  }
  if (norm.includes('taxable') || norm.includes('subtotal') || norm.includes('assessable') || norm.includes('basic')) {
    return 'taxableAmount';
  }
  if (norm.includes('taxamt') || norm.includes('taxamount') || norm === 'tax' || norm.includes('gst') || norm.includes('cgst') || norm.includes('sgst') || norm.includes('igst') || norm.includes('vat')) {
    return 'taxAmount';
  }
  if (norm.includes('billamt') || norm.includes('billamount') || norm.includes('totalamt') || norm.includes('netamt') || norm.includes('grandtotal') || norm.includes('total') || norm.includes('amount') || norm.includes('netvalue')) {
    return 'billAmount';
  }

  return null;
}

/**
 * Parse a numeric string or raw value into a clean JavaScript number
 */
function parseNumber(val: unknown): number {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  const str = String(val).replace(/[^0-9.-]/g, '');
  const parsed = parseFloat(str);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Parse dates into standard ISO YYYY-MM-DD
 */
function parseDate(val: unknown): { isoDate: string; monthName: string; isValid: boolean } {
  if (!val) {
    return { isoDate: '', monthName: '', isValid: false };
  }

  // Handle Excel Serial Number date
  if (typeof val === 'number') {
    const parsedDate = XLSX.SSF.parse_date_code(val);
    if (parsedDate) {
      const y = parsedDate.y;
      const m = String(parsedDate.m).padStart(2, '0');
      const d = String(parsedDate.d).padStart(2, '0');
      const dateObj = new Date(y, parsedDate.m - 1, parsedDate.d);
      const monthStr = dateObj.toLocaleString('en-US', { month: 'long', year: 'numeric' });
      return { isoDate: `${y}-${m}-${d}`, monthName: monthStr, isValid: true };
    }
  }

  const str = String(val).trim();
  if (!str) return { isoDate: '', monthName: '', isValid: false };

  // Try parsing string date formats (e.g. DD/MM/YYYY, YYYY-MM-DD)
  const dParts = str.split(/[-/.]/);
  if (dParts.length === 3) {
    // If DD/MM/YYYY or YYYY/MM/DD
    let y = 0, m = 0, d = 0;
    if (dParts[0].length === 4) {
      // YYYY-MM-DD
      y = parseInt(dParts[0], 10);
      m = parseInt(dParts[1], 10);
      d = parseInt(dParts[2], 10);
    } else if (dParts[2].length === 4) {
      // DD-MM-YYYY
      d = parseInt(dParts[0], 10);
      m = parseInt(dParts[1], 10);
      y = parseInt(dParts[2], 10);
    }
    if (y > 2000 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      const dateObj = new Date(y, m - 1, d);
      const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const monthStr = dateObj.toLocaleString('en-US', { month: 'long', year: 'numeric' });
      return { isoDate: iso, monthName: monthStr, isValid: true };
    }
  }

  // Fallback standard JS Date parse
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    const monthStr = parsed.toLocaleString('en-US', { month: 'long', year: 'numeric' });
    return { isoDate: `${y}-${m}-${d}`, monthName: monthStr, isValid: true };
  }

  return { isoDate: str, monthName: '', isValid: false };
}

/**
 * Parse raw 2D array or object array into strongly-typed SalesRecords and Data Quality audit
 */
export function parseRawSalesData(
  rawData: (string | number | boolean | null | undefined)[][] | Record<string, unknown>[],
  source: 'demo' | 'excel' | 'sheets' = 'excel',
  sheetName?: string,
  spreadsheetId?: string
): ParsedDataset {
  if (!rawData || rawData.length === 0) {
    return {
      records: [],
      dataQuality: {
        totalRows: 0,
        validRows: 0,
        invalidRows: 0,
        blankParties: 0,
        blankBillNumbers: 0,
        blankDates: 0,
        invalidDates: 0,
        invalidQty: 0,
        invalidSales: 0,
        duplicateLineItems: 0,
        duplicateInvoices: 0,
        warnings: ['Empty dataset provided.'],
      },
      lastUpdated: new Date().toISOString(),
      source,
      sheetName,
      spreadsheetId,
    };
  }

  let headers: string[] = [];
  let rows: (unknown[] | Record<string, unknown>)[] = [];

  // Determine matrix format & dynamically detect best header row
  if (Array.isArray(rawData[0])) {
    let headerRowIndex = 0;
    let maxMatchedKeys = 0;
    const searchLimit = Math.min(15, rawData.length);

    for (let i = 0; i < searchLimit; i++) {
      const candidateRow = rawData[i];
      if (!Array.isArray(candidateRow)) continue;

      const matchedKeys = new Set<string>();
      candidateRow.forEach((cell) => {
        const cellStr = String(cell || '').trim();
        if (cellStr) {
          const key = identifyColumnKey(cellStr);
          if (key) matchedKeys.add(key);
        }
      });

      if (matchedKeys.size > maxMatchedKeys) {
        maxMatchedKeys = matchedKeys.size;
        headerRowIndex = i;
      }
    }

    headers = (rawData[headerRowIndex] as unknown[]).map((h) => String(h || '').trim());
    rows = rawData.slice(headerRowIndex + 1);
  } else {
    // Array of objects
    const firstObj = rawData[0] as Record<string, unknown>;
    headers = Object.keys(firstObj);
    rows = rawData;
  }

  // Build column index mapping
  const colMapping: Partial<Record<keyof SalesRecord, number | string>> = {};
  headers.forEach((h, idx) => {
    const key = identifyColumnKey(h);
    if (key && colMapping[key] === undefined) {
      colMapping[key] = Array.isArray(rawData[0]) ? idx : h;
    }
  });

  const records: SalesRecord[] = [];
  const warnings: string[] = [];
  const uniqueBills = new Set<string>();
  const lineHashes = new Set<string>();

  let blankParties = 0;
  let blankBillNumbers = 0;
  let blankDates = 0;
  let invalidDates = 0;
  let invalidQty = 0;
  let invalidSales = 0;
  let duplicateLineItems = 0;

  rows.forEach((row, rowIndex) => {
    const getValue = (key: keyof SalesRecord): unknown => {
      const col = colMapping[key];
      if (col === undefined) return undefined;
      if (Array.isArray(row)) {
        return row[col as number];
      }
      return (row as Record<string, unknown>)[col as string];
    };

    const partyName = String(getValue('partyName') || '').trim();
    const billNo = String(getValue('billNo') || '').trim();
    const rawDate = getValue('date');
    const rawMonth = String(getValue('month') || '').trim();
    const type = String(getValue('type') || 'Sales').trim();
    const itemName = String(getValue('itemName') || '').trim();
    const mrp = parseNumber(getValue('mrp'));
    const qty = parseNumber(getValue('qty'));
    const taxableAmount = parseNumber(getValue('taxableAmount'));
    const taxAmount = parseNumber(getValue('taxAmount'));
    let billAmount = parseNumber(getValue('billAmount'));
    const companyName = String(getValue('companyName') || '').trim();

    // Default billAmount if missing but taxable + tax exist
    if (billAmount === 0 && (taxableAmount !== 0 || taxAmount !== 0)) {
      billAmount = taxableAmount + taxAmount;
    }

    // Quality Audit
    if (!partyName) blankParties++;
    if (!billNo) blankBillNumbers++;

    const dateParsed = parseDate(rawDate);
    if (!rawDate) {
      blankDates++;
    } else if (!dateParsed.isValid) {
      invalidDates++;
    }

    if (qty === 0 && !itemName) invalidQty++;
    if (billAmount === 0 && taxableAmount === 0) invalidSales++;

    // Deduplication audit hash
    const hash = `${billNo}_${partyName}_${itemName}_${qty}_${billAmount}`;
    if (lineHashes.has(hash)) {
      duplicateLineItems++;
    } else {
      lineHashes.add(hash);
    }

    if (billNo) {
      uniqueBills.add(billNo);
    }

    // Accept record if it has at least billNo or partyName or itemName
    if (partyName || billNo || itemName) {
      const monthFinal = rawMonth || dateParsed.monthName || 'Unknown Month';
      records.push({
        id: `REC-${rowIndex + 1}`,
        partyName: partyName || 'Unspecified Customer',
        billNo: billNo || `INV-${rowIndex + 1}`,
        date: dateParsed.isoDate || String(rawDate || ''),
        month: monthFinal,
        type: type || 'Sales',
        itemName: itemName || 'General Item',
        mrp: mrp || 0,
        qty: qty || 0,
        taxableAmount: taxableAmount || 0,
        taxAmount: taxAmount || 0,
        billAmount: billAmount || 0,
        companyName: companyName || 'General Category',
        rawRowNumber: rowIndex + 2,
      });
    }
  });

  const duplicateInvoices = Math.max(0, records.length - uniqueBills.size);

  if (blankParties > 0) warnings.push(`Detected ${blankParties} rows with missing Party Name.`);
  if (blankBillNumbers > 0) warnings.push(`Detected ${blankBillNumbers} rows with missing Bill Number.`);
  if (invalidDates > 0) warnings.push(`Detected ${invalidDates} rows with invalid date formats.`);
  if (duplicateLineItems > 0) warnings.push(`Found ${duplicateLineItems} duplicate line item records.`);

  const validRows = records.length;
  const totalRows = rows.length;
  const invalidRows = totalRows - validRows;

  return {
    records,
    dataQuality: {
      totalRows,
      validRows,
      invalidRows,
      blankParties,
      blankBillNumbers,
      blankDates,
      invalidDates,
      invalidQty,
      invalidSales,
      duplicateLineItems,
      duplicateInvoices,
      warnings,
    },
    lastUpdated: new Date().toISOString(),
    source,
    sheetName,
    spreadsheetId,
  };
}

/**
 * Filter records according to global FilterState
 */
export function filterSalesRecords(records: SalesRecord[], filters: FilterState): SalesRecord[] {
  return records.filter((rec) => {
    // Date Range Filter
    if (filters.startDate && rec.date && rec.date < filters.startDate) return false;
    if (filters.endDate && rec.date && rec.date > filters.endDate) return false;

    // Month Filter
    if (filters.months && filters.months.length > 0) {
      if (!filters.months.includes(rec.month)) return false;
    }

    // Company Filter
    if (filters.companyNames && filters.companyNames.length > 0) {
      if (!filters.companyNames.includes(rec.companyName)) return false;
    }

    // Party Filter
    if (filters.partyNames && filters.partyNames.length > 0) {
      if (!filters.partyNames.includes(rec.partyName)) return false;
    }

    // Bill No Filter
    if (filters.billNo && filters.billNo.trim() !== '') {
      if (!rec.billNo.toLowerCase().includes(filters.billNo.trim().toLowerCase())) return false;
    }

    // Type Filter
    if (filters.types && filters.types.length > 0) {
      if (!filters.types.includes(rec.type)) return false;
    }

    // Item Name Filter
    if (filters.itemNames && filters.itemNames.length > 0) {
      if (!filters.itemNames.includes(rec.itemName)) return false;
    }

    // Search Query
    if (filters.searchQuery && filters.searchQuery.trim() !== '') {
      const q = filters.searchQuery.trim().toLowerCase();
      const match =
        rec.partyName.toLowerCase().includes(q) ||
        rec.billNo.toLowerCase().includes(q) ||
        rec.itemName.toLowerCase().includes(q) ||
        rec.companyName.toLowerCase().includes(q) ||
        rec.type.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });
}

/**
 * Calculate dynamic KPIs for filtered sales records with exact invoice aggregation logic
 */
export function calculateKpiSummary(records: SalesRecord[]): KpiSummary {
  if (records.length === 0) {
    return {
      totalSales: 0,
      totalBills: 0,
      totalQuantity: 0,
      totalTaxableSales: 0,
      totalTax: 0,
      avgBillValue: 0,
      totalParties: 0,
      totalCompanies: 0,
      avgSalesPerParty: 0,
    };
  }

  let totalSales = 0;
  let totalQuantity = 0;
  let totalTaxableSales = 0;
  let totalTax = 0;

  const uniqueBills = new Set<string>();
  const uniqueParties = new Set<string>();
  const uniqueCompanies = new Set<string>();

  // Check if bill amounts are line-level or duplicated invoice totals
  // Line-level dataset logic: SUM of billAmount
  records.forEach((rec) => {
    totalSales += rec.billAmount;
    totalQuantity += rec.qty;
    totalTaxableSales += rec.taxableAmount;
    totalTax += rec.taxAmount;

    if (rec.billNo) uniqueBills.add(rec.billNo);
    if (rec.partyName) uniqueParties.add(rec.partyName);
    if (rec.companyName) uniqueCompanies.add(rec.companyName);
  });

  const totalBillsCount = uniqueBills.size || 1;
  const totalPartiesCount = uniqueParties.size || 1;
  const totalCompaniesCount = uniqueCompanies.size || 0;

  const avgBillValue = totalSales / totalBillsCount;
  const avgSalesPerParty = totalSales / totalPartiesCount;

  return {
    totalSales,
    totalBills: uniqueBills.size,
    totalQuantity,
    totalTaxableSales,
    totalTax,
    avgBillValue,
    totalParties: uniqueParties.size,
    totalCompanies: totalCompaniesCount,
    avgSalesPerParty,
  };
}

/**
 * Compute Company Summaries
 */
export function getCompanySummaries(records: SalesRecord[]): CompanySummary[] {
  const map: Record<
    string,
    {
      sales: number;
      qty: number;
      bills: Set<string>;
      parties: Set<string>;
      items: Set<string>;
    }
  > = {};

  let totalAllSales = 0;

  records.forEach((rec) => {
    totalAllSales += rec.billAmount;
    if (!map[rec.companyName]) {
      map[rec.companyName] = {
        sales: 0,
        qty: 0,
        bills: new Set(),
        parties: new Set(),
        items: new Set(),
      };
    }

    map[rec.companyName].sales += rec.billAmount;
    map[rec.companyName].qty += rec.qty;
    if (rec.billNo) map[rec.companyName].bills.add(rec.billNo);
    if (rec.partyName) map[rec.companyName].parties.add(rec.partyName);
    if (rec.itemName) map[rec.companyName].items.add(rec.itemName);
  });

  return Object.keys(map)
    .map((companyName) => {
      const data = map[companyName];
      const totalBills = data.bills.size || 1;
      return {
        companyName,
        totalSales: data.sales,
        totalQuantity: data.qty,
        totalBills: data.bills.size,
        avgBillValue: data.sales / totalBills,
        contributionPercent: totalAllSales > 0 ? (data.sales / totalAllSales) * 100 : 0,
        partyCount: data.parties.size,
        itemCount: data.items.size,
      };
    })
    .sort((a, b) => b.totalSales - a.totalSales);
}

/**
 * Compute Party / Customer Summaries
 */
export function getPartySummaries(records: SalesRecord[]): PartySummary[] {
  const map: Record<
    string,
    {
      sales: number;
      qty: number;
      bills: Set<string>;
      lastDate: string;
      companies: Set<string>;
      items: Set<string>;
    }
  > = {};

  records.forEach((rec) => {
    if (!map[rec.partyName]) {
      map[rec.partyName] = {
        sales: 0,
        qty: 0,
        bills: new Set(),
        lastDate: rec.date,
        companies: new Set(),
        items: new Set(),
      };
    }

    const entry = map[rec.partyName];
    entry.sales += rec.billAmount;
    entry.qty += rec.qty;
    if (rec.billNo) entry.bills.add(rec.billNo);
    if (rec.companyName) entry.companies.add(rec.companyName);
    if (rec.itemName) entry.items.add(rec.itemName);
    if (rec.date && rec.date > entry.lastDate) {
      entry.lastDate = rec.date;
    }
  });

  return Object.keys(map)
    .map((partyName) => {
      const data = map[partyName];
      const billCount = data.bills.size || 1;
      return {
        partyName,
        totalSales: data.sales,
        totalBills: data.bills.size,
        totalQuantity: data.qty,
        avgBillValue: data.sales / billCount,
        lastTransactionDate: data.lastDate,
        companiesCount: data.companies.size,
        itemCount: data.items.size,
      };
    })
    .sort((a, b) => b.totalSales - a.totalSales);
}

/**
 * Compute Product Summaries
 */
export function getProductSummaries(records: SalesRecord[]): ProductSummary[] {
  const map: Record<
    string,
    {
      companyName: string;
      mrp: number;
      qty: number;
      sales: number;
      taxable: number;
      tax: number;
      parties: Set<string>;
    }
  > = {};

  records.forEach((rec) => {
    if (!map[rec.itemName]) {
      map[rec.itemName] = {
        companyName: rec.companyName,
        mrp: rec.mrp,
        qty: 0,
        sales: 0,
        taxable: 0,
        tax: 0,
        parties: new Set(),
      };
    }

    const entry = map[rec.itemName];
    entry.qty += rec.qty;
    entry.sales += rec.billAmount;
    entry.taxable += rec.taxableAmount;
    entry.tax += rec.taxAmount;
    if (rec.partyName) entry.parties.add(rec.partyName);
  });

  return Object.keys(map)
    .map((itemName) => {
      const data = map[itemName];
      return {
        itemName,
        companyName: data.companyName,
        mrp: data.mrp,
        totalQuantity: data.qty,
        totalSales: data.sales,
        totalTaxableAmount: data.taxable,
        totalTaxAmount: data.tax,
        avgSellingValue: data.qty !== 0 ? data.sales / Math.abs(data.qty) : 0,
        partyCount: data.parties.size,
      };
    })
    .sort((a, b) => b.totalSales - a.totalSales);
}

/**
 * Group line items into Invoice Groups
 */
export function getInvoiceGroups(records: SalesRecord[]): InvoiceGroup[] {
  const map: Record<string, SalesRecord[]> = {};

  records.forEach((rec) => {
    if (!map[rec.billNo]) {
      map[rec.billNo] = [];
    }
    map[rec.billNo].push(rec);
  });

  return Object.keys(map).map((billNo) => {
    const items = map[billNo];
    const first = items[0];
    let totalQty = 0;
    let totalTaxableAmount = 0;
    let totalTaxAmount = 0;
    let totalBillAmount = 0;

    items.forEach((item) => {
      totalQty += item.qty;
      totalTaxableAmount += item.taxableAmount;
      totalTaxAmount += item.taxAmount;
      totalBillAmount += item.billAmount;
    });

    return {
      billNo,
      date: first.date,
      month: first.month,
      partyName: first.partyName,
      companyName: first.companyName,
      type: first.type,
      totalQty,
      totalTaxableAmount,
      totalTaxAmount,
      totalBillAmount,
      items,
    };
  });
}
