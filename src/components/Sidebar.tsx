import React from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  Users,
  Package,
  Building2,
  FileText,
  ShieldAlert,
  Settings as SettingsIcon,
  ChevronRight,
} from 'lucide-react';
import { ActiveTab, ParsedDataset } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  dataset: ParsedDataset;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  dataset,
  isOpenMobile,
  onCloseMobile,
}) => {
  const navItems: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'sales', label: 'Sales Analysis', icon: TrendingUp },
    { id: 'customer', label: 'Customers', icon: Users },
    { id: 'product', label: 'Products', icon: Package },
    { id: 'company', label: 'Companies', icon: Building2 },
    { id: 'invoices', label: 'Invoices', icon: FileText, badge: dataset.records.length },
    {
      id: 'quality',
      label: 'Data Quality',
      icon: ShieldAlert,
      badge: dataset?.dataQuality?.warnings?.length ? dataset.dataQuality.warnings.length : undefined,
    },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between py-4">
      <div className="space-y-1 px-3">
        <div className="px-3 py-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
          Menu Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <span>{item.label}</span>
              </div>
              <div className="flex items-center gap-1.5">
                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                      isActive
                        ? 'bg-blue-200/80 dark:bg-blue-900/80 text-blue-800 dark:text-blue-200'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {item.badge.toLocaleString('en-IN')}
                  </span>
                )}
                <ChevronRight
                  className={`w-3.5 h-3.5 transition-opacity ${
                    isActive ? 'opacity-100 text-blue-600 dark:text-blue-400' : 'opacity-0 group-hover:opacity-100 text-slate-400'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Dataset Summary Footer */}
      <div className="px-4 py-3 mx-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
        <div className="text-[10px] font-bold tracking-wider uppercase text-slate-400">
          Database Status
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">
            Total Records
          </span>
          <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
            {dataset.records.length.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="mt-1 flex items-baseline justify-between">
          <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">
            Health Check
          </span>
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
              (dataset?.dataQuality?.invalidRows ?? 0) === 0
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400'
            }`}
          >
            {(dataset?.dataQuality?.invalidRows ?? 0) === 0 ? '100% Pass' : 'Warnings'}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-colors">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        >
          <div
            className="fixed inset-y-0 left-0 w-72 bg-white dark:bg-slate-900 shadow-xl z-50 border-r border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
