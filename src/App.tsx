import { useMemo } from 'react';
import type { TabId, Transaction, SavingsGoal } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useDarkMode } from './hooks/useDarkMode';
import { buildMonthlyData } from './utils/dataHelpers';
import { Navigation } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { TransactionList } from './components/TransactionList';
import { PdfUpload } from './components/PdfUpload';
import { SavingsGoals } from './components/SavingsGoals';

export default function App() {
  const [dark, toggleDark] = useDarkMode();
  const [tab, setTab] = useLocalStorage<TabId>('activeTab', 'dashboard');
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', []);
  const [goals, setGoals] = useLocalStorage<SavingsGoal[]>('savingsGoals', []);
  const [startingBalance, setStartingBalance] = useLocalStorage<number>('startingBalance', 0);

  const monthlyData = useMemo(
    () => buildMonthlyData(transactions, startingBalance),
    [transactions, startingBalance],
  );

  function addTransactions(incoming: Transaction[]) {
    setTransactions((prev) => {
      // Deduplicate by date + amount + merchant
      const keys = new Set(prev.map((t) => `${t.date}|${t.amount}|${t.merchant}`));
      const fresh = incoming.filter((t) => !keys.has(`${t.date}|${t.amount}|${t.merchant}`));
      return [...prev, ...fresh];
    });
  }

  function deleteTransaction(id: string) {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }

  function addGoal(g: SavingsGoal) {
    setGoals((prev) => [...prev, g]);
  }

  function updateGoal(updated: SavingsGoal) {
    setGoals((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
  }

  function deleteGoal(id: string) {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <div className="flex flex-col md:flex-row min-h-screen">
        <Navigation
          active={tab}
          onNavigate={setTab}
          dark={dark}
          onToggleDark={toggleDark}
          transactionCount={transactions.length}
        />

        {/* Main content */}
        <main className="flex-1 pb-24 md:pb-8 px-4 sm:px-6 md:px-8 pt-4 md:pt-8 max-w-5xl mx-auto w-full">
          {tab === 'dashboard' && (
            <section>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6 hidden md:block">
                Übersicht
              </h2>
              <Dashboard
                transactions={transactions}
                monthlyData={monthlyData}
                startingBalance={startingBalance}
                onUpdateBalance={setStartingBalance}
              />
            </section>
          )}

          {tab === 'transactions' && (
            <section className="space-y-6">
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 hidden md:block">
                Transaktionen
              </h2>
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">
                  PDF-Kontoauszug importieren
                </h3>
                <PdfUpload onTransactions={addTransactions} />
              </div>
              <TransactionList
                transactions={transactions}
                onDelete={deleteTransaction}
                onAdd={(tx) => addTransactions([tx])}
              />
            </section>
          )}

          {tab === 'goals' && (
            <section>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6 hidden md:block">
                Sparziele
              </h2>
              <SavingsGoals
                goals={goals}
                onAdd={addGoal}
                onUpdate={updateGoal}
                onDelete={deleteGoal}
              />
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
