import { useState, useEffect } from 'react';
import { PiggyBank, Plus, Brain, Target, ShieldAlert, Sparkles, TrendingUp, X } from 'lucide-react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip as ChartTooltip, Legend } from 'chart.js';
import { api } from '../api';
import type { Expense, CategoryBudget } from '../types';

ChartJS.register(ArcElement, ChartTooltip, Legend);

const CATEGORIES = ['Shopping', 'Groceries', 'Loan EMI', 'Rent', 'Entertainment', 'Food', 'Transport', 'Bills', 'Healthcare'];
const COLORS: Record<string, string> = {
  Food: '#10B981', Transport: '#6366f1', Shopping: '#f59e0b', Bills: '#ef4444',
  Healthcare: '#14b8a6', Education: '#8b5cf6', Entertainment: '#ec4899',
  Investments: '#1E3A8A', Groceries: '#10B981', Rent: '#0ea5e9',
  'Loan EMI': '#f97316', 'Electricity Bill': '#eab308', Others: '#64748b',
};

const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function BudgetLimit() {
  const [budgets, setBudgets] = useState<CategoryBudget[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ category: CATEGORIES[0], limit: '' });

  useEffect(() => {
    Promise.all([api.getBudgets(), api.getExpenses()]).then(([b, e]) => {
      setBudgets(b); setExpenses(e);
    });
  }, []);

  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + (b.limit - b.remainingBudget), 0);
  
  // AI Predicted Budget (just a mock for UI feel)
  const predictedBudget = totalBudget * 1.12; 

  const save = () => {
    if (!form.limit) return;
    const l = Number(form.limit);
    const existing = budgets.find(b => b.category === form.category);
    let nb: CategoryBudget[];
    if (existing) {
      nb = budgets.map(b => b.category === form.category ? { ...b, limit: l, remainingBudget: l - (b.limit - b.remainingBudget) } : b);
    } else {
      nb = [...budgets, { category: form.category, limit: l, remainingBudget: l }];
    }
    setBudgets(nb);
    localStorage.setItem('budgets', JSON.stringify(nb));
    setShowAdd(false);
    setForm({ category: CATEGORIES[0], limit: '' });
  };

  const del = (cat: string) => {
    const nb = budgets.filter(b => b.category !== cat);
    setBudgets(nb);
    localStorage.setItem('budgets', JSON.stringify(nb));
  };

  const chartData = {
    labels: budgets.map(b => b.category),
    datasets: [{
      data: budgets.map(b => b.limit),
      backgroundColor: budgets.map(b => COLORS[b.category] || '#64748b'),
      borderWidth: 0,
      hoverOffset: 4
    }]
  };

  const chartOptions = {
    cutout: '75%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleFont: { size: 13, family: 'Inter' },
        bodyFont: { size: 12, family: 'Inter' },
        padding: 12,
        cornerRadius: 8,
        callbacks: { label: (ctx: any) => ` ${fmt(ctx.raw)}` }
      }
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Target size={16} className="text-blue-500" />
            <span className="text-xs font-black text-blue-500 uppercase tracking-widest">Planner</span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Smart Budget</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">AI-forecasted budgets and spending limits.</p>
        </div>
        <button onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-white text-sm shadow-lg transition-all hover:scale-[1.03] active:scale-[0.97]"
          style={{ background: 'linear-gradient(135deg, #1E3A8A, #4f46e5)', boxShadow: '0 8px 24px rgba(30,58,138,0.3)' }}>
          <Plus size={16} /> Allocate Budget
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: AI Forecast + Chart */}
        <div className="space-y-6">
          {/* AI Predictor */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Brain size={16} className="text-indigo-500" />
              <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">AI Forecast</h3>
            </div>
            <div className="flex justify-between items-end mb-4">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Predicted Need</p>
                <p className="text-2xl font-black text-gray-900 dark:text-white">{fmt(predictedBudget)}</p>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-red-500 bg-red-50 dark:bg-red-500/10 px-2 py-1 rounded-lg">
                <TrendingUp size={12} /> 12% higher
              </div>
            </div>
            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-xs font-medium text-indigo-700 dark:text-indigo-400 flex gap-2">
              <Sparkles size={14} className="flex-shrink-0 mt-0.5" />
              <p>Based on your last 3 months of spending, you may need to increase your Groceries and Transport budgets.</p>
            </div>
          </div>

          {/* Doughnut Chart */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 p-6 shadow-sm flex flex-col items-center">
            <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider self-start mb-6">Allocation</h3>
            {budgets.length > 0 ? (
              <div className="relative w-48 h-48">
                <Doughnut data={chartData} options={chartOptions} />
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Allocated</span>
                  <span className="text-xl font-black text-gray-900 dark:text-white mt-1">{fmt(totalBudget)}</span>
                </div>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-sm text-gray-400">No budgets set.</div>
            )}
          </div>
        </div>

        {/* Right Col: Budget List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-3 gap-4 mb-2">
            {[
              { label: 'Safe', count: budgets.filter(b => (b.limit - b.remainingBudget) / b.limit < 0.8).length, color: '#10B981' },
              { label: 'Warning', count: budgets.filter(b => (b.limit - b.remainingBudget) / b.limit >= 0.8 && b.remainingBudget > 0).length, color: '#f59e0b' },
              { label: 'Exceeded', count: budgets.filter(b => b.remainingBudget <= 0).length, color: '#ef4444' },
            ].map(s => (
              <div key={s.label} className="bg-white dark:bg-slate-900 p-3 sm:p-4 rounded-2xl border border-gray-100 dark:border-slate-800 flex flex-col items-center justify-center">
                <span className="text-2xl font-black mb-1" style={{ color: s.color }}>{s.count}</span>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{s.label}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {budgets.map((b, i) => {
              const spent = b.limit - b.remainingBudget;
              const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
              const status = pct >= 100 ? 'Exceeded' : pct >= 80 ? 'Warning' : 'Safe';
              const color = status === 'Exceeded' ? '#ef4444' : status === 'Warning' ? '#f59e0b' : '#10B981';
              const catColor = COLORS[b.category] || '#64748b';

              return (
                <div key={b.category} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-5 card-hover animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${catColor}15` }}>
                        <PiggyBank size={18} style={{ color: catColor }} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white">{b.category}</h3>
                        <span className="text-[10px] font-black uppercase tracking-wider" style={{ color }}>{status}</span>
                      </div>
                    </div>
                    <button onClick={() => del(b.category)} className="text-gray-400 hover:text-red-500 transition-colors p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10">
                      <X size={14} />
                    </button>
                  </div>

                  <div className="space-y-2 mb-3">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-gray-900 dark:text-white">{fmt(spent)}</span>
                      <span className="text-gray-400">{fmt(b.limit)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(pct, 100)}%`, background: color }} />
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold" style={{ color }}>{pct}% used</span>
                    <span className="text-[10px] font-medium text-gray-500">{fmt(Math.max(0, b.remainingBudget))} left</span>
                  </div>
                </div>
              );
            })}
            
            {budgets.length === 0 && (
              <div className="col-span-1 md:col-span-2 py-12 text-center text-gray-400">
                <Target size={32} className="mx-auto mb-3 opacity-40" />
                <p className="text-sm font-medium">No budgets created yet. Start allocating!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowAdd(false)} />
          <div className="relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-sm p-6 animate-scale-in border border-gray-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Allocate Budget</h3>
              <button onClick={() => setShowAdd(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-400"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/30">
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Monthly Limit (₹)</label>
                <input type="number" value={form.limit} onChange={e => setForm({ ...form, limit: e.target.value })} placeholder="e.g. 5000"
                  className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/30" />
              </div>
              <button onClick={save}
                className="w-full py-3.5 rounded-xl font-bold text-white text-sm transition-all hover:scale-[1.02] active:scale-[0.98] mt-2"
                style={{ background: 'linear-gradient(135deg, #1E3A8A, #4f46e5)' }}>
                Save Budget
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
