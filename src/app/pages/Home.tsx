import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router';
import {
  Wallet, TrendingUp, TrendingDown, PiggyBank, Activity,
  ArrowUpRight, ArrowDownRight, Search, Filter, ChevronLeft, ChevronRight,
  Plus, Sparkles, Calendar, Quote
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { api } from '../api';
import type { Expense, CategoryBudget } from '../types';
import { ChatWidget } from '../components/ChatWidget';

const QUOTES = [
  "A budget is telling your money where to go.",
  "Don't save what's left after spending — spend what's left after saving.",
  "Financial freedom is a mental, emotional and educational process.",
  "The secret to wealth is simple: spend less than you earn.",
];

const CATEGORY_COLORS: Record<string, string> = {
  Food: '#10B981', Transport: '#6366f1', Shopping: '#f59e0b', Bills: '#ef4444',
  Healthcare: '#14b8a6', Education: '#8b5cf6', Entertainment: '#ec4899',
  Investments: '#1E3A8A', Groceries: '#10B981', Rent: '#0ea5e9',
  'Loan EMI': '#f97316', 'Electricity Bill': '#eab308', Others: '#64748b',
};

const PIE_COLORS = ['#10B981', '#6366f1', '#f59e0b', '#ef4444', '#14b8a6', '#8b5cf6', '#ec4899', '#1E3A8A', '#0ea5e9'];

const DEFAULT_BUDGETS: CategoryBudget[] = [
  { category: 'Shopping', limit: 10000, remainingBudget: 10000 },
  { category: 'Groceries', limit: 8000, remainingBudget: 8000 },
  { category: 'Loan EMI', limit: 25000, remainingBudget: 25000 },
  { category: 'Rent', limit: 15000, remainingBudget: 15000 },
  { category: 'Entertainment', limit: 5000, remainingBudget: 5000 },
  { category: 'Food', limit: 6000, remainingBudget: 6000 },
  { category: 'Transport', limit: 4000, remainingBudget: 4000 },
  { category: 'Bills', limit: 5000, remainingBudget: 5000 },
  { category: 'Healthcare', limit: 3000, remainingBudget: 3000 },
];

const WEEKLY_DATA = [
  { name: 'Mon', income: 3200, expense: 1800 }, { name: 'Tue', income: 2800, expense: 2200 },
  { name: 'Wed', income: 3500, expense: 1500 }, { name: 'Thu', income: 4200, expense: 2800 },
  { name: 'Fri', income: 3800, expense: 3200 }, { name: 'Sat', income: 5000, expense: 4100 },
  { name: 'Sun', income: 2100, expense: 1200 },
];
const MONTHLY_DATA = [
  { name: 'Jan', income: 75000, expense: 42000 }, { name: 'Feb', income: 78000, expense: 45000 },
  { name: 'Mar', income: 72000, expense: 38000 }, { name: 'Apr', income: 80000, expense: 52000 },
  { name: 'May', income: 85000, expense: 48000 }, { name: 'Jun', income: 82000, expense: 44000 },
];
const YEARLY_DATA = [
  { name: '2020', income: 720000, expense: 480000 }, { name: '2021', income: 840000, expense: 550000 },
  { name: '2022', income: 920000, expense: 600000 }, { name: '2023', income: 980000, expense: 580000 },
  { name: '2024', income: 1050000, expense: 620000 }, { name: '2025', income: 1100000, expense: 640000 },
];

const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function Home() {
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<CategoryBudget[]>(DEFAULT_BUDGETS);
  const [chartPeriod, setChartPeriod] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');
  const [txSearch, setTxSearch] = useState('');
  const [txPage, setTxPage] = useState(0);

  const user = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } })();
  const income = user.monthlyIncome || 85000;

  useEffect(() => {
    (async () => {
      try {
        const [e, b] = await Promise.all([api.getExpenses(), api.getBudgets()]);
        setExpenses(e); if (b.length) setBudgets(b);
      } catch {}
    })();
  }, []);

  const totalSpent = useMemo(() => expenses.reduce((s, e) => s + e.amount, 0), [expenses]);
  const savings = income - totalSpent;
  const savingsRate = income > 0 ? Math.round((savings / income) * 100) : 0;
  const healthScore = Math.min(100, Math.max(0, Math.round(savingsRate * 1.5 + 30)));
  const healthLabel = healthScore >= 80 ? 'Excellent' : healthScore >= 60 ? 'Good' : healthScore >= 40 ? 'Average' : 'Poor';
  const healthColor = healthScore >= 80 ? '#10B981' : healthScore >= 60 ? '#3b82f6' : healthScore >= 40 ? '#f59e0b' : '#ef4444';

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach(e => { map[e.category] = (map[e.category] || 0) + e.amount; });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [expenses]);

  const chartData = chartPeriod === 'weekly' ? WEEKLY_DATA : chartPeriod === 'yearly' ? YEARLY_DATA : MONTHLY_DATA;

  const filteredTx = useMemo(() =>
    expenses.filter(e => e.description.toLowerCase().includes(txSearch.toLowerCase()) || e.category.toLowerCase().includes(txSearch.toLowerCase())),
    [expenses, txSearch]
  );
  const txPerPage = 5;
  const txPages = Math.ceil(filteredTx.length / txPerPage);
  const paginatedTx = filteredTx.slice(txPage * txPerPage, (txPage + 1) * txPerPage);

  const quote = QUOTES[new Date().getDate() % QUOTES.length];
  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good Morning' : now.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="animate-fade-up">
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">
            {greeting}, <span style={{ color: '#1E3A8A' }}>{(user.name || 'User').split(' ')[0]}</span> 👋
          </h1>
          <div className="flex items-center gap-4 mt-1.5">
            <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
              <Calendar size={13} />{now.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ChatWidget />
          <button onClick={() => navigate('/quick-add')}
            className="animate-fade-up delay-100 flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-white text-sm shadow-lg transition-all hover:scale-[1.03] active:scale-[0.97]"
            style={{ background: 'linear-gradient(135deg, #1E3A8A, #4f46e5)', boxShadow: '0 8px 24px rgba(30,58,138,0.3)' }}>
            <Plus size={16} /> Add Expense
          </button>
        </div>
      </div>

      {/* Motivational Quote */}
      <div className="animate-fade-up delay-100 flex items-center gap-3 px-5 py-3 rounded-xl border border-indigo-100 dark:border-indigo-500/20"
        style={{ background: 'linear-gradient(135deg, #EEF2FF, #F5F3FF)', ...(document.documentElement.classList.contains('dark') ? { background: 'rgba(99,102,241,0.08)' } : {}) }}>
        <Quote size={16} style={{ color: '#6366f1' }} />
        <p className="text-sm italic text-gray-600 dark:text-gray-400 font-medium">"{quote}"</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 animate-fade-up delay-200">
        {[
          { label: 'Total Balance', value: fmt(income - totalSpent + 124580), icon: Wallet, color: '#1E3A8A', bg: '#1E3A8A15', change: '+8.2%', up: true },
          { label: 'Monthly Income', value: fmt(income), icon: TrendingUp, color: '#10B981', bg: '#10B98115', change: '+5.1%', up: true },
          { label: 'Monthly Expenses', value: fmt(totalSpent), icon: TrendingDown, color: '#ef4444', bg: '#ef444415', change: totalSpent > 0 ? '-3.4%' : '0%', up: false },
          { label: 'Monthly Savings', value: fmt(Math.max(0, savings)), icon: PiggyBank, color: '#6366f1', bg: '#6366f115', change: `${savingsRate}%`, up: savings > 0 },
          { label: 'Net Cash Flow', value: fmt(savings), icon: Activity, color: '#0ea5e9', bg: '#0ea5e915', change: savings >= 0 ? 'Positive' : 'Negative', up: savings >= 0 },
        ].map((card, i) => (
          <div key={card.label}
            className="card-hover bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-4 sm:p-5"
            style={{ animationDelay: `${i * 80}ms` }}>
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: card.bg }}>
                <card.icon size={18} style={{ color: card.color }} />
              </div>
              <div className="flex items-center gap-0.5 text-xs font-bold" style={{ color: card.up ? '#10B981' : '#ef4444' }}>
                {card.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{card.change}
              </div>
            </div>
            <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">{card.label}</p>
            <p className="text-lg sm:text-xl font-black text-gray-900 dark:text-white">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Middle Row: Health Score + Pie Chart + Spending Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Health Score */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-6 flex flex-col items-center justify-center card-hover animate-fade-up delay-300">
          <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Financial Health</h3>
          <div className="relative w-36 h-36 mb-4">
            <svg viewBox="0 0 120 120" className="w-full h-full circle-progress">
              <circle cx="60" cy="60" r="50" fill="none" stroke="#f1f5f9" className="dark:stroke-slate-800" strokeWidth="10" />
              <circle cx="60" cy="60" r="50" fill="none" stroke={healthColor} strokeWidth="10"
                strokeLinecap="round" strokeDasharray={`${(healthScore / 100) * 314} 314`}
                style={{ transition: 'stroke-dasharray 1s ease' }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ transform: 'rotate(90deg)' }}>
              <span className="text-3xl font-black text-gray-900 dark:text-white" style={{ transform: 'rotate(-90deg)' }}>{healthScore}</span>
            </div>
          </div>
          <span className="text-sm font-bold px-3 py-1 rounded-lg" style={{ color: healthColor, background: `${healthColor}15` }}>{healthLabel}</span>
          <p className="text-xs text-gray-400 mt-2">Savings rate: {savingsRate}%</p>
        </div>

        {/* Category Pie */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-6 card-hover animate-fade-up delay-300">
          <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Expense Breakdown</h3>
          {categoryData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value" strokeWidth={0}>
                    {categoryData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-2 mt-3">
                {categoryData.slice(0, 6).map((c, i) => (
                  <div key={c.name} className="flex items-center gap-1.5 text-xs">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-gray-600 dark:text-gray-400 font-medium">{c.name}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400 text-sm">
              <Sparkles size={24} className="mb-2 opacity-40" />No expenses yet
            </div>
          )}
        </div>

        {/* Spending Analytics */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-6 card-hover animate-fade-up delay-300">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Analytics</h3>
            <div className="flex gap-1 p-0.5 rounded-lg bg-gray-100 dark:bg-slate-800">
              {(['weekly', 'monthly', 'yearly'] as const).map(p => (
                <button key={p} onClick={() => setChartPeriod(p)}
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-all uppercase ${
                    chartPeriod === p ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500'
                  }`}>
                  {p}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="gIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-800" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: '12px' }} />
              <Area type="monotone" dataKey="income" stroke="#10B981" strokeWidth={2} fill="url(#gIncome)" />
              <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} fill="url(#gExpense)" />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex items-center justify-center gap-6 mt-3">
            <div className="flex items-center gap-1.5 text-xs"><span className="w-3 h-1 rounded-full bg-emerald-500" />Income</div>
            <div className="flex items-center gap-1.5 text-xs"><span className="w-3 h-1 rounded-full bg-red-500" />Expenses</div>
          </div>
        </div>
      </div>


      {/* Recent Transactions */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-6 card-hover animate-fade-up delay-500">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Recent Transactions</h3>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-48">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" placeholder="Search..." value={txSearch} onChange={e => { setTxSearch(e.target.value); setTxPage(0); }}
                className="w-full pl-8 pr-3 py-2 text-xs rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-blue-500/30" />
            </div>
            <button className="p-2 rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
              <Filter size={14} />
            </button>
          </div>
        </div>

        {paginatedTx.length > 0 ? (
          <>
            <div className="space-y-2">
              {paginatedTx.map(tx => (
                <div key={tx.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-slate-800/60 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black text-white"
                      style={{ background: CATEGORY_COLORS[tx.category] || '#64748b' }}>
                      {tx.category.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{tx.description}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md"
                          style={{ color: CATEGORY_COLORS[tx.category] || '#64748b', background: `${CATEGORY_COLORS[tx.category] || '#64748b'}15` }}>
                          {tx.category}
                        </span>
                        <span className="text-[10px] text-gray-400">{tx.date}</span>
                        {tx.aiSuggested && <span className="text-[10px] font-bold text-indigo-500">🤖 AI</span>}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-red-500">-{fmt(tx.amount)}</p>
                </div>
              ))}
            </div>
            {txPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-4">
                <button onClick={() => setTxPage(p => Math.max(0, p - 1))} disabled={txPage === 0}
                  className="p-1.5 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-500 disabled:opacity-30 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors">
                  <ChevronLeft size={14} />
                </button>
                <span className="text-xs font-bold text-gray-500">{txPage + 1} / {txPages}</span>
                <button onClick={() => setTxPage(p => Math.min(txPages - 1, p + 1))} disabled={txPage >= txPages - 1}
                  className="p-1.5 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-500 disabled:opacity-30 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors">
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="py-12 text-center text-gray-400 text-sm">
            <Sparkles size={24} className="mx-auto mb-2 opacity-40" />
            {txSearch ? 'No matching transactions found.' : 'No transactions yet. Add your first expense!'}
          </div>
        )}
      </div>
    </div>
  );
}
