import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import type { Transaction, MonthlyData } from '../types';
import { BalanceChart } from './BalanceChart';
import { CategoryPieChart } from './CategoryPieChart';
import { formatEUR, groupByCategory } from '../utils/dataHelpers';

interface Props {
  transactions: Transaction[];
  monthlyData: MonthlyData[];
  startingBalance: number;
  onUpdateBalance: (b: number) => void;
}

function StatCard({
  label, value, icon, color, sub,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  sub?: string;
}) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">{label}</span>
        <span className={`p-2 rounded-xl ${color}`}>{icon}</span>
      </div>
      <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">{value}</p>
      {sub && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{sub}</p>}
    </div>
  );
}

export function Dashboard({ transactions, monthlyData, startingBalance, onUpdateBalance }: Props) {
  const currentMonth = new Date().toISOString().substring(0, 7);
  const thisMonth = monthlyData.find((m) => m.month === currentMonth);
  const latest = monthlyData[monthlyData.length - 1];
  const currentBalance = latest?.balance ?? startingBalance;
  const categoryData = groupByCategory(transactions);

  const totalIncome = transactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalExpenses = transactions.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Aktueller Kontostand"
          value={formatEUR(currentBalance)}
          color="bg-brand-100 dark:bg-brand-700/30 text-brand-600 dark:text-brand-400"
          icon={<Wallet size={18} />}
          sub={`Startkapital: ${formatEUR(startingBalance)}`}
        />
        <StatCard
          label="Gesamte Einnahmen"
          value={formatEUR(totalIncome)}
          color="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600"
          icon={<TrendingUp size={18} />}
        />
        <StatCard
          label="Gesamte Ausgaben"
          value={formatEUR(totalExpenses)}
          color="bg-red-100 dark:bg-red-900/30 text-red-500"
          icon={<TrendingDown size={18} />}
        />
        <StatCard
          label={thisMonth ? `Diesen Monat (${thisMonth.label})` : 'Letzter Monat'}
          value={formatEUR(thisMonth?.net ?? latest?.net ?? 0)}
          color={
            (thisMonth?.net ?? latest?.net ?? 0) >= 0
              ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600'
              : 'bg-red-100 dark:bg-red-900/30 text-red-500'
          }
          icon={(thisMonth?.net ?? latest?.net ?? 0) >= 0
            ? <ArrowUpRight size={18} />
            : <ArrowDownRight size={18} />
          }
          sub="Einnahmen − Ausgaben"
        />
      </div>

      {/* Starting balance input */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <label className="text-sm font-medium text-slate-600 dark:text-slate-300 shrink-0">
          Startkapital (vor erstem Auszug):
        </label>
        <input
          type="number"
          step="0.01"
          value={startingBalance}
          onChange={(e) => onUpdateBalance(parseFloat(e.target.value) || 0)}
          className="w-full sm:w-48 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600
                     bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-slate-100
                     text-sm focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
        />
      </div>

      {/* Balance chart */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
        <h2 className="text-base font-semibold text-slate-700 dark:text-slate-200 mb-4">
          Kontostandsverlauf
        </h2>
        {monthlyData.length > 0 ? (
          <BalanceChart data={monthlyData} />
        ) : (
          <div className="h-64 flex items-center justify-center text-slate-400 dark:text-slate-500 text-sm">
            Noch keine Daten — lade einen Kontoauszug hoch.
          </div>
        )}
      </div>

      {/* Category pie */}
      {Object.keys(categoryData).length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
          <h2 className="text-base font-semibold text-slate-700 dark:text-slate-200 mb-1">
            Ausgaben nach Kategorie
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">
            Alle Zeiträume zusammen
          </p>
          <CategoryPieChart data={categoryData} />
        </div>
      )}
    </div>
  );
}
