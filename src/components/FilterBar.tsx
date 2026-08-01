import React, { useState, useEffect } from 'react';
import { Filter, RotateCcw, X, Search, Calendar, Building, User, Tag, FileCode } from 'lucide-react';
import { FilterState, SalesRecord } from '../types';

interface FilterBarProps {
  records: SalesRecord[];
  filters: FilterState;
  onApplyFilters: (newFilters: FilterState) => void;
  onResetFilters: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  records,
  filters,
  onApplyFilters,
  onResetFilters,
}) => {
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);
  const [autoApply, setAutoApply] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  // Extract unique options from current records
  const monthsList = Array.from(new Set(records.map((r) => r.month))).filter(Boolean).sort();
  const companiesList = Array.from(new Set(records.map((r) => r.companyName))).filter(Boolean).sort();
  const partiesList = Array.from(new Set(records.map((r) => r.partyName))).filter(Boolean).sort();
  const typesList = Array.from(new Set(records.map((r) => r.type))).filter(Boolean).sort();
  const itemsList = Array.from(new Set(records.map((r) => r.itemName))).filter(Boolean).sort();

  const handleFieldChange = (field: keyof FilterState, value: unknown) => {
    const updated = { ...localFilters, [field]: value };
    setLocalFilters(updated);
    if (autoApply) {
      onApplyFilters(updated);
    }
  };

  const handleApplyClick = () => {
    onApplyFilters(localFilters);
  };

  const activeChipsCount =
    (localFilters.startDate ? 1 : 0) +
    (localFilters.endDate ? 1 : 0) +
    localFilters.months.length +
    localFilters.companyNames.length +
    localFilters.partyNames.length +
    (localFilters.billNo ? 1 : 0) +
    localFilters.types.length +
    localFilters.itemNames.length +
    (localFilters.searchQuery ? 1 : 0);

  return (
    <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-colors shrink-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5">
        {/* Main Search & Quick Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Global Search */}
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search Party, Bill No#, Item, Company..."
              value={localFilters.searchQuery}
              onChange={(e) => handleFieldChange('searchQuery', e.target.value)}
              className="w-full pl-9 pr-8 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
            />
            {localFilters.searchQuery && (
              <button
                onClick={() => handleFieldChange('searchQuery', '')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Dropdown Selectors */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Company</span>
              <select
                value={localFilters.companyNames[0] || ''}
                onChange={(e) =>
                  handleFieldChange('companyNames', e.target.value ? [e.target.value] : [])
                }
                className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2.5 py-1 text-slate-800 dark:text-slate-200 outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">All Companies ({companiesList.length})</option>
                {companiesList.map((comp) => (
                  <option key={comp} value={comp}>
                    {comp}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Party</span>
              <select
                value={localFilters.partyNames[0] || ''}
                onChange={(e) =>
                  handleFieldChange('partyNames', e.target.value ? [e.target.value] : [])
                }
                className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2.5 py-1 text-slate-800 dark:text-slate-200 outline-none focus:ring-1 focus:ring-blue-500 max-w-[160px]"
              >
                <option value="">All Parties ({partiesList.length})</option>
                {partiesList.map((party) => (
                  <option key={party} value={party}>
                    {party}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Controls Right */}
          <div className="flex items-center gap-2">
            {/* Filter Toggle Button */}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md border transition-all ${
                isExpanded || activeChipsCount > 0
                  ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Filter className="w-4 h-4" />
              <span>More Filters</span>
              {activeChipsCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {activeChipsCount}
                </span>
              )}
            </button>

            {/* Apply & Reset Buttons */}
            <button
              onClick={handleApplyClick}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md shadow-xs transition-colors"
            >
              Apply
            </button>
            <button
              onClick={onResetFilters}
              title="Reset all filters"
              className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-xs font-semibold rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Expanded Multi-Filter Section */}
        {isExpanded && (
          <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-in fade-in duration-200">
            {/* Date Range */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-600" /> Start Date
              </label>
              <input
                type="date"
                value={localFilters.startDate}
                onChange={(e) => handleFieldChange('startDate', e.target.value)}
                className="w-full px-2.5 py-1 text-xs rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-600" /> End Date
              </label>
              <input
                type="date"
                value={localFilters.endDate}
                onChange={(e) => handleFieldChange('endDate', e.target.value)}
                className="w-full px-2.5 py-1 text-xs rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Month Filter */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-blue-600" /> Month
              </label>
              <select
                value={localFilters.months[0] || ''}
                onChange={(e) =>
                  handleFieldChange('months', e.target.value ? [e.target.value] : [])
                }
                className="w-full px-2.5 py-1 text-xs rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500"
              >
                <option value="">All Months ({monthsList.length})</option>
                {monthsList.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Type Filter */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <FileCode className="w-3.5 h-3.5 text-blue-600" /> Sale Type
              </label>
              <select
                value={localFilters.types[0] || ''}
                onChange={(e) =>
                  handleFieldChange('types', e.target.value ? [e.target.value] : [])
                }
                className="w-full px-2.5 py-1 text-xs rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500"
              >
                <option value="">All Sale Types ({typesList.length})</option>
                {typesList.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {/* Bill No Filter */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
                Bill No#
              </label>
              <input
                type="text"
                placeholder="e.g. IV-2026-001"
                value={localFilters.billNo}
                onChange={(e) => handleFieldChange('billNo', e.target.value)}
                className="w-full px-2.5 py-1 text-xs rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Item Filter */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
                Item / Product
              </label>
              <select
                value={localFilters.itemNames[0] || ''}
                onChange={(e) =>
                  handleFieldChange('itemNames', e.target.value ? [e.target.value] : [])
                }
                className="w-full px-2.5 py-1 text-xs rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500"
              >
                <option value="">All Products ({itemsList.length})</option>
                {itemsList.map((it) => (
                  <option key={it} value={it}>
                    {it}
                  </option>
                ))}
              </select>
            </div>

            {/* Action Bar */}
            <div className="sm:col-span-2 lg:col-span-4 flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoApply}
                  onChange={(e) => setAutoApply(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                Auto-apply filters on change
              </label>

              <div className="flex items-center gap-2">
                <button
                  onClick={onResetFilters}
                  className="px-3 py-1 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  Clear All
                </button>
                <button
                  onClick={handleApplyClick}
                  className="px-4 py-1 text-xs font-semibold rounded-md bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Active Filter Chips Bar */}
        {activeChipsCount > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">
              Active:
            </span>

            {localFilters.startDate && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-medium">
                From: {localFilters.startDate}
                <X
                  className="w-3 h-3 cursor-pointer hover:text-blue-900"
                  onClick={() => handleFieldChange('startDate', '')}
                />
              </span>
            )}

            {localFilters.endDate && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-medium">
                To: {localFilters.endDate}
                <X
                  className="w-3 h-3 cursor-pointer hover:text-blue-900"
                  onClick={() => handleFieldChange('endDate', '')}
                />
              </span>
            )}

            {localFilters.companyNames.map((c) => (
              <span
                key={c}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-medium"
              >
                Company: {c}
                <X
                  className="w-3 h-3 cursor-pointer hover:text-blue-900"
                  onClick={() => handleFieldChange('companyNames', [])}
                />
              </span>
            ))}

            {localFilters.months.map((m) => (
              <span
                key={m}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-medium"
              >
                Month: {m}
                <X
                  className="w-3 h-3 cursor-pointer hover:text-blue-900"
                  onClick={() => handleFieldChange('months', [])}
                />
              </span>
            ))}

            {localFilters.partyNames.map((p) => (
              <span
                key={p}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-medium"
              >
                Party: {p}
                <X
                  className="w-3 h-3 cursor-pointer hover:text-blue-900"
                  onClick={() => handleFieldChange('partyNames', [])}
                />
              </span>
            ))}

            {localFilters.billNo && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-medium">
                Bill #: {localFilters.billNo}
                <X
                  className="w-3 h-3 cursor-pointer hover:text-blue-900"
                  onClick={() => handleFieldChange('billNo', '')}
                />
              </span>
            )}

            <button
              onClick={onResetFilters}
              className="text-[11px] font-bold text-blue-600 hover:underline ml-2"
            >
              Clear All
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
