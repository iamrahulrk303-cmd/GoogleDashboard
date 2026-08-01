import React, { useState, useEffect, useMemo, useCallback } from 'react';
import * as XLSX from 'xlsx';

import {
  ParsedDataset,
  FilterState,
  ActiveTab,
  GoogleSheetsConfig,
  PartySummary,
  ProductSummary,
  CompanySummary,
  InvoiceGroup,
} from './types';
import { generateDemoDataset } from './data/demoDataset';
import {
  parseRawSalesData,
  filterSalesRecords,
  calculateKpiSummary,
  getCompanySummaries,
  getPartySummaries,
  getProductSummaries,
  getInvoiceGroups,
} from './services/salesDataService';
import { exportToExcel, exportToCSV } from './utils/exportUtils';
import { fetchSheetData } from './services/googleSheetsService';

import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { FilterBar } from './components/FilterBar';
import { OverviewTab } from './components/OverviewTab';
import { SalesAnalysisTab } from './components/SalesAnalysisTab';
import { CustomerAnalysisTab } from './components/CustomerAnalysisTab';
import { ProductAnalysisTab } from './components/ProductAnalysisTab';
import { CompanyAnalysisTab } from './components/CompanyAnalysisTab';
import { InvoiceDetailsTab } from './components/InvoiceDetailsTab';
import { DataQualityTab } from './components/DataQualityTab';
import { SettingsTab } from './components/SettingsTab';
import { DetailModal } from './components/DetailModal';
import { GoogleSheetsModal } from './components/GoogleSheetsModal';

const INITIAL_FILTERS: FilterState = {
  startDate: '',
  endDate: '',
  months: [],
  companyNames: [],
  partyNames: [],
  billNo: '',
  types: [],
  itemNames: [],
  searchQuery: '',
};

export default function App() {
  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('sales_app_theme');
    return (saved as 'light' | 'dark') || 'light';
  });

  // Main Dataset state (defaults to live Google Sheets source)
  const [dataset, setDataset] = useState<ParsedDataset>(() => ({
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
      warnings: [],
    },
    summary: {
      totalSales: 0,
      totalBills: 0,
      totalQty: 0,
      totalTaxableAmount: 0,
      totalTaxAmount: 0,
      averageBillValue: 0,
      uniquePartiesCount: 0,
      uniqueCompaniesCount: 0,
    },
    lastUpdated: new Date().toISOString(),
    sheetName: 'party_wise_sale_analysis',
    spreadsheetId: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms',
    source: 'sheets',
  }));

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

  // Global Filters
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);

  // Google Sheets Config
  const [sheetsConfig, setSheetsConfig] = useState<GoogleSheetsConfig>({
    spreadsheetId: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms',
    sheetName: 'party_wise_sale_analysis',
    refreshInterval: '5m',
  });

  // UI States
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isOpenMobile, setIsOpenMobile] = useState(false);
  const [isSheetsModalOpen, setIsSheetsModalOpen] = useState(false);

  // Drill-down Modal State
  const [detailModal, setDetailModal] = useState<{
    type: 'party' | 'product' | 'company' | 'invoice' | null;
    data: PartySummary | ProductSummary | CompanySummary | InvoiceGroup | null;
  }>({ type: null, data: null });

  // Sync theme with document class
  useEffect(() => {
    localStorage.setItem('sales_app_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Fetch data from Google Sheets API / Server proxy / CSV Export
  const fetchSheetsData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const activeSpreadsheetId = dataset.spreadsheetId || sheetsConfig.spreadsheetId;
      const activeSheetName = dataset.sheetName || sheetsConfig.sheetName;

      console.log('Syncing Google Sheet data for ID:', activeSpreadsheetId, 'Tab:', activeSheetName);

      let parsedData: ParsedDataset | null = null;

      // 1. First attempt: Direct client-side fetch (OAuth token or public CSV)
      try {
        parsedData = await fetchSheetData(activeSpreadsheetId, activeSheetName);
      } catch (clientErr) {
        console.warn('Client-side Google Sheets fetch warning, trying server proxy:', clientErr);
      }

      // 2. Second attempt: Server API proxy
      if (!parsedData || parsedData.records.length === 0) {
        const query = new URLSearchParams({
          spreadsheetId: activeSpreadsheetId,
          sheetName: activeSheetName,
        });

        const response = await fetch(`/api/sheets/fetch?${query.toString()}`);
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.values) {
            parsedData = parseRawSalesData(
              data.values,
              'sheets',
              activeSheetName,
              activeSpreadsheetId
            );
          }
        }
      }

      if (parsedData && parsedData.records.length > 0) {
        console.log(`Successfully fetched ${parsedData.records.length} records from Google Sheet.`);
        setDataset(parsedData);
        setSheetsConfig((prev) => ({
          ...prev,
          spreadsheetId: activeSpreadsheetId,
          sheetName: activeSheetName,
        }));
      } else {
        console.warn('No records were retrieved from Google Sheet.');
      }
    } catch (err) {
      console.error('Failed to sync Google Sheets:', err);
    } finally {
      setIsRefreshing(false);
    }
  }, [dataset.spreadsheetId, dataset.sheetName, sheetsConfig.spreadsheetId, sheetsConfig.sheetName]);

  // Automatically sync live Google Sheet data on mount
  useEffect(() => {
    fetchSheetsData();
  }, [fetchSheetsData]);

  // Clean up stale filter values when dataset records change to prevent filter lock
  useEffect(() => {
    if (!dataset.records || dataset.records.length === 0) return;

    const availableCompanies = new Set(dataset.records.map((r) => r.companyName));
    const availableParties = new Set(dataset.records.map((r) => r.partyName));
    const availableMonths = new Set(dataset.records.map((r) => r.month));

    const validCompanyNames = filters.companyNames.filter((c) => availableCompanies.has(c));
    const validPartyNames = filters.partyNames.filter((p) => availableParties.has(p));
    const validMonths = filters.months.filter((m) => availableMonths.has(m));

    if (
      validCompanyNames.length !== filters.companyNames.length ||
      validPartyNames.length !== filters.partyNames.length ||
      validMonths.length !== filters.months.length
    ) {
      setFilters((prev) => ({
        ...prev,
        companyNames: validCompanyNames,
        partyNames: validPartyNames,
        months: validMonths,
      }));
    }
  }, [dataset.records]);

  // Handle Auto-Refresh timer
  useEffect(() => {
    if (sheetsConfig.refreshInterval === 'off') return;

    const minutesMap: Record<string, number> = {
      '1m': 1,
      '5m': 5,
      '10m': 10,
      '30m': 30,
    };

    const intervalMs = (minutesMap[sheetsConfig.refreshInterval] || 5) * 60 * 1000;
    const timer = setInterval(() => {
      if (dataset.source === 'sheets') {
        fetchSheetsData();
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [sheetsConfig.refreshInterval, dataset.source, fetchSheetsData]);

  // Excel File Upload Handler (for SALE REPORT(2).xlsx)
  const handleFileUpload = (file: File) => {
    setIsRefreshing(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const targetSheetName =
          workbook.SheetNames.find((s) => s.toLowerCase().includes('party')) ||
          workbook.SheetNames[0];

        const worksheet = workbook.Sheets[targetSheetName];
        const rawJson = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        const parsed = parseRawSalesData(
          rawJson as (string | number)[][],
          'excel',
          targetSheetName
        );
        setDataset(parsed);
      } catch (err) {
        console.error('Error parsing uploaded file:', err);
        alert('Failed to parse Excel file. Please ensure it is a valid .xlsx or .csv report.');
      } finally {
        setIsRefreshing(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // Select Data Source Mode
  const handleSelectDataSource = (source: 'demo' | 'excel' | 'sheets') => {
    fetchSheetsData();
  };

  // Filtered dataset computation (memoized for high performance)
  const filteredRecords = useMemo(() => {
    return filterSalesRecords(dataset.records, filters);
  }, [dataset.records, filters]);

  // Aggregation summaries
  const kpiSummary = useMemo(() => {
    return calculateKpiSummary(filteredRecords);
  }, [filteredRecords]);

  const companySummaries = useMemo(() => {
    return getCompanySummaries(filteredRecords);
  }, [filteredRecords]);

  const partySummaries = useMemo(() => {
    return getPartySummaries(filteredRecords);
  }, [filteredRecords]);

  const productSummaries = useMemo(() => {
    return getProductSummaries(filteredRecords);
  }, [filteredRecords]);

  const invoiceGroups = useMemo(() => {
    return getInvoiceGroups(filteredRecords);
  }, [filteredRecords]);

  // Handlers for deep drill-down modals
  const handleSelectParty = (partyName: string) => {
    const partyData = partySummaries.find((p) => p.partyName === partyName);
    if (partyData) {
      setDetailModal({ type: 'party', data: partyData });
    }
  };

  const handleSelectProduct = (itemName: string) => {
    const prodData = productSummaries.find((p) => p.itemName === itemName);
    if (prodData) {
      setDetailModal({ type: 'product', data: prodData });
    }
  };

  const handleSelectCompany = (companyName: string) => {
    const compData = companySummaries.find((c) => c.companyName === companyName);
    if (compData) {
      setDetailModal({ type: 'company', data: compData });
    }
  };

  const handleSelectInvoice = (billNo: string) => {
    const invData = invoiceGroups.find((inv) => inv.billNo === billNo);
    if (invData) {
      setDetailModal({ type: 'invoice', data: invData });
    }
  };

  // Export handlers
  const handleExportFiltered = (format: 'xlsx' | 'csv') => {
    if (format === 'xlsx') {
      exportToExcel(filteredRecords);
    } else {
      exportToCSV(filteredRecords);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans flex flex-col transition-colors">
      {/* Sticky App Header */}
      <Header
        dataset={dataset}
        lastUpdated={dataset.lastUpdated}
        isRefreshing={isRefreshing}
        onRefresh={dataset.source === 'sheets' ? fetchSheetsData : () => setDataset({ ...dataset, lastUpdated: new Date().toISOString() })}
        theme={theme}
        onToggleTheme={toggleTheme}
        onFileUpload={handleFileUpload}
        onNavigateTab={setActiveTab}
        onOpenGoogleSheets={() => setIsSheetsModalOpen(true)}
      />

      {/* Global Filter Bar */}
      <FilterBar
        records={dataset.records}
        filters={filters}
        onApplyFilters={setFilters}
        onResetFilters={() => setFilters(INITIAL_FILTERS)}
      />

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex">
        {/* Left Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          dataset={dataset}
          isOpenMobile={isOpenMobile}
          onCloseMobile={() => setIsOpenMobile(false)}
        />

        {/* Dynamic Tab Content Area */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {activeTab === 'overview' && (
            <OverviewTab
              summary={kpiSummary}
              records={filteredRecords}
              companySummaries={companySummaries}
              partySummaries={partySummaries}
              productSummaries={productSummaries}
              onNavigateTab={setActiveTab}
              onSelectParty={handleSelectParty}
              onSelectProduct={handleSelectProduct}
              onSelectCompany={handleSelectCompany}
            />
          )}

          {activeTab === 'sales' && (
            <SalesAnalysisTab records={filteredRecords} />
          )}

          {activeTab === 'customer' && (
            <CustomerAnalysisTab
              partySummaries={partySummaries}
              onSelectParty={handleSelectParty}
            />
          )}

          {activeTab === 'product' && (
            <ProductAnalysisTab
              productSummaries={productSummaries}
              onSelectProduct={handleSelectProduct}
            />
          )}

          {activeTab === 'company' && (
            <CompanyAnalysisTab
              companySummaries={companySummaries}
              records={filteredRecords}
              onSelectCompany={handleSelectCompany}
            />
          )}

          {activeTab === 'invoices' && (
            <InvoiceDetailsTab
              records={filteredRecords}
              onSelectInvoice={handleSelectInvoice}
              onExportFiltered={handleExportFiltered}
            />
          )}

          {activeTab === 'quality' && (
            <DataQualityTab metrics={dataset.dataQuality} />
          )}

          {activeTab === 'settings' && (
            <SettingsTab
              sheetsConfig={sheetsConfig}
              onUpdateSheetsConfig={(newCfg) => {
                setSheetsConfig(newCfg);
                setDataset((prev) => ({
                  ...prev,
                  source: 'sheets',
                  spreadsheetId: newCfg.spreadsheetId,
                  sheetName: newCfg.sheetName,
                }));
                fetchSheetsData();
              }}
              dataSource={dataset.source}
              onSelectDataSource={handleSelectDataSource}
              theme={theme}
              onToggleTheme={toggleTheme}
              onManualRefresh={fetchSheetsData}
              isRefreshing={isRefreshing}
            />
          )}
        </main>
      </div>

      {/* Drill-down Interactive Modal */}
      <DetailModal
        type={detailModal.type}
        data={detailModal.data}
        records={filteredRecords}
        onClose={() => setDetailModal({ type: null, data: null })}
      />

      {/* Google Sheets Modal */}
      <GoogleSheetsModal
        isOpen={isSheetsModalOpen}
        onClose={() => setIsSheetsModalOpen(false)}
        onImportDataset={(newDataset) => {
          setDataset(newDataset);
          if (newDataset.spreadsheetId && newDataset.sheetName) {
            setSheetsConfig((prev) => ({
              ...prev,
              spreadsheetId: newDataset.spreadsheetId || prev.spreadsheetId,
              sheetName: newDataset.sheetName || prev.sheetName,
            }));
          }
        }}
        currentDataset={dataset}
        currentRecords={filteredRecords}
      />

      {/* Footer / Status Bar - Geometric Balance Design */}
      <footer className="h-8 bg-slate-900 text-white px-4 sm:px-6 flex items-center justify-between text-[10px] tracking-wide shrink-0 border-t border-slate-800">
        <div className="flex items-center gap-3 sm:gap-4 overflow-hidden text-ellipsis whitespace-nowrap">
          <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            System Online
          </span>
          <span className="text-slate-700">|</span>
          <span className="text-slate-400 hidden sm:inline">
            Active Records: <strong className="text-slate-200">{filteredRecords.length.toLocaleString('en-IN')}</strong> / {dataset.records.length.toLocaleString('en-IN')}
          </span>
          <span className="text-slate-700 hidden sm:inline">|</span>
          <span className="text-slate-400 uppercase font-mono">
            Source: <strong className="text-blue-400">{dataset.source}</strong>
          </span>
        </div>
        <div className="flex items-center gap-3 text-slate-400 font-mono text-[10px]">
          <span className="hidden md:inline">ENV: PRODUCTION</span>
          <span className="text-slate-500">v2.4-GeometricBalance</span>
        </div>
      </footer>
    </div>
  );
}
