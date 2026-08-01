import React, { useRef } from 'react';
import {
  BarChart3,
  RefreshCw,
  Sun,
  Moon,
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Database,
} from 'lucide-react';
import { formatTimestamp } from '../utils/formatters';
import { ParsedDataset, ActiveTab } from '../types';

interface HeaderProps {
  dataset: ParsedDataset;
  lastUpdated: string;
  isRefreshing: boolean;
  onRefresh: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onFileUpload: (file: File) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onOpenGoogleSheets: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  dataset,
  lastUpdated,
  isRefreshing,
  onRefresh,
  theme,
  onToggleTheme,
  onFileUpload,
  onNavigateTab,
  onOpenGoogleSheets,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileUpload(e.target.files[0]);
    }
  };

  const getSourceBadge = () => {
    switch (dataset.source) {
      case 'sheets':
        return (
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Connected: <span className="font-semibold text-slate-900 dark:text-white">{dataset.sheetName || 'Google Sheet'}</span> ({dataset.records.length.toLocaleString('en-IN')} records)
          </div>
        );
      case 'excel':
        return (
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 font-medium">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            File Connected: <span className="font-semibold text-slate-900 dark:text-white">{dataset.sheetName || 'Excel File'}</span> ({dataset.records.length.toLocaleString('en-IN')} records)
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 font-medium">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            Mode: Demo Dataset ({dataset.records.length.toLocaleString('en-IN')} records)
          </div>
        );
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
        {/* Logo & Title */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-extrabold text-sm tracking-wider">
              S
            </div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              SALES<span className="text-blue-600">LYTIX</span>
            </span>
          </div>

          <div className="hidden sm:block h-4 w-px bg-slate-200 dark:bg-slate-700" />

          <div className="hidden md:flex items-center gap-3">
            {getSourceBadge()}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 sm:gap-4">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".xlsx, .xls, .csv"
            className="hidden"
          />

          <button
            onClick={onOpenGoogleSheets}
            title="Import or Export with Google Sheets"
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">Google Sheets</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            title="Upload SALE REPORT Excel file"
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors shadow-xs"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span className="hidden sm:inline">Upload Excel</span>
          </button>

          <div className="hidden lg:flex flex-col items-end text-xs text-slate-400 font-mono uppercase">
            <span>Last updated</span>
            <span className="text-slate-700 dark:text-slate-300 font-semibold">
              {formatTimestamp(lastUpdated)}
            </span>
          </div>

          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all disabled:opacity-50"
            title="Fetch latest data from source"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">
              {isRefreshing ? 'Syncing...' : 'Refresh'}
            </span>
          </button>

          <button
            onClick={onToggleTheme}
            className="p-1.5 rounded-md bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>
        </div>
      </div>
    </header>
  );
};
