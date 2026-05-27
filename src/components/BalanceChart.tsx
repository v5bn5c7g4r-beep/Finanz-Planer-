import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceDot, ResponsiveContainer, Legend,
} from 'recharts';
import type { MonthlyData } from '../types';
import { formatEUR } from '../utils/dataHelpers';

interface Props { data: MonthlyData[] }

interface TooltipPayload {
  payload?: MonthlyData;
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) {
  if (!active || !payload?.length || !payload[0].payload) return null;
  const d = payload[0].payload as MonthlyData;
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg p-4 text-sm min-w-[190px]">
      <p className="font-semibold text-slate-700 dark:text-slate-200 mb-2">{d.label}</p>
      <div className="space-y-1">
        <div className="flex justify-between gap-4">
          <span className="text-slate-500 dark:text-slate-400">Kontostand</span>
          <span className={`font-bold ${d.balance >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {formatEUR(d.balance)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-slate-500 dark:text-slate-400">Einnahmen</span>
          <span className="text-emerald-500 font-medium">+{formatEUR(d.income)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-slate-500 dark:text-slate-400">Ausgaben</span>
          <span className="text-red-500 font-medium">-{formatEUR(d.expenses)}</span>
        </div>
      </div>
    </div>
  );
}

export function BalanceChart({ data }: Props) {
  if (!data.length) return null;

  const maxEntry = data.reduce((a, b) => (a.balance > b.balance ? a : b));
  const minEntry = data.reduce((a, b) => (a.balance < b.balance ? a : b));
  const showDots = data.length > 1 && maxEntry.month !== minEntry.month;

  const minVal = Math.min(...data.map((d) => d.balance));
  const maxVal = Math.max(...data.map((d) => d.balance));
  const padding = (maxVal - minVal) * 0.15 || 100;

  return (
    <div className="w-full h-72 sm:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 16, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.15)" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[minVal - padding, maxVal + padding]}
            tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`}
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            width={52}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => (
              <span className="text-xs text-slate-500 dark:text-slate-400">{value}</span>
            )}
          />
          <Area
            type="monotone"
            dataKey="balance"
            name="Kontostand"
            stroke="#6366f1"
            strokeWidth={2.5}
            fill="url(#balanceGrad)"
            dot={false}
            activeDot={{ r: 5, fill: '#6366f1', strokeWidth: 0 }}
          />
          {showDots && (
            <>
              <ReferenceDot
                x={maxEntry.label}
                y={maxEntry.balance}
                r={6}
                fill="#22c55e"
                stroke="#fff"
                strokeWidth={2}
                label={{ value: 'Max', position: 'top', fontSize: 11, fill: '#22c55e' }}
              />
              <ReferenceDot
                x={minEntry.label}
                y={minEntry.balance}
                r={6}
                fill="#ef4444"
                stroke="#fff"
                strokeWidth={2}
                label={{ value: 'Min', position: 'bottom', fontSize: 11, fill: '#ef4444' }}
              />
            </>
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
