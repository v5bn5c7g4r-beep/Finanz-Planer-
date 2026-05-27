import { LayoutDashboard, ListOrdered, Target, Moon, Sun } from 'lucide-react';
import type { TabId } from '../types';

interface Props {
  active: TabId;
  onNavigate: (tab: TabId) => void;
  dark: boolean;
  onToggleDark: () => void;
  transactionCount: number;
}

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard',     label: 'Dashboard',      icon: <LayoutDashboard size={20} /> },
  { id: 'transactions',  label: 'Transaktionen',  icon: <ListOrdered size={20} /> },
  { id: 'goals',         label: 'Sparziele',      icon: <Target size={20} /> },
];

export function Navigation({ active, onNavigate, dark, onToggleDark, transactionCount }: Props) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 shrink-0 h-screen sticky top-0 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-4 gap-1">
        <div className="px-2 py-4 mb-2">
          <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100 tracking-tight">
            💰 Finanz-Planer
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{transactionCount} Transaktionen</p>
        </div>
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => onNavigate(t.id)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors w-full text-left
              ${active === t.id
                ? 'bg-brand-100 dark:bg-brand-700/30 text-brand-700 dark:text-brand-300'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
        <div className="mt-auto">
          <button
            onClick={onToggleDark}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors w-full"
          >
            {dark ? <Sun size={20} /> : <Moon size={20} />}
            {dark ? 'Hell' : 'Dunkel'}
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-100 dark:border-slate-800 px-4 py-3 flex items-center justify-between">
        <h1 className="text-base font-bold text-slate-800 dark:text-slate-100">💰 Finanz-Planer</h1>
        <button
          onClick={onToggleDark}
          className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-100 dark:border-slate-800 flex">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => onNavigate(t.id)}
            className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium transition-colors
              ${active === t.id
                ? 'text-brand-600 dark:text-brand-400'
                : 'text-slate-500 dark:text-slate-500'
              }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </nav>
    </>
  );
}
