export interface Transaction {
  id: string;
  date: string;        // YYYY-MM-DD
  description: string;
  amount: number;      // positive = Einnahme, negative = Ausgabe
  category: string;
  merchant: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;   // YYYY-MM-DD
  color: string;
}

export interface MonthlyData {
  month: string;       // YYYY-MM
  label: string;       // e.g. "Jan 24"
  income: number;
  expenses: number;
  net: number;
  balance: number;     // kumulativ
}

export type TabId = 'dashboard' | 'transactions' | 'goals';
