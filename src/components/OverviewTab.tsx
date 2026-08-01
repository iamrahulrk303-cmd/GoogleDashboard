import React from 'react';
import {
  DollarSign,
  FileText,
  Package,
  Receipt,
  Percent,
  Calculator,
  Users,
  Building2,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import { KpiCard } from './KpiCard';
import {
  KpiSummary,
  SalesRecord,
  CompanySummary,
  PartySummary,
  ProductSummary,
  ActiveTab,
} from '../types';
import { formatRupee, formatNumber, formatDate } from '../utils/formatters';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

interface OverviewTabProps {
  summary: KpiSummary;
  records: SalesRecord[];
  companySummaries: CompanySummary[];
  partySummaries: PartySummary[];
  productSummaries: ProductSummary[];
  onNavigateTab: (tab: ActiveTab) => void;
  onSelectParty: (partyName: string) => void;
  onSelectProduct: (itemName: string) => void;
  onSelectCompany: (companyName: string) => void;
}

const PIE_COLORS = ['#6366f1', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];

export const OverviewTab: React.FC<OverviewTabProps> = ({
  summary,
  records,
  companySummaries,
  partySummaries,
  productSummaries,
  onNavigateTab,
  onSelectParty,
  onSelectProduct,
  onSelectCompany,
}) => {
  // Aggregate Monthly Sales Data for Chart
  const monthlyMap: Record<string, { month: string; sales: number; bills: Set<string>; qty: number }> = {};
  records.forEach((r) => {
    if (!monthlyMap[r.month]) {
      monthlyMap[r.month] = { month: r.month, sales: 0, bills: new Set(), qty: 0 };
    }
    monthlyMap[r.month].sales += r.billAmount;
    monthlyMap[r.month].qty += r.qty;
    if (r.billNo) monthlyMap[r.month].bills.add(r.billNo);
  });

  const monthlyChartData = Object.values(monthlyMap).map((item) => ({
    month: item.month,
    sales: Math.round(item.sales),
    bills: item.bills.size,
    qty: item.qty,
  }));

  const topCompanies = companySummaries.slice(0, 5);
  const topParties = partySummaries.slice(0, 5);
  const topProducts = productSummaries.slice(0, 5);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 8 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Sales"
          value={formatRupee(summary.totalSales)}
          icon={DollarSign}
          tooltip="SUM of Bill Amount across all filtered sales records."
          colorScheme="indigo"
        />
        <KpiCard
          title="Total Bills"
          value={formatNumber(summary.totalBills)}
          icon={FileText}
          tooltip="COUNT DISTINCT Bill No# in the dataset."
          colorScheme="blue"
        />
        <KpiCard
          title="Total Quantity"
          value={formatNumber(summary.totalQuantity)}
          icon={Package}
          tooltip="SUM of Qty (units sold) across all line items."
          colorScheme="purple"
        />
        <KpiCard
          title="Total Taxable Sales"
          value={formatRupee(summary.totalTaxableSales)}
          icon={Receipt}
          tooltip="SUM of Taxable Amount (assessable pre-tax sales)."
          colorScheme="emerald"
        />
        <KpiCard
          title="Total Tax"
          value={formatRupee(summary.totalTax)}
          icon={Percent}
          tooltip="SUM of Tax Amount (GST 12%/18%)."
          colorScheme="amber"
        />
        <KpiCard
          title="Average Bill Value"
          value={formatRupee(summary.avgBillValue)}
          icon={Calculator}
          tooltip="Total Sales divided by Unique Bill Count."
          colorScheme="cyan"
        />
        <KpiCard
          title="Total Parties"
          value={formatNumber(summary.totalParties)}
          icon={Users}
          tooltip="COUNT DISTINCT Party Name (active distributors & retail customers)."
          colorScheme="rose"
        />
        <KpiCard
          title="Total Companies"
          value={formatNumber(summary.totalCompanies)}
          icon={Building2}
          tooltip="COUNT DISTINCT Company Name / Brands in dataset."
          colorScheme="teal"
        />
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Sales & Bills Chart (2 Cols) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-500" />
                Monthly Sales & Invoice Trends
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Revenue (Bars) vs Total Bills Issued (Line)
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('sales')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
            >
              Detailed Trends <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyChartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(val) => formatRupee(val, true)}
                />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(val: number, name: string) => {
                    if (name === 'sales') return [formatRupee(val), 'Total Sales'];
                    return [formatNumber(val), 'Bills Count'];
                  }}
                  contentStyle={{
                    borderRadius: '12px',
                    fontSize: '12px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="sales"
                  name="sales"
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="bills"
                  name="bills"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Company Contribution Pie Chart (1 Col) */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-indigo-500" />
                Company Contribution
              </h3>
              <button
                onClick={() => onNavigateTab('company')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                View All
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Sales share across pharmaceutical divisions
            </p>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={topCompanies}
                    dataKey="totalSales"
                    nameKey="companyName"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {topCompanies.map((entry, index) => (
                      <Cell
                        key={entry.companyName}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: number) => formatRupee(val)} />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    formatter={(val) => (
                      <span className="text-[11px] text-slate-600 dark:text-slate-300">
                        {val}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Top Parties & Products Summary Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 5 Parties */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-500" />
              Top Parties / Customers
            </h3>
            <button
              onClick={() => onNavigateTab('customer')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Customer Directory →
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {topParties.map((p, idx) => (
              <div
                key={p.partyName}
                onClick={() => {
                  onSelectParty(p.partyName);
                  onNavigateTab('customer');
                }}
                className="py-2.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 px-2 rounded-xl cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      {p.partyName}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {p.totalBills} Bills • {formatNumber(p.totalQuantity)} Qty
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold font-mono text-indigo-600 dark:text-indigo-400">
                    {formatRupee(p.totalSales)}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Avg: {formatRupee(p.avgBillValue)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top 5 Products */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Package className="w-4 h-4 text-indigo-500" />
              Top Selling Products
            </h3>
            <button
              onClick={() => onNavigateTab('product')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Product Catalog →
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {topProducts.map((prod, idx) => (
              <div
                key={prod.itemName}
                onClick={() => {
                  onSelectProduct(prod.itemName);
                  onNavigateTab('product');
                }}
                className="py-2.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 px-2 rounded-xl cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-mono text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-1">
                      {prod.itemName}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {prod.companyName} • MRP: ₹{prod.mrp}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold font-mono text-emerald-600 dark:text-emerald-400">
                    {formatRupee(prod.totalSales)}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {formatNumber(prod.totalQuantity)} Units
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
