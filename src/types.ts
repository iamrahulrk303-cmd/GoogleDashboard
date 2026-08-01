export interface SalesRecord {
  id: string;
  partyName: string;
  billNo: string;
  date: string; // ISO format YYYY-MM-DD
  month: string; // e.g., "January 2026", "Feb 2026"
  type: string; // Sales, Return, GST Sales, Tax Invoice, etc.
  itemName: string;
  mrp: number;
  qty: number;
  taxableAmount: number;
  taxAmount: number;
  billAmount: number;
  companyName: string;
  rawRowNumber?: number;
}

export interface DataQualityMetrics {
  totalRows: number;
  validRows: number;
  invalidRows: number;
  blankParties: number;
  blankBillNumbers: number;
  blankDates: number;
  invalidDates: number;
  invalidQty: number;
  invalidSales: number;
  duplicateLineItems: number;
  duplicateInvoices: number;
  warnings: string[];
}

export interface ParsedDataset {
  records: SalesRecord[];
  dataQuality: DataQualityMetrics;
  lastUpdated: string; // ISO string or formatted timestamp
  source: 'demo' | 'excel' | 'sheets';
  sheetName?: string;
  spreadsheetId?: string;
}

export interface FilterState {
  startDate: string;
  endDate: string;
  months: string[];
  companyNames: string[];
  partyNames: string[];
  billNo: string;
  types: string[];
  itemNames: string[];
  searchQuery: string;
}

export interface KpiSummary {
  totalSales: number;
  totalBills: number;
  totalQuantity: number;
  totalTaxableSales: number;
  totalTax: number;
  avgBillValue: number;
  totalParties: number;
  totalCompanies: number;
  avgSalesPerParty: number;
  salesGrowthPercent?: number;
}

export interface CompanySummary {
  companyName: string;
  totalSales: number;
  totalQuantity: number;
  totalBills: number;
  avgBillValue: number;
  contributionPercent: number;
  partyCount: number;
  itemCount: number;
}

export interface PartySummary {
  partyName: string;
  totalSales: number;
  totalBills: number;
  totalQuantity: number;
  avgBillValue: number;
  lastTransactionDate: string;
  companiesCount: number;
  itemCount: number;
}

export interface ProductSummary {
  itemName: string;
  companyName: string;
  mrp: number;
  totalQuantity: number;
  totalSales: number;
  totalTaxableAmount: number;
  totalTaxAmount: number;
  avgSellingValue: number;
  partyCount: number;
}

export interface InvoiceGroup {
  billNo: string;
  date: string;
  month: string;
  partyName: string;
  companyName: string;
  type: string;
  totalQty: number;
  totalTaxableAmount: number;
  totalTaxAmount: number;
  totalBillAmount: number;
  items: SalesRecord[];
}

export type ActiveTab = 
  | 'overview'
  | 'sales'
  | 'customer'
  | 'product'
  | 'company'
  | 'invoices'
  | 'quality'
  | 'settings';

export type RefreshInterval = 'off' | '1m' | '5m' | '10m' | '30m';

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  sheetName: string;
  apiKey?: string;
  serviceAccountEmail?: string;
  privateKey?: string;
  refreshInterval: RefreshInterval;
}
