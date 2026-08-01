import React from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  Copy,
  Info,
  Layers,
} from 'lucide-react';
import { DataQualityMetrics } from '../types';
import { formatNumber } from '../utils/formatters';

interface DataQualityTabProps {
  metrics: DataQualityMetrics;
}

export const DataQualityTab: React.FC<DataQualityTabProps> = ({ metrics }) => {
  const safeMetrics: DataQualityMetrics = metrics || {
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
  };

  const healthPercent =
    safeMetrics.totalRows > 0
      ? Math.round((safeMetrics.validRows / safeMetrics.totalRows) * 100)
      : 100;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center font-extrabold text-xl font-mono shadow-md ${
              healthPercent === 100
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
            }`}
          >
            {healthPercent}%
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-indigo-500" />
              Dataset Quality & Health Audit
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Automated data validation rules, blank cell detection, and duplicate line checks.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
            Total Rows: {formatNumber(safeMetrics.totalRows)}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-200 dark:border-emerald-800">
            Valid Rows: {formatNumber(safeMetrics.validRows)}
          </span>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Blank Party Names</span>
            <FileCheck className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white font-mono">
            {safeMetrics.blankParties}
          </div>
          <p className="text-[11px] text-slate-400">Rows missing customer name</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Blank Bill Numbers</span>
            <FileCheck className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white font-mono">
            {safeMetrics.blankBillNumbers}
          </div>
          <p className="text-[11px] text-slate-400">Rows missing invoice ID</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Invalid Dates</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white font-mono">
            {safeMetrics.invalidDates}
          </div>
          <p className="text-[11px] text-slate-400">Unparseable date strings</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Multi-Item Invoices</span>
            <Layers className="w-4 h-4 text-purple-500" />
          </div>
          <div className="mt-2 text-xl font-extrabold text-indigo-600 dark:text-indigo-400 font-mono">
            {safeMetrics.duplicateInvoices}
          </div>
          <p className="text-[11px] text-slate-400">Additional line items sharing same Bill No#</p>
        </div>
      </div>

      {/* Warnings & Data Integrity Rules List */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Info className="w-4 h-4 text-indigo-500" />
          Data Quality Warnings & Diagnostics
        </h3>

        {safeMetrics.warnings.length === 0 ? (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-4 h-4" />
            No data quality issues detected! All records meet validation requirements.
          </div>
        ) : (
          <div className="space-y-2">
            {safeMetrics.warnings.map((warn, i) => (
              <div
                key={i}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2.5 border border-slate-200 dark:border-slate-700"
              >
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{warn}</div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Data validation guard protects the live dashboard from crashing on missing values.
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
