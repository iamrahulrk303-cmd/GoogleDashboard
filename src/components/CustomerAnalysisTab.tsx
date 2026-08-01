import React, { useState } from 'react';
import { Users, Search, Award, TrendingDown, Eye, ArrowUpDown } from 'lucide-react';
import { PartySummary } from '../types';
import { formatRupee, formatNumber, formatDate } from '../utils/formatters';

interface CustomerAnalysisTabProps {
  partySummaries: PartySummary[];
  onSelectParty: (partyName: string) => void;
}

export const CustomerAnalysisTab: React.FC<CustomerAnalysisTabProps> = ({
  partySummaries,
  onSelectParty,
}) => {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<keyof PartySummary>('totalSales');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [subTab, setSubTab] = useState<'all' | 'topSales' | 'topQty' | 'topBills' | 'bottomSales'>('all');

  const filtered = partySummaries.filter((p) =>
    p.partyName.toLowerCase().includes(search.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];
    if (typeof valA === 'string') {
      return sortOrder === 'asc'
        ? (valA as string).localeCompare(valB as string)
        : (valB as string).localeCompare(valA as string);
    }
    return sortOrder === 'asc'
      ? (valA as number) - (valB as number)
      : (valB as number) - (valA as number);
  });

  const toggleSort = (field: keyof PartySummary) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const top10Sales = [...partySummaries].sort((a, b) => b.totalSales - a.totalSales).slice(0, 10);
  const top10Qty = [...partySummaries].sort((a, b) => b.totalQuantity - a.totalQuantity).slice(0, 10);
  const top10Bills = [...partySummaries].sort((a, b) => b.totalBills - a.totalBills).slice(0, 10);
  const bottom10Sales = [...partySummaries].sort((a, b) => a.totalSales - b.totalSales).slice(0, 10);

  const getDisplayedList = () => {
    switch (subTab) {
      case 'topSales':
        return top10Sales;
      case 'topQty':
        return top10Qty;
      case 'topBills':
        return top10Bills;
      case 'bottomSales':
        return bottom10Sales;
      default:
        return sorted;
    }
  };

  const displayedParties = getDisplayedList();

  const totalSalesAll = partySummaries.reduce((acc, p) => acc + p.totalSales, 0);
  const avgSalesPerParty = partySummaries.length > 0 ? totalSalesAll / partySummaries.length : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Total Active Parties
          </span>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white font-mono">
            {formatNumber(partySummaries.length)}
          </div>
          <p className="mt-1 text-xs text-slate-500">Distributors & Retail Accounts</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Total Party Revenue
          </span>
          <div className="mt-2 text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 font-mono">
            {formatRupee(totalSalesAll)}
          </div>
          <p className="mt-1 text-xs text-slate-500">Combined gross billings</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Avg Sales per Party
          </span>
          <div className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
            {formatRupee(avgSalesPerParty)}
          </div>
          <p className="mt-1 text-xs text-slate-500">Average billing per customer</p>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Table Top Controls */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Customer Analytics & Rankings
            </h3>
          </div>

          {/* Sub-Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold overflow-x-auto">
            <button
              onClick={() => setSubTab('all')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                subTab === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              All Parties ({partySummaries.length})
            </button>
            <button
              onClick={() => setSubTab('topSales')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                subTab === 'topSales'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Top 10 Sales
            </button>
            <button
              onClick={() => setSubTab('topQty')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                subTab === 'topQty'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Top 10 Quantity
            </button>
            <button
              onClick={() => setSubTab('topBills')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                subTab === 'topBills'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Top 10 Bills
            </button>
            <button
              onClick={() => setSubTab('bottomSales')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                subTab === 'bottomSales'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Bottom 10 Sales
            </button>
          </div>
        </div>

        {/* Search input if viewing all */}
        {subTab === 'all' && (
          <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search party name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs bg-transparent border-none focus:outline-none text-slate-900 dark:text-white placeholder-slate-400"
            />
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Rank / Party Name</th>
                <th
                  onClick={() => toggleSort('totalSales')}
                  className="py-3 px-4 cursor-pointer hover:text-indigo-600 text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    Total Sales <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('totalBills')}
                  className="py-3 px-4 cursor-pointer hover:text-indigo-600 text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    Total Bills <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('totalQuantity')}
                  className="py-3 px-4 cursor-pointer hover:text-indigo-600 text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    Total Qty <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('avgBillValue')}
                  className="py-3 px-4 cursor-pointer hover:text-indigo-600 text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    Avg Bill Value <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4 text-center">Last Txn</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {displayedParties.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No matching party records found.
                  </td>
                </tr>
              ) : (
                displayedParties.map((p, idx) => (
                  <tr
                    key={p.partyName}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono text-[10px] flex items-center justify-center">
                        {idx + 1}
                      </span>
                      {p.partyName}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {formatRupee(p.totalSales)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono">{formatNumber(p.totalBills)}</td>
                    <td className="py-3 px-4 text-right font-mono">{formatNumber(p.totalQuantity)}</td>
                    <td className="py-3 px-4 text-right font-mono text-emerald-600 dark:text-emerald-400">
                      {formatRupee(p.avgBillValue)}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-400 font-mono">
                      {formatDate(p.lastTransactionDate)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => onSelectParty(p.partyName)}
                        className="p-1.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950 rounded-lg transition-colors"
                        title="View detailed party drill-down"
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
      </div>
    </div>
  );
};
