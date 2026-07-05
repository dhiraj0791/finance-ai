import { useState, useEffect, useMemo } from 'react';
import { FileBarChart, Download, Calendar } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { api } from '../api';
import type { Expense } from '../types';

const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const PIE_COLORS = ['#10B981', '#6366f1', '#f59e0b', '#ef4444', '#0ea5e9', '#8b5cf6', '#ec4899', '#1E3A8A'];

const MONTHLY_DATA = [
  { name: 'Jan', income: 75000, expense: 42000 }, { name: 'Feb', income: 78000, expense: 45000 },
  { name: 'Mar', income: 72000, expense: 38000 }, { name: 'Apr', income: 80000, expense: 52000 },
  { name: 'May', income: 85000, expense: 48000 }, { name: 'Jun', income: 82000, expense: 44000 },
];
const WEEKLY_DATA = [
  { name: 'Mon', expense: 1800 }, { name: 'Tue', expense: 2200 }, { name: 'Wed', expense: 1500 },
  { name: 'Thu', expense: 2800 }, { name: 'Fri', expense: 3200 }, { name: 'Sat', expense: 4100 }, { name: 'Sun', expense: 1200 },
];
const YEARLY_DATA = [
  { name: '2020', expense: 480000 }, { name: '2021', expense: 550000 },
  { name: '2022', expense: 600000 }, { name: '2023', expense: 580000 },
  { name: '2024', expense: 620000 }, { name: '2025', expense: 640000 },
];

type Period = 'daily' | 'weekly' | 'monthly' | 'annual';

export function Reports() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [period, setPeriod] = useState<Period>('monthly');

  useEffect(() => { api.getExpenses().then(setExpenses).catch(() => {}); }, []);

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach(e => { map[e.category] = (map[e.category] || 0) + e.amount; });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [expenses]);

  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);

  const handleExport = (type: string) => {
    if (type === 'csv') {
      const csv = 'Description,Amount,Category,Date\n' + expenses.map(e => `${e.description},${e.amount},${e.category},${e.date}`).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'report.csv'; a.click();
    } else {
      alert(`${type.toUpperCase()} export — coming soon!`);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FileBarChart size={16} className="text-blue-500" />
            <span className="text-xs font-black text-blue-500 uppercase tracking-widest">Analytics</span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Financial Reports</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Comprehensive charts and exportable data.</p>
        </div>
        <div className="flex gap-2">
          {['CSV', 'Excel', 'PDF'].map(t => (
            <button key={t} onClick={() => handleExport(t.toLowerCase())}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
              <Download size={13} /> {t}
            </button>
          ))}
        </div>
      </div>

      {/* Period Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl w-fit">
        {(['daily', 'weekly', 'monthly', 'annual'] as const).map(p => (
          <button key={p} onClick={() => setPeriod(p)}
            className={`px-4 py-2 rounded-lg text-xs font-bold capitalize transition-all ${
              period === p ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}>
            {p}
          </button>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-6 card-hover">
          <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Income vs Expenses</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={MONTHLY_DATA} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-800" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000)}k`} />
              <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: '12px' }} />
              <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="income" fill="#10B981" radius={[6, 6, 0, 0]} name="Income" />
              <Bar dataKey="expense" fill="#ef4444" radius={[6, 6, 0, 0]} name="Expense" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Line Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-6 card-hover">
          <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Spending Trend</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={period === 'weekly' ? WEEKLY_DATA : period === 'annual' ? YEARLY_DATA : MONTHLY_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-800" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000)}k`} />
              <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: '12px' }} />
              <Line type="monotone" dataKey="expense" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-6 card-hover">
          <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Category Distribution</h3>
          {categoryData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value" strokeWidth={0}>
                    {categoryData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-2 mt-2">
                {categoryData.map((c, i) => (
                  <div key={c.name} className="flex items-center gap-1.5 text-xs">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-gray-600 dark:text-gray-400 font-medium">{c.name}: {fmt(c.value)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-60 flex items-center justify-center text-sm text-gray-400">No data available</div>
          )}
        </div>

        {/* Summary Stats */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-6 card-hover">
          <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Report Summary</h3>
          <div className="space-y-4">
            {[
              { label: 'Total Transactions', value: expenses.length.toString(), color: '#6366f1' },
              { label: 'Total Spent', value: fmt(totalSpent), color: '#ef4444' },
              { label: 'Average per Transaction', value: fmt(expenses.length > 0 ? Math.round(totalSpent / expenses.length) : 0), color: '#f59e0b' },
              { label: 'Highest Expense', value: fmt(expenses.length > 0 ? Math.max(...expenses.map(e => e.amount)) : 0), color: '#1E3A8A' },
              { label: 'Categories Used', value: new Set(expenses.map(e => e.category)).size.toString(), color: '#10B981' },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-slate-800/60">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-8 rounded-full" style={{ background: s.color }} />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{s.label}</span>
                </div>
                <span className="text-sm font-black text-gray-900 dark:text-white">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
