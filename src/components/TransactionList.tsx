import { useState } from 'react';
import { Trash2, Plus, ChevronDown } from 'lucide-react';
import type { Transaction } from '../types';
import { CATEGORY_COLORS, ALL_CATEGORIES, detectCategory } from '../utils/categoryDetector';
import { formatEUR, formatDate } from '../utils/dataHelpers';

interface Props {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onAdd: (tx: Transaction) => void;
}

const EMPTY_FORM = {
  date: new Date().toISOString().split('T')[0],
  description: '',
  merchant: '',
  amount: '',
  category: 'Sonstiges',
  type: 'expense' as 'income' | 'expense',
};

export function TransactionList({ transactions, onDelete, onAdd }: Props) {
  const [filter, setFilter] = useState('');
  const [catFilter, setCatFilter] = useState('Alle');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));
  const filtered = sorted.filter((t) => {
    const matchText = !filter ||
      t.description.toLowerCase().includes(filter.toLowerCase()) ||
      t.merchant.toLowerCase().includes(filter.toLowerCase());
    const matchCat = catFilter === 'Alle' || t.category === catFilter;
    return matchText && matchCat;
  });

  function handleAdd() {
    const rawAmount = parseFloat(form.amount);
    if (!rawAmount || !form.date) return;
    const amount = form.type === 'expense' ? -Math.abs(rawAmount) : Math.abs(rawAmount);
    const merchant = form.merchant || form.description;
    const category = form.category !== 'Sonstiges'
      ? form.category
      : detectCategory(form.description, merchant);

    onAdd({
      id: crypto.randomUUID(),
      date: form.date,
      description: form.description,
      amount,
      category,
      merchant,
    });
    setForm(EMPTY_FORM);
    setShowForm(false);
  }

  const inputCls = `w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600
    bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-slate-100
    text-sm focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none`;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Suchen…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className={`${inputCls} flex-1`}
        />
        <div className="relative">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className={`${inputCls} pr-8 appearance-none`}
          >
            <option value="Alle">Alle Kategorien</option>
            {ALL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Hinzufügen
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-5 space-y-3">
          <h3 className="font-semibold text-slate-700 dark:text-slate-200 text-sm">Neue Transaktion</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Datum</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Art</label>
              <div className="relative">
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as 'income' | 'expense' })} className={`${inputCls} pr-8 appearance-none`}>
                  <option value="expense">Ausgabe</option>
                  <option value="income">Einnahme</option>
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Betrag (€)</label>
              <input type="number" step="0.01" min="0" placeholder="0.00" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Händler / Name</label>
              <input type="text" placeholder="z.B. EDEKA" value={form.merchant} onChange={(e) => setForm({ ...form, merchant: e.target.value })} className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Beschreibung</label>
              <input type="text" placeholder="z.B. Wocheneinkauf" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Kategorie</label>
              <div className="relative">
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={`${inputCls} pr-8 appearance-none`}>
                  {ALL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
              Abbrechen
            </button>
            <button onClick={handleAdd} className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium transition-colors">
              Speichern
            </button>
          </div>
        </div>
      )}

      {/* Summary */}
      <p className="text-xs text-slate-400 dark:text-slate-500">
        {filtered.length} Transaktion{filtered.length !== 1 ? 'en' : ''} angezeigt
      </p>

      {/* List */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400 dark:text-slate-500 text-sm">
            Keine Transaktionen gefunden.
          </div>
        )}
        {filtered.map((tx) => (
          <div
            key={tx.id}
            className="bg-white dark:bg-slate-800 rounded-2xl px-4 py-3 shadow-sm border border-slate-100 dark:border-slate-700
                       flex items-center gap-3 group"
          >
            {/* Category dot */}
            <span
              className="w-3 h-3 rounded-full shrink-0 mt-0.5"
              style={{ backgroundColor: CATEGORY_COLORS[tx.category] ?? '#9ca3af' }}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium text-sm text-slate-700 dark:text-slate-200 truncate">
                  {tx.merchant || tx.description}
                </p>
                <span className={`font-bold text-sm shrink-0 ${tx.amount >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                  {tx.amount >= 0 ? '+' : ''}{formatEUR(tx.amount)}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-slate-400 dark:text-slate-500">{formatDate(tx.date)}</span>
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-medium"
                  style={{
                    backgroundColor: `${CATEGORY_COLORS[tx.category] ?? '#9ca3af'}22`,
                    color: CATEGORY_COLORS[tx.category] ?? '#9ca3af',
                  }}
                >
                  {tx.category}
                </span>
                {tx.description && tx.description !== tx.merchant && (
                  <span className="text-xs text-slate-400 dark:text-slate-500 truncate hidden sm:block">
                    {tx.description}
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={() => onDelete(tx.id)}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg
                         text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
