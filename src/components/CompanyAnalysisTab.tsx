import React, { useState } from 'react';
import { Building2, PieChart, BarChart3, Eye, Users, Package } from 'lucide-react';
import { CompanySummary, SalesRecord } from '../types';
import { formatRupee, formatNumber, formatPercent } from '../utils/formatters';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';

interface CompanyAnalysisTabProps {
  companySummaries: CompanySummary[];
  records: SalesRecord[];
  onSelectCompany: (companyName: string) => void;
}

const BAR_COLORS = ['#6366f1', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];

export const CompanyAnalysisTab: React.FC<CompanyAnalysisTabProps> = ({
  companySummaries,
  records,
  onSelectCompany,
}) => {
  const [selectedCompany, setSelectedCompany] = useState<string | null>(
    companySummaries[0]?.companyName || null
  );

  const activeCompany = companySummaries.find((c) => c.companyName === selectedCompany);

  // Filter records for active company drilldown
  const companyRecords = records.filter((r) => r.companyName === selectedCompany);

  // Top Parties for selected company
  const companyPartiesMap: Record<string, number> = {};
  const companyProductsMap: Record<string, { qty: number; sales: number }> = {};

  companyRecords.forEach((r) => {
    companyPartiesMap[r.partyName] = (companyPartiesMap[r.partyName] || 0) + r.billAmount;
    if (!companyProductsMap[r.itemName]) {
      companyProductsMap[r.itemName] = { qty: 0, sales: 0 };
    }
    companyProductsMap[r.itemName].qty += r.qty;
    companyProductsMap[r.itemName].sales += r.billAmount;
  });

  const topPartiesForCompany = Object.entries(companyPartiesMap)
    .map(([name, sales]) => ({ name, sales }))
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5);

  const topProductsForCompany = Object.entries(companyProductsMap)
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Company Performance Summary Cards */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-500" />
              Company Division Breakdown
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Comparative revenue and bill volume across pharmaceutical manufacturers
            </p>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={companySummaries} margin={{ top: 10, right: 30, left: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="companyName" tick={{ fontSize: 10 }} interval={0} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(val) => formatRupee(val, true)} />
              <Tooltip formatter={(val: number) => [formatRupee(val), 'Total Sales']} />
              <Bar dataKey="totalSales" radius={[8, 8, 0, 0]}>
                {companySummaries.map((entry, index) => (
                  <Cell key={entry.companyName} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-bold text-sm text-slate-900 dark:text-white">
          Company Sales Matrix
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Company Name</th>
                <th className="py-3 px-4 text-right">Total Sales</th>
                <th className="py-3 px-4 text-right">Total Qty</th>
                <th className="py-3 px-4 text-right">Total Bills</th>
                <th className="py-3 px-4 text-right">Avg Bill Value</th>
                <th className="py-3 px-4 text-right">Share %</th>
                <th className="py-3 px-4 text-center">Drilldown</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {companySummaries.map((comp) => {
                const isSelected = selectedCompany === comp.companyName;
                return (
                  <tr
                    key={comp.companyName}
                    onClick={() => setSelectedCompany(comp.companyName)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/40 font-semibold'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                      {comp.companyName}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {formatRupee(comp.totalSales)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono">{formatNumber(comp.totalQuantity)}</td>
                    <td className="py-3 px-4 text-right font-mono">{formatNumber(comp.totalBills)}</td>
                    <td className="py-3 px-4 text-right font-mono text-emerald-600 dark:text-emerald-400">
                      {formatRupee(comp.avgBillValue)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-purple-600 dark:text-purple-400">
                      {formatPercent(comp.contributionPercent)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCompany(comp.companyName);
                        }}
                        className="p-1.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Company Drilldown Panel */}
      {activeCompany && (
        <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 border border-indigo-200/60 dark:border-indigo-900/60 shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Company Deep-Dive
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {activeCompany.companyName}
              </h3>
            </div>
            <div className="text-right">
              <div className="text-xs font-semibold text-slate-400">Contribution Share</div>
              <div className="text-base font-extrabold text-indigo-600 dark:text-indigo-400">
                {formatPercent(activeCompany.contributionPercent)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top Parties */}
            <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-500" /> Top Customers for {activeCompany.companyName}
              </h4>
              <div className="space-y-2">
                {topPartiesForCompany.map((tp, idx) => (
                  <div key={tp.name} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-none">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{idx + 1}. {tp.name}</span>
                    <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{formatRupee(tp.sales)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Products */}
            <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-1.5">
                <Package className="w-4 h-4 text-emerald-500" /> Top Products for {activeCompany.companyName}
              </h4>
              <div className="space-y-2">
                {topProductsForCompany.map((tprod, idx) => (
                  <div key={tprod.name} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-none">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{idx + 1}. {tprod.name}</span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{formatRupee(tprod.sales)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
