import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  FileSpreadsheet,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Sun,
  Moon,
  Database,
  ShieldCheck,
} from 'lucide-react';
import { GoogleSheetsConfig, RefreshInterval } from '../types';

interface SettingsTabProps {
  sheetsConfig: GoogleSheetsConfig;
  onUpdateSheetsConfig: (newConfig: GoogleSheetsConfig) => void;
  dataSource: 'demo' | 'excel' | 'sheets';
  onSelectDataSource: (source: 'demo' | 'excel' | 'sheets') => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onManualRefresh: () => void;
  isRefreshing: boolean;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  sheetsConfig,
  onUpdateSheetsConfig,
  dataSource,
  onSelectDataSource,
  theme,
  onToggleTheme,
  onManualRefresh,
  isRefreshing,
}) => {
  const [localConfig, setLocalConfig] = useState<GoogleSheetsConfig>(sheetsConfig);
  const [testStatus, setTestStatus] = useState<{
    testing: boolean;
    success?: boolean;
    message?: string;
  }>({ testing: false });

  const handleTestConnection = async () => {
    setTestStatus({ testing: true });
    try {
      const res = await fetch('/api/sheets/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spreadsheetId: localConfig.spreadsheetId,
          sheetName: localConfig.sheetName,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTestStatus({
          testing: false,
          success: true,
          message: 'Successfully connected to Google Sheet!',
        });
      } else {
        setTestStatus({
          testing: false,
          success: false,
          message: data.error || 'Connection failed. Verify Spreadsheet ID and Sheet Name.',
        });
      }
    } catch (err: unknown) {
      const error = err as Error;
      setTestStatus({
        testing: false,
        success: false,
        message: error.message || 'Network error testing connection.',
      });
    }
  };

  const handleSave = () => {
    onUpdateSheetsConfig(localConfig);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-indigo-500" />
          Dashboard & Data Source Configuration
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage live Google Sheets integration, auto-sync timers, and display options.
        </p>
      </div>

      {/* Active Data Source Selection */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Active Data Source Mode</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => onSelectDataSource('sheets')}
            className="p-4 rounded-xl border text-left transition-all bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200 ring-2 ring-emerald-500/20"
          >
            <CheckCircle2 className="w-5 h-5 mb-2 text-emerald-500" />
            <div className="text-xs font-bold">Live Google Sheets API (Connected)</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
              Syncing directly from Google Sheets as single source of truth
            </div>
          </button>

          <button
            onClick={() => onSelectDataSource('excel')}
            className={`p-4 rounded-xl border text-left transition-all ${
              dataSource === 'excel'
                ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-500 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-500/20'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
            }`}
          >
            <FileSpreadsheet className="w-5 h-5 mb-2 text-blue-500" />
            <div className="text-xs font-bold">Local Excel File Import</div>
            <div className="text-[11px] text-slate-500 mt-1">
              Import a offline Excel file (.xlsx / .csv)
            </div>
          </button>
        </div>
      </div>

      {/* Google Sheets API Config */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
              Google Sheets Connection Parameters
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Set the Spreadsheet ID and target sheet name for live polling.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
            Backend API Proxy
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-300">
              Google Spreadsheet ID
            </label>
            <input
              type="text"
              value={localConfig.spreadsheetId}
              onChange={(e) =>
                setLocalConfig({ ...localConfig, spreadsheetId: e.target.value })
              }
              placeholder="e.g. 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-300">
              Sheet Name
            </label>
            <input
              type="text"
              value={localConfig.sheetName}
              onChange={(e) => setLocalConfig({ ...localConfig, sheetName: e.target.value })}
              placeholder="e.g. party_wise_sale_analysis"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-300">
              Automatic Sync Interval
            </label>
            <select
              value={localConfig.refreshInterval}
              onChange={(e) =>
                setLocalConfig({
                  ...localConfig,
                  refreshInterval: e.target.value as RefreshInterval,
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-1 focus:ring-indigo-500"
            >
              <option value="off">Off (Manual Refresh Only)</option>
              <option value="1m">Every 1 Minute</option>
              <option value="5m">Every 5 Minutes</option>
              <option value="10m">Every 10 Minutes</option>
              <option value="30m">Every 30 Minutes</option>
            </select>
          </div>
        </div>

        {/* Test Connection Result */}
        {testStatus.message && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
              testStatus.success
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
            }`}
          >
            {testStatus.success ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{testStatus.message}</span>
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            onClick={handleTestConnection}
            disabled={testStatus.testing}
            className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            {testStatus.testing ? 'Testing...' : 'Test Connection'}
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onManualRefresh}
              disabled={isRefreshing}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 transition-colors"
            >
              Sync Now
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
            >
              Save Configuration
            </button>
          </div>
        </div>
      </div>

      {/* Appearance Settings */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Appearance & Theme</h3>
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-600 dark:text-slate-400">Current Dashboard Theme:</span>
          <button
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold"
          >
            {theme === 'light' ? (
              <>
                <Sun className="w-4 h-4 text-amber-500" /> Light Mode
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-400" /> Dark Mode
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
