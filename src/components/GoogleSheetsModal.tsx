import React, { useState, useEffect } from 'react';
import {
  X,
  FileSpreadsheet,
  RefreshCw,
  Search,
  CheckCircle2,
  ExternalLink,
  LogOut,
  Download,
  UploadCloud,
  Layers,
  AlertCircle,
  FileText,
  Loader2,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { initAuth, googleSignIn, logoutGoogle, getAccessToken } from '../services/googleAuth';
import {
  listUserSpreadsheets,
  getSpreadsheetTabs,
  fetchSheetData,
  exportToNewGoogleSheet,
  extractSpreadsheetId,
  DriveSpreadsheetFile,
  SheetTabInfo,
} from '../services/googleSheetsService';
import { ParsedDataset, SalesRecord } from '../types';

interface GoogleSheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportDataset: (dataset: ParsedDataset) => void;
  currentDataset: ParsedDataset;
  currentRecords: SalesRecord[];
}

export const GoogleSheetsModal: React.FC<GoogleSheetsModalProps> = ({
  isOpen,
  onClose,
  onImportDataset,
  currentDataset,
  currentRecords,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(getAccessToken());
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Tab mode: 'import' | 'export'
  const [activeMode, setActiveMode] = useState<'import' | 'export'>('import');

  // Import State
  const [driveFiles, setDriveFiles] = useState<DriveSpreadsheetFile[]>([]);
  const [isLoadingDrive, setIsLoadingDrive] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [selectedSpreadsheetId, setSelectedSpreadsheetId] = useState<string | null>(
    currentDataset.spreadsheetId || null
  );
  const [selectedSpreadsheetTitle, setSelectedSpreadsheetTitle] = useState<string>('');
  const [sheetTabs, setSheetTabs] = useState<SheetTabInfo[]>([]);
  const [selectedSheetTab, setSelectedSheetTab] = useState<string>('');
  const [isLoadingTabs, setIsLoadingTabs] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  // Export State
  const [exportTitle, setExportTitle] = useState('Sales_Analytics_Export_' + new Date().toISOString().slice(0, 10));
  const [isExporting, setIsExporting] = useState(false);
  const [exportResult, setExportResult] = useState<{ url: string } | null>(null);

  useEffect(() => {
    const unsubscribe = initAuth(
      (usr, tok) => {
        setUser(usr);
        setToken(tok);
        setIsAuthLoading(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setIsAuthLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Fetch drive spreadsheets once logged in
  useEffect(() => {
    if (token && isOpen && activeMode === 'import') {
      loadDriveFiles(token);
    }
  }, [token, isOpen, activeMode]);

  const loadDriveFiles = async (authToken: string) => {
    setIsLoadingDrive(true);
    setImportError(null);
    try {
      const files = await listUserSpreadsheets(authToken);
      setDriveFiles(files);
    } catch (err: any) {
      console.error('Failed to load drive files:', err);
      setImportError(err.message || 'Could not fetch Google Drive spreadsheets.');
    } finally {
      setIsLoadingDrive(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setIsAuthLoading(true);
    try {
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setToken(res.accessToken);
        loadDriveFiles(res.accessToken);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Failed to sign in with Google.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await logoutGoogle();
    setUser(null);
    setToken(null);
    setDriveFiles([]);
    setSelectedSpreadsheetId(null);
    setSheetTabs([]);
  };

  // Select a spreadsheet ID (from file list or input) and load tabs
  const handleSelectSpreadsheet = async (id: string, titleHint?: string) => {
    setSelectedSpreadsheetId(id);
    setSelectedSpreadsheetTitle(titleHint || 'Google Sheet');
    setIsLoadingTabs(true);
    setImportError(null);
    try {
      const { title, sheets } = await getSpreadsheetTabs(id, token || undefined);
      setSelectedSpreadsheetTitle(title);
      setSheetTabs(sheets);
      if (sheets.length > 0) {
        setSelectedSheetTab(sheets[0].title);
      }
    } catch (err: any) {
      console.error('Failed to load spreadsheet tabs:', err);
      setImportError(err.message || 'Failed to load sheets in this document.');
    } finally {
      setIsLoadingTabs(false);
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = extractSpreadsheetId(urlInput);
    if (!id) {
      setImportError('Invalid Google Sheets URL or Spreadsheet ID format.');
      return;
    }
    handleSelectSpreadsheet(id);
  };

  const handleImport = async () => {
    if (!selectedSpreadsheetId || !selectedSheetTab) {
      setImportError('Please select a spreadsheet and a tab to import.');
      return;
    }

    setIsImporting(true);
    setImportError(null);
    try {
      const dataset = await fetchSheetData(selectedSpreadsheetId, selectedSheetTab, token || undefined);
      onImportDataset(dataset);
      onClose();
    } catch (err: any) {
      console.error('Failed to import sheet data:', err);
      setImportError(err.message || 'Failed to import Google Sheet data.');
    } finally {
      setIsImporting(false);
    }
  };

  const handleExport = async () => {
    if (currentRecords.length === 0) {
      return;
    }
    setIsExporting(true);
    setExportResult(null);
    setImportError(null);
    try {
      const result = await exportToNewGoogleSheet(exportTitle, currentRecords, token || undefined);
      setExportResult(result);
    } catch (err: any) {
      console.error('Export failed:', err);
      setImportError(err.message || 'Failed to export to Google Sheets.');
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  const filteredDriveFiles = driveFiles.filter((f) =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden transition-colors">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Google Sheets Integration
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
                  Live API
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Connect your Google Sheets data source or export report to Drive
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Auth Banner */}
        <div className="px-6 py-3 bg-slate-100 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          {user ? (
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2.5">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || 'User'} className="w-6 h-6 rounded-full" />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[10px]">
                    {user.email?.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="text-slate-700 dark:text-slate-200 font-medium">
                  Connected as: <strong className="font-semibold text-slate-900 dark:text-white">{user.email}</strong>
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors font-medium"
              >
                <LogOut className="w-3.5 h-3.5" /> Disconnect
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between w-full">
              <span className="text-slate-600 dark:text-slate-300 font-medium">
                Sign in with your Google Account to access Spreadsheets
              </span>
              <button
                onClick={handleGoogleLogin}
                disabled={isAuthLoading}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold shadow-xs transition-colors"
              >
                {/* Official Material Google SVG Icon */}
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                {isAuthLoading ? 'Connecting...' : 'Sign in with Google'}
              </button>
            </div>
          )}
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-6">
          <button
            onClick={() => setActiveMode('import')}
            className={`py-3 px-4 font-semibold text-xs border-b-2 flex items-center gap-2 transition-colors ${
              activeMode === 'import'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <UploadCloud className="w-4 h-4" /> Import Data from Google Sheets
          </button>
          <button
            onClick={() => setActiveMode('export')}
            className={`py-3 px-4 font-semibold text-xs border-b-2 flex items-center gap-2 transition-colors ${
              activeMode === 'export'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Download className="w-4 h-4" /> Export Analytics to New Sheet
          </button>
        </div>

        {/* Main Content Area */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {authError && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{authError}</span>
            </div>
          )}

          {importError && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{importError}</span>
            </div>
          )}

          {!user ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                <FileSpreadsheet className="w-8 h-8 text-emerald-500" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Google Account Connection Required
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Please sign in with Google using the button above to safely import your sales reports or create live Google Spreadsheets directly in your Drive.
                </p>
              </div>
              <button
                onClick={handleGoogleLogin}
                disabled={isAuthLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg shadow-sm transition-all"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Sign in to Access Google Sheets
              </button>
            </div>
          ) : activeMode === 'import' ? (
            <div className="space-y-4">
              {/* Option 1: Direct Link Input */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5 text-blue-500" />
                  Paste Google Sheet URL or Spreadsheet ID
                </label>
                <form onSubmit={handleUrlSubmit} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKbB..."
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={!urlInput.trim() || isLoadingTabs}
                    className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg disabled:opacity-50 transition-colors"
                  >
                    {isLoadingTabs ? 'Loading...' : 'Fetch Sheet'}
                  </button>
                </form>
              </div>

              {/* Option 2: Drive Spreadsheets Picker */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Your Google Drive Spreadsheets ({driveFiles.length})
                  </span>
                  <button
                    onClick={() => loadDriveFiles(token!)}
                    disabled={isLoadingDrive}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <RefreshCw className={`w-3 h-3 ${isLoadingDrive ? 'animate-spin' : ''}`} /> Refresh Files
                  </button>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Filter spreadsheet files..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {isLoadingDrive ? (
                    <div className="p-6 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-500" /> Loading files from Drive...
                    </div>
                  ) : filteredDriveFiles.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      No Google Spreadsheets found in your Drive. Try pasting a URL above.
                    </div>
                  ) : (
                    filteredDriveFiles.map((file) => {
                      const isSelected = selectedSpreadsheetId === file.id;
                      return (
                        <div
                          key={file.id}
                          onClick={() => handleSelectSpreadsheet(file.id, file.name)}
                          className={`p-3 text-xs flex items-center justify-between cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 font-semibold'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileSpreadsheet className={`w-4 h-4 shrink-0 ${isSelected ? 'text-emerald-600' : 'text-slate-400'}`} />
                            <span className="truncate">{file.name}</span>
                          </div>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Worksheet Tab Selection & Import Preview */}
              {selectedSpreadsheetId && (
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-emerald-600" />
                        Selected Document: <span className="text-emerald-600 font-extrabold">{selectedSpreadsheetTitle}</span>
                      </h4>
                    </div>
                  </div>

                  {isLoadingTabs ? (
                    <div className="py-3 text-xs text-slate-500 flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-500" /> Fetching worksheet tabs...
                    </div>
                  ) : sheetTabs.length > 0 ? (
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Choose Worksheet Tab:
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {sheetTabs.map((t) => (
                          <button
                            key={t.title}
                            type="button"
                            onClick={() => setSelectedSheetTab(t.title)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                              selectedSheetTab === t.title
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {t.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500">No worksheet tabs detected.</div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={handleImport}
                      disabled={isImporting || !selectedSheetTab}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm inline-flex items-center gap-2 transition-all disabled:opacity-50"
                    >
                      {isImporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      {isImporting ? 'Parsing Sales Data...' : `Import Data from Tab "${selectedSheetTab}"`}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Export Mode */
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                      Export Current Dataset ({currentRecords.length} Records)
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Creates a clean Google Sheet document in your Drive with all active filtered sales entries.
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-500">Spreadsheet Title</label>
                  <input
                    type="text"
                    value={exportTitle}
                    onChange={(e) => setExportTitle(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-medium outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <button
                  onClick={handleExport}
                  disabled={isExporting || currentRecords.length === 0}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-xs inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  {isExporting ? 'Creating Google Sheet...' : `Export ${currentRecords.length} Lines to Google Sheets`}
                </button>
              </div>

              {exportResult && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100 text-xs space-y-2 animate-in fade-in">
                  <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" /> Export Completed Successfully!
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">
                    Your spreadsheet has been saved to your Google Drive.
                  </p>
                  <a
                    href={exportResult.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-md transition-colors"
                  >
                    Open Sheet in Google Docs <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            Automatic Column Normalization (Party, BillNo, Date, Qty, BillAmount)
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
