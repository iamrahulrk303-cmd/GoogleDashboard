import React from 'react';
import { X, Building2, User, Package, FileText, Receipt, Layers } from 'lucide-react';
import {
  PartySummary,
  ProductSummary,
  CompanySummary,
  InvoiceGroup,
  SalesRecord,
} from '../types';
import { formatRupee, formatNumber, formatDate } from '../utils/formatters';

interface DetailModalProps {
  type: 'party' | 'product' | 'company' | 'invoice' | null;
  data: PartySummary | ProductSummary | CompanySummary | InvoiceGroup | null;
  records: SalesRecord[];
  onClose: () => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  type,
  data,
  records,
  onClose,
}) => {
  if (!type || !data) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-sm">
              {type === 'party' && <User className="w-5 h-5" />}
              {type === 'product' && <Package className="w-5 h-5" />}
              {type === 'company' && <Building2 className="w-5 h-5" />}
              {type === 'invoice' && <FileText className="w-5 h-5" />}
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {type} Detail Drill-down
              </span>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {type === 'party' && (data as PartySummary).partyName}
                {type === 'product' && (data as ProductSummary).itemName}
                {type === 'company' && (data as CompanySummary).companyName}
                {type === 'invoice' && `Invoice #${(data as InvoiceGroup).billNo}`}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-6">
          {/* PARTY DRILLDOWN */}
          {type === 'party' && (() => {
            const party = data as PartySummary;
            const partyRecs = records.filter((r) => r.partyName === party.partyName);
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-400">Total Sales</div>
                    <div className="text-sm font-bold font-mono text-indigo-600 dark:text-indigo-400">
                      {formatRupee(party.totalSales)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-400">Total Bills</div>
                    <div className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                      {formatNumber(party.totalBills)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-400">Total Quantity</div>
                    <div className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                      {formatNumber(party.totalQuantity)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-400">Avg Bill Value</div>
                    <div className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400">
                      {formatRupee(party.avgBillValue)}
                    </div>
                  </div>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 font-bold text-xs text-slate-900 dark:text-white">
                    Recent Transactions for {party.partyName}
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 dark:bg-slate-800/60 text-slate-500 font-semibold uppercase tracking-wider">
                        <tr>
                          <th className="p-2.5">Bill No#</th>
                          <th className="p-2.5">Date</th>
                          <th className="p-2.5">Product Item</th>
                          <th className="p-2.5 text-right">Qty</th>
                          <th className="p-2.5 text-right">Bill Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                        {partyRecs.slice(0, 15).map((r) => (
                          <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="p-2.5 text-indigo-600 dark:text-indigo-400 font-bold">
                              {r.billNo}
                            </td>
                            <td className="p-2.5 text-slate-400">{formatDate(r.date)}</td>
                            <td className="p-2.5 font-sans font-medium text-slate-900 dark:text-white truncate max-w-[160px]">
                              {r.itemName}
                            </td>
                            <td className="p-2.5 text-right font-bold">{formatNumber(r.qty)}</td>
                            <td className="p-2.5 text-right font-bold text-slate-900 dark:text-white">
                              {formatRupee(r.billAmount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* PRODUCT DRILLDOWN */}
          {type === 'product' && (() => {
            const prod = data as ProductSummary;
            const prodRecs = records.filter((r) => r.itemName === prod.itemName);
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-400">Total Sales</div>
                    <div className="text-sm font-bold font-mono text-indigo-600 dark:text-indigo-400">
                      {formatRupee(prod.totalSales)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-400">Units Sold</div>
                    <div className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                      {formatNumber(prod.totalQuantity)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-400">MRP</div>
                    <div className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                      ₹{prod.mrp}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-400">Manufacturer</div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {prod.companyName}
                    </div>
                  </div>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 font-bold text-xs text-slate-900 dark:text-white">
                    Parties Purchasing {prod.itemName}
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 dark:bg-slate-800/60 text-slate-500 font-semibold uppercase tracking-wider">
                        <tr>
                          <th className="p-2.5">Party Name</th>
                          <th className="p-2.5">Bill No#</th>
                          <th className="p-2.5 text-right">Qty</th>
                          <th className="p-2.5 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                        {prodRecs.slice(0, 15).map((r) => (
                          <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="p-2.5 font-sans font-semibold text-slate-900 dark:text-white">
                              {r.partyName}
                            </td>
                            <td className="p-2.5 text-indigo-600 dark:text-indigo-400 font-bold">
                              {r.billNo}
                            </td>
                            <td className="p-2.5 text-right font-bold">{formatNumber(r.qty)}</td>
                            <td className="p-2.5 text-right font-bold text-slate-900 dark:text-white">
                              {formatRupee(r.billAmount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* INVOICE BREAKDOWN DRILLDOWN */}
          {type === 'invoice' && (() => {
            const inv = data as InvoiceGroup;
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-400">Customer Party</div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {inv.partyName}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-400">Invoice Date</div>
                    <div className="text-xs font-bold font-mono text-slate-900 dark:text-white">
                      {formatDate(inv.date)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-400">Line Items</div>
                    <div className="text-xs font-bold font-mono text-slate-900 dark:text-white">
                      {inv.items.length} items
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] text-slate-400">Total Invoice Amount</div>
                    <div className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400">
                      {formatRupee(inv.totalBillAmount)}
                    </div>
                  </div>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 font-bold text-xs text-slate-900 dark:text-white">
                    Invoice Line Items List
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 dark:bg-slate-800/60 text-slate-500 font-semibold uppercase tracking-wider">
                      <tr>
                        <th className="p-2.5">Item Name</th>
                        <th className="p-2.5">Company</th>
                        <th className="p-2.5 text-right">MRP</th>
                        <th className="p-2.5 text-right">Qty</th>
                        <th className="p-2.5 text-right">Taxable</th>
                        <th className="p-2.5 text-right">Tax</th>
                        <th className="p-2.5 text-right">Bill Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                      {inv.items.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="p-2.5 font-sans font-semibold text-slate-900 dark:text-white">
                            {item.itemName}
                          </td>
                          <td className="p-2.5 font-sans text-slate-500">{item.companyName}</td>
                          <td className="p-2.5 text-right">₹{item.mrp}</td>
                          <td className="p-2.5 text-right font-bold">{formatNumber(item.qty)}</td>
                          <td className="p-2.5 text-right text-slate-500">
                            {formatRupee(item.taxableAmount)}
                          </td>
                          <td className="p-2.5 text-right text-amber-600">
                            {formatRupee(item.taxAmount)}
                          </td>
                          <td className="p-2.5 text-right font-bold text-slate-900 dark:text-white">
                            {formatRupee(item.billAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
          >
            Close Detail View
          </button>
        </div>
      </div>
    </div>
  );
};
