import { useState } from 'react';
import { Plus, Trash2, Edit3, Check, X } from 'lucide-react';
import type { SavingsGoal } from '../types';
import { formatEUR, formatDate } from '../utils/dataHelpers';

interface Props {
  goals: SavingsGoal[];
  onAdd: (g: SavingsGoal) => void;
  onUpdate: (g: SavingsGoal) => void;
  onDelete: (id: string) => void;
}

const GOAL_COLORS = [
  '#6366f1', '#22c55e', '#f97316', '#ef4444', '#a855f7',
  '#3b82f6', '#eab308', '#14b8a6', '#ec4899', '#f59e0b',
];

const EMPTY: Omit<SavingsGoal, 'id'> = {
  name: '',
  targetAmount: 1000,
  currentAmount: 0,
  deadline: '',
  color: GOAL_COLORS[0],
};

function GoalCard({
  goal,
  onUpdate,
  onDelete,
}: {
  goal: SavingsGoal;
  onUpdate: (g: SavingsGoal) => void;
  onDelete: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(goal);

  const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
  const remaining = goal.targetAmount - goal.currentAmount;

  const inputCls = `w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600
    bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm
    focus:ring-2 focus:ring-brand-500 outline-none`;

  function save() {
    onUpdate({ ...draft });
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 space-y-3">
        <input
          type="text"
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          placeholder="Zielname"
          className={inputCls}
        />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Zielbetrag (€)</label>
            <input
              type="number"
              min="1"
              value={draft.targetAmount}
              onChange={(e) => setDraft({ ...draft, targetAmount: parseFloat(e.target.value) || 0 })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Gespart (€)</label>
            <input
              type="number"
              min="0"
              value={draft.currentAmount}
              onChange={(e) => setDraft({ ...draft, currentAmount: parseFloat(e.target.value) || 0 })}
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Deadline (optional)</label>
          <input
            type="date"
            value={draft.deadline ?? ''}
            onChange={(e) => setDraft({ ...draft, deadline: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className="text-xs text-slate-500 dark:text-slate-400 mb-2 block">Farbe</label>
          <div className="flex gap-2 flex-wrap">
            {GOAL_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setDraft({ ...draft, color: c })}
                className={`w-7 h-7 rounded-full transition-transform ${draft.color === c ? 'scale-125 ring-2 ring-offset-1 ring-slate-400' : 'hover:scale-110'}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={() => setEditing(false)} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"><X size={16} /></button>
          <button onClick={save} className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"><Check size={16} /></button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700 group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: goal.color }} />
          <h3 className="font-semibold text-slate-700 dark:text-slate-200 text-sm">{goal.name || 'Unbenanntes Ziel'}</h3>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => { setDraft(goal); setEditing(true); }} className="p-1.5 rounded-lg text-slate-400 hover:text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors">
            <Edit3 size={14} />
          </button>
          <button onClick={() => onDelete(goal.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
          <span>{formatEUR(goal.currentAmount)}</span>
          <span className="font-semibold" style={{ color: goal.color }}>{pct}%</span>
          <span>{formatEUR(goal.targetAmount)}</span>
        </div>
        <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${pct}%`, backgroundColor: goal.color }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
        <span>
          {pct >= 100
            ? '🎉 Ziel erreicht!'
            : `Noch ${formatEUR(remaining)} bis zum Ziel`}
        </span>
        {goal.deadline && (
          <span>bis {formatDate(goal.deadline)}</span>
        )}
      </div>

      {/* Quick-add buttons */}
      {pct < 100 && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
          {[10, 50, 100].map((n) => (
            <button
              key={n}
              onClick={() => onUpdate({ ...goal, currentAmount: Math.min(goal.targetAmount, goal.currentAmount + n) })}
              className="flex-1 py-1.5 text-xs rounded-lg font-medium transition-colors"
              style={{ backgroundColor: `${goal.color}22`, color: goal.color }}
            >
              +{n} €
            </button>
          ))}
          <button
            onClick={() => {
              const v = parseFloat(prompt('Betrag eingeben (€):') ?? '0');
              if (v > 0) onUpdate({ ...goal, currentAmount: Math.min(goal.targetAmount, goal.currentAmount + v) });
            }}
            className="flex-1 py-1.5 text-xs rounded-lg font-medium transition-colors bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
          >
            Eigener Betrag
          </button>
        </div>
      )}
    </div>
  );
}

export function SavingsGoals({ goals, onAdd, onUpdate, onDelete }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);

  const inputCls = `w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600
    bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm
    focus:ring-2 focus:ring-brand-500 outline-none`;

  function handleAdd() {
    if (!form.name) return;
    onAdd({ ...form, id: crypto.randomUUID() });
    setForm(EMPTY);
    setShowForm(false);
  }

  const totalSaved = goals.reduce((s, g) => s + g.currentAmount, 0);
  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      {goals.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 flex flex-wrap gap-6">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Gesamt gespart</p>
            <p className="text-xl font-bold text-slate-800 dark:text-slate-100">{formatEUR(totalSaved)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Gesamt Ziel</p>
            <p className="text-xl font-bold text-slate-800 dark:text-slate-100">{formatEUR(totalTarget)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Fortschritt</p>
            <p className="text-xl font-bold text-slate-800 dark:text-slate-100">
              {totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0}%
            </p>
          </div>
        </div>
      )}

      {/* Add button */}
      <button
        onClick={() => setShowForm((v) => !v)}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border-2 border-dashed
                   border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400
                   hover:border-brand-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors text-sm font-medium"
      >
        <Plus size={16} />
        Neues Sparziel erstellen
      </button>

      {/* Add form */}
      {showForm && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 space-y-3">
          <h3 className="font-semibold text-slate-700 dark:text-slate-200 text-sm">Neues Sparziel</h3>
          <input
            type="text"
            placeholder="Name (z.B. Urlaub, Laptop, Notgroschen)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputCls}
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Zielbetrag (€)</label>
              <input type="number" min="1" value={form.targetAmount} onChange={(e) => setForm({ ...form, targetAmount: parseFloat(e.target.value) || 0 })} className={inputCls} />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Bereits gespart (€)</label>
              <input type="number" min="0" value={form.currentAmount} onChange={(e) => setForm({ ...form, currentAmount: parseFloat(e.target.value) || 0 })} className={inputCls} />
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Deadline (optional)</label>
            <input type="date" value={form.deadline ?? ''} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="text-xs text-slate-500 dark:text-slate-400 mb-2 block">Farbe</label>
            <div className="flex gap-2 flex-wrap">
              {GOAL_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setForm({ ...form, color: c })}
                  className={`w-7 h-7 rounded-full transition-transform ${form.color === c ? 'scale-125 ring-2 ring-offset-1 ring-slate-400' : 'hover:scale-110'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700">Abbrechen</button>
            <button onClick={handleAdd} disabled={!form.name} className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-sm font-medium transition-colors">Erstellen</button>
          </div>
        </div>
      )}

      {/* Goal cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {goals.map((g) => (
          <GoalCard key={g.id} goal={g} onUpdate={onUpdate} onDelete={onDelete} />
        ))}
      </div>

      {goals.length === 0 && !showForm && (
        <div className="text-center py-12 text-slate-400 dark:text-slate-500 text-sm">
          Noch keine Sparziele. Erstelle dein erstes Ziel!
        </div>
      )}
    </div>
  );
}
