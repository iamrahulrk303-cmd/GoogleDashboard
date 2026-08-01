import React, { useState } from 'react';
import {
  FileText,
  Search,
  Download,
  Eye,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import { SalesRecord, FilterState } from '../types';
import { formatRupee, formatNumber, formatDate } from '../utils/formatters';

interface InvoiceDetailsTabProps {
  records: SalesRecord[];
  onSelectInvoice: (billNo: string) => void;
  onExportFiltered: (format: 'xlsx' | 'csv') => void;
}

export const InvoiceDetailsTab: React.FC<InvoiceDetailsTabProps> = ({
  records,
  onSelectInvoice,
  onExportFiltered,
}) => {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<keyof SalesRecord>('billNo');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  // Filter local search
  const filtered = records.filter((r) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      r.billNo.toLowerCase().includes(q) ||
      r.partyName.toLowerCase().includes(q) ||
      r.itemName.toLowerCase().includes(q) ||
      r.companyName.toLowerCase().includes(q) ||
      r.type.toLowerCase().includes(q)
    );
  });

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];
    if (valA === undefined) valA = '';
    if (valB === undefined) valB = '';

    if (typeof valA === 'string') {
      return sortOrder === 'asc'
        ? (valA as string).localeCompare(valB as string)
        : (valB as string).localeCompare(valA as string);
    }
    return sortOrder === 'asc'
      ? (valA as number) - (valB as number)
      : (valB as number) - (valA as number);
  });

  // Pagination
  const totalRecords = sorted.length;
  const totalPages = Math.ceil(totalRecords / pageSize) || 1;
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const paginated = sorted.slice(startIndex, startIndex + pageSize);

  const toggleSort = (field: keyof SalesRecord) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      {/* Top Action Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Invoice Master Line-Item Register
            </h2>
            <p className="text-xs text-slate-500">
              Showing {totalRecords.toLocaleString('en-IN')} line items across sales transactions
            </p>
          </div>
        </div>

        {/* Search & Export Controls */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search Invoices..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 pr-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <button
            onClick={() => onExportFiltered('xlsx')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export Excel
          </button>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th
                  onClick={() => toggleSort('billNo')}
                  className="py-3 px-4 cursor-pointer hover:text-indigo-600"
                >
                  <div className="flex items-center gap-1">
                    Bill No# <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('date')}
                  className="py-3 px-4 cursor-pointer hover:text-indigo-600"
                >
                  <div className="flex items-center gap-1">
                    Date <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4">Party Name</th>
                <th className="py-3 px-4">Company</th>
                <th className="py-3 px-4">Item Name</th>
                <th className="py-3 px-4">Type</th>
                <th
                  onClick={() => toggleSort('qty')}
                  className="py-3 px-4 cursor-pointer hover:text-indigo-600 text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    Qty <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('taxableAmount')}
                  className="py-3 px-4 cursor-pointer hover:text-indigo-600 text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    Taxable <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4 text-right">Tax</th>
                <th
                  onClick={() => toggleSort('billAmount')}
                  className="py-3 px-4 cursor-pointer hover:text-indigo-600 text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    Bill Amount <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4 text-center">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-mono">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-slate-400 font-sans">
                    No matching sales invoice records.
                  </td>
                </tr>
              ) : (
                paginated.map((rec) => (
                  <tr
                    key={rec.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-indigo-600 dark:text-indigo-400">
                      {rec.billNo}
                    </td>
                    <td className="py-3 px-4 text-slate-400">{formatDate(rec.date)}</td>
                    <td className="py-3 px-4 font-sans font-semibold text-slate-900 dark:text-white max-w-[180px] truncate">
                      {rec.partyName}
                    </td>
                    <td className="py-3 px-4 font-sans text-slate-500 max-w-[140px] truncate">
                      {rec.companyName}
                    </td>
                    <td className="py-3 px-4 font-sans max-w-[200px] truncate">
                      {rec.itemName}
                    </td>
                    <td className="py-3 px-4 font-sans text-[11px]">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {rec.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-bold">{formatNumber(rec.qty)}</td>
                    <td className="py-3 px-4 text-right text-slate-500">
                      {formatRupee(rec.taxableAmount)}
                    </td>
                    <td className="py-3 px-4 text-right text-amber-600">
                      {formatRupee(rec.taxAmount)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-white">
                      {formatRupee(rec.billAmount)}
                    </td>
                    <td className="py-3 px-4 text-center font-sans">
                      <button
                        onClick={() => onSelectInvoice(rec.billNo)}
                        className="p-1.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950 rounded-lg transition-colors"
                        title="View invoice breakdown"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>
              Showing {startIndex + 1} - {Math.min(startIndex + pageSize, totalRecords)} of{' '}
              {totalRecords}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 font-semibold text-slate-700 dark:text-slate-300">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
