import React, { useState } from 'react';
import { Package, Search, ArrowUpDown, Eye } from 'lucide-react';
import { ProductSummary } from '../types';
import { formatRupee, formatNumber } from '../utils/formatters';

interface ProductAnalysisTabProps {
  productSummaries: ProductSummary[];
  onSelectProduct: (itemName: string) => void;
}

export const ProductAnalysisTab: React.FC<ProductAnalysisTabProps> = ({
  productSummaries,
  onSelectProduct,
}) => {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<keyof ProductSummary>('totalSales');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [subTab, setSubTab] = useState<'all' | 'topSales' | 'topQty' | 'bottomSales'>('all');

  const filtered = productSummaries.filter(
    (p) =>
      p.itemName.toLowerCase().includes(search.toLowerCase()) ||
      p.companyName.toLowerCase().includes(search.toLowerCase())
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

  const toggleSort = (field: keyof ProductSummary) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const top10Sales = [...productSummaries].sort((a, b) => b.totalSales - a.totalSales).slice(0, 10);
  const top10Qty = [...productSummaries].sort((a, b) => b.totalQuantity - a.totalQuantity).slice(0, 10);
  const bottom10Sales = [...productSummaries].sort((a, b) => a.totalSales - b.totalSales).slice(0, 10);

  const getDisplayedList = () => {
    switch (subTab) {
      case 'topSales':
        return top10Sales;
      case 'topQty':
        return top10Qty;
      case 'bottomSales':
        return bottom10Sales;
      default:
        return sorted;
    }
  };

  const displayed = getDisplayedList();
  const totalProductSales = productSummaries.reduce((acc, p) => acc + p.totalSales, 0);
  const totalUnits = productSummaries.reduce((acc, p) => acc + p.totalQuantity, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Product Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Total Unique SKUs
          </span>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white font-mono">
            {formatNumber(productSummaries.length)}
          </div>
          <p className="mt-1 text-xs text-slate-500">Active catalog items</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Total Units Sold
          </span>
          <div className="mt-2 text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 font-mono">
            {formatNumber(totalUnits)}
          </div>
          <p className="mt-1 text-xs text-slate-500">Gross physical volume</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Catalog Revenue
          </span>
          <div className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
            {formatRupee(totalProductSales)}
          </div>
          <p className="mt-1 text-xs text-slate-500">Total item sales sum</p>
        </div>
      </div>

      {/* Main Product Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Top Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-indigo-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Product Performance Catalog
            </h3>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold overflow-x-auto">
            <button
              onClick={() => setSubTab('all')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                subTab === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              All Products ({productSummaries.length})
            </button>
            <button
              onClick={() => setSubTab('topSales')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                subTab === 'topSales'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Top 10 Sales
            </button>
            <button
              onClick={() => setSubTab('topQty')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                subTab === 'topQty'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Top 10 Quantity
            </button>
            <button
              onClick={() => setSubTab('bottomSales')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                subTab === 'bottomSales'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Bottom 10 Sales
            </button>
          </div>
        </div>

        {subTab === 'all' && (
          <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by product name or company..."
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
                <th className="py-3 px-4">Product / Item Name</th>
                <th className="py-3 px-4">Company</th>
                <th
                  onClick={() => toggleSort('mrp')}
                  className="py-3 px-4 cursor-pointer hover:text-indigo-600 text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    MRP <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('totalQuantity')}
                  className="py-3 px-4 cursor-pointer hover:text-indigo-600 text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    Qty Sold <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('totalSales')}
                  className="py-3 px-4 cursor-pointer hover:text-indigo-600 text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    Total Sales <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4 text-right">Taxable</th>
                <th className="py-3 px-4 text-right">Tax</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {displayed.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No matching product records.
                  </td>
                </tr>
              ) : (
                displayed.map((prod, idx) => (
                  <tr
                    key={prod.itemName}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                      {prod.itemName}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{prod.companyName}</td>
                    <td className="py-3 px-4 text-right font-mono">₹{prod.mrp}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold">
                      {formatNumber(prod.totalQuantity)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {formatRupee(prod.totalSales)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-500">
                      {formatRupee(prod.totalTaxableAmount)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-amber-600">
                      {formatRupee(prod.totalTaxAmount)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => onSelectProduct(prod.itemName)}
                        className="p-1.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950 rounded-lg transition-colors"
                        title="View detailed product drill-down"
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
