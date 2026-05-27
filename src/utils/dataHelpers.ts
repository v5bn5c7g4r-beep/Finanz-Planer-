import type { Transaction, MonthlyData } from '../types';

const MONTH_LABELS = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun',
                      'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

export function buildMonthlyData(transactions: Transaction[], startingBalance = 0): MonthlyData[] {
  if (!transactions.length) return [];

  const map = new Map<string, { income: number; expenses: number }>();
  for (const tx of transactions) {
    const month = tx.date.substring(0, 7); // YYYY-MM
    if (!map.has(month)) map.set(month, { income: 0, expenses: 0 });
    const entry = map.get(month)!;
    if (tx.amount >= 0) entry.income += tx.amount;
    else entry.expenses += Math.abs(tx.amount);
  }

  const sorted = [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  let cumBalance = startingBalance;

  return sorted.map(([month, { income, expenses }]) => {
    const net = income - expenses;
    cumBalance += net;
    const [year, monthNum] = month.split('-');
    const label = `${MONTH_LABELS[parseInt(monthNum) - 1]} ${year.slice(2)}`;
    return { month, label, income, expenses, net, balance: Math.round(cumBalance * 100) / 100 };
  });
}

export function formatEUR(amount: number): string {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(amount);
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

export function groupByCategory(transactions: Transaction[]): Record<string, number> {
  const result: Record<string, number> = {};
  for (const tx of transactions) {
    if (tx.amount < 0) {
      result[tx.category] = (result[tx.category] ?? 0) + Math.abs(tx.amount);
    }
  }
  return result;
}
