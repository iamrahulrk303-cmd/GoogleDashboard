import React, { useState } from 'react';
import { TrendingUp, Calendar, ArrowUpRight, ArrowDownRight, BarChart2 } from 'lucide-react';
import { SalesRecord } from '../types';
import { formatRupee, formatNumber, formatPercent } from '../utils/formatters';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';

interface SalesAnalysisTabProps {
  records: SalesRecord[];
}

type MetricType = 'sales' | 'bills' | 'quantity';

export const SalesAnalysisTab: React.FC<SalesAnalysisTabProps> = ({ records }) => {
  const [metric, setMetric] = useState<MetricType>('sales');

  // Group by Month
  const monthlyMap: Record<
    string,
    { month: string; sales: number; bills: Set<string>; qty: number }
  > = {};

  // Group by Date
  const dailyMap: Record<
    string,
    { date: string; sales: number; bills: Set<string>; qty: number }
  > = {};

  records.forEach((r) => {
    // Month aggregation
    if (!monthlyMap[r.month]) {
      monthlyMap[r.month] = { month: r.month, sales: 0, bills: new Set(), qty: 0 };
    }
    monthlyMap[r.month].sales += r.billAmount;
    monthlyMap[r.month].qty += r.qty;
    if (r.billNo) monthlyMap[r.month].bills.add(r.billNo);

    // Daily aggregation
    if (r.date) {
      if (!dailyMap[r.date]) {
        dailyMap[r.date] = { date: r.date, sales: 0, bills: new Set(), qty: 0 };
      }
      dailyMap[r.date].sales += r.billAmount;
      dailyMap[r.date].qty += r.qty;
      if (r.billNo) dailyMap[r.date].bills.add(r.billNo);
    }
  });

  const monthlyChartData = Object.values(monthlyMap).map((m) => ({
    month: m.month,
    sales: Math.round(m.sales),
    bills: m.bills.size,
    qty: m.qty,
  }));

  const dailyChartData = Object.values(dailyMap)
    .sort((a, b) => (a.date > b.date ? 1 : -1))
    .slice(-30) // Show last 30 active days
    .map((d) => ({
      date: d.date,
      sales: Math.round(d.sales),
      bills: d.bills.size,
      qty: d.qty,
    }));

  // Growth calculation between first half and second half of dataset
  const halfLen = Math.floor(monthlyChartData.length / 2);
  let prevSales = 0;
  let currSales = 0;

  monthlyChartData.forEach((m, idx) => {
    if (idx < halfLen) prevSales += m.sales;
    else currSales += m.sales;
  });

  const growthRate =
    prevSales > 0 ? ((currSales - prevSales) / prevSales) * 100 : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Controls & Metric Selector */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-500" />
            Sales Trend & Growth Analytics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Analyze revenue, bill volumes, and quantity velocity over time.
          </p>
        </div>

        {/* Metric Selector Buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          <button
            onClick={() => setMetric('sales')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              metric === 'sales'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Sales Amount (₹)
          </button>
          <button
            onClick={() => setMetric('bills')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              metric === 'bills'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Bill Volume
          </button>
          <button
            onClick={() => setMetric('quantity')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              metric === 'quantity'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Quantity (Units)
          </button>
        </div>
      </div>

      {/* Growth Banner */}
      {monthlyChartData.length >= 2 && (
        <div className="bg-gradient-to-r from-indigo-500/10 via-blue-500/5 to-transparent border border-indigo-500/20 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${growthRate >= 0 ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/20 text-rose-600 dark:text-rose-400'}`}>
              {growthRate >= 0 ? (
                <ArrowUpRight className="w-6 h-6" />
              ) : (
                <ArrowDownRight className="w-6 h-6" />
              )}
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Period Growth Comparison
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>{formatPercent(growthRate)} Growth</span>
                <span className="text-xs font-normal text-slate-500">
                  (Recent Period {formatRupee(currSales)} vs Prior {formatRupee(prevSales)})
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Monthly Chart */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-indigo-500" />
          Monthly Performance ({metric.toUpperCase()})
        </h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={monthlyChartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis
                tick={{ fontSize: 11 }}
                tickFormatter={(val) =>
                  metric === 'sales' ? formatRupee(val, true) : formatNumber(val)
                }
              />
              <Tooltip
                formatter={(val: number) => [
                  metric === 'sales' ? formatRupee(val) : formatNumber(val),
                  metric.toUpperCase(),
                ]}
              />
              <Bar
                dataKey={metric}
                fill="#6366f1"
                radius={[6, 6, 0, 0]}
              />
              <Line
                type="monotone"
                dataKey={metric}
                stroke="#10b981"
                strokeWidth={3}
                dot={{ r: 5 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Daily Sales Area Chart */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-emerald-500" />
          Daily Sales Run-Rate (Last 30 Days)
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyChartData}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis
                tick={{ fontSize: 11 }}
                tickFormatter={(val) => formatRupee(val, true)}
              />
              <Tooltip formatter={(val: number) => [formatRupee(val), 'Daily Sales']} />
              <Area
                type="monotone"
                dataKey="sales"
                stroke="#10b981"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorSales)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
