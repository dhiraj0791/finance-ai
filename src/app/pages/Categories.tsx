import { useState, useMemo, useEffect } from 'react';
import { PieChart as PieChartIcon, Target, Tag, ChevronRight, Zap, TrendingDown, Plus, X } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { api } from '../api';
import type { Expense, CategoryBudget } from '../types';
import { toast } from 'sonner';

const CATEGORY_COLORS: Record<string, string> = {
  Food: '#10B981', Transport: '#6366f1', Shopping: '#f59e0b', Bills: '#ef4444',
  Healthcare: '#14b8a6', Education: '#8b5cf6', Entertainment: '#ec4899',
  Investments: '#1E3A8A', Groceries: '#10B981', Rent: '#0ea5e9',
  'Loan EMI': '#f97316', 'Electricity Bill': '#eab308', Others: '#64748b',
};
const PIE_COLORS = Object.values(CATEGORY_COLORS);

const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function Categories() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<CategoryBudget[]>([]);

  const [allCategories, setAllCategories] = useState<string[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newCategory, setNewCategory] = useState('');

  useEffect(() => {
    Promise.all([api.getExpenses(), api.getBudgets(), api.getCategories()]).then(([e, b, c]) => { 
      setExpenses(e); 
      setBudgets(b); 
      setAllCategories(c);
    });
  }, []);

  const data = useMemo(() => {
    const map: Record<string, { spent: number; limit: number; txs: number }> = {};
    allCategories.forEach(c => {
      map[c] = { spent: 0, limit: 0, txs: 0 };
    });
    expenses.forEach(e => {
      if (!map[e.category]) map[e.category] = { spent: 0, limit: 0, txs: 0 };
      map[e.category].spent += e.amount;
      map[e.category].txs += 1;
    });
    budgets.forEach(b => {
      if (!map[b.category]) map[b.category] = { spent: 0, limit: b.limit, txs: 0 };
      else map[b.category].limit = b.limit;
    });
    return Object.entries(map).map(([category, vals]) => ({ category, ...vals })).sort((a, b) => b.spent - a.spent);
  }, [expenses, budgets, allCategories]);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    if (allCategories.map(c => c.toLowerCase()).includes(trimmed.toLowerCase())) {
      toast.error('Category already exists!');
      return;
    }
    try {
      const updated = [...allCategories, trimmed];
      await api.updateCategories(updated);
      setAllCategories(updated);
      toast.success('Category added successfully!');
      setNewCategory('');
      setIsAdding(false);
    } catch (err) {
      toast.error('Failed to add category');
    }
  };


  const pieData = data.filter(d => d.spent > 0).map(d => ({ name: d.category, value: d.spent }));
  const totalSpent = data.reduce((s, d) => s + d.spent, 0);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Tag size={16} className="text-purple-500" />
            <span className="text-xs font-black text-purple-500 uppercase tracking-widest">Classification</span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">AI Categories</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">View expenses organized by AI-powered classification.</p>
        </div>
        
        {!isAdding ? (
          <button onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-white text-sm shadow-lg transition-all hover:scale-[1.03] active:scale-[0.97] bg-gradient-to-r from-purple-500 to-indigo-600">
            <Plus size={16} /> Add Category
          </button>
        ) : (
          <form onSubmit={handleAddCategory} className="flex items-center gap-2 animate-fade-up">
            <input
              type="text"
              autoFocus
              value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
              placeholder="e.g. Subscriptions"
              className="px-4 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500/50"
            />
            <button type="submit" className="p-2.5 bg-purple-500 text-white rounded-xl hover:bg-purple-600 transition-colors">
              <Plus size={16} />
            </button>
            <button type="button" onClick={() => { setIsAdding(false); setNewCategory(''); }} className="p-2.5 bg-gray-100 dark:bg-slate-800 text-gray-500 rounded-xl hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors">
              <X size={16} />
            </button>
          </form>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 p-6 flex flex-col items-center justify-center card-hover">
          <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-6 self-start w-full">Spending Distribution</h3>
          {pieData.length > 0 ? (
            <div className="relative w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={2} dataKey="value" strokeWidth={0}>
                    {pieData.map((d, i) => <Cell key={i} fill={CATEGORY_COLORS[d.name] || PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Total Spent</span>
                <span className="text-2xl font-black text-gray-900 dark:text-white mt-1">{fmt(totalSpent)}</span>
              </div>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-gray-400">
              <PieChartIcon size={32} className="mb-2 opacity-40" />
              <p className="text-sm font-medium">No expenses recorded yet.</p>
            </div>
          )}
        </div>

        {/* Categories List */}
        <div className="lg:col-span-2 space-y-4">
          {data.map((item, i) => {
            const color = CATEGORY_COLORS[item.category] || '#64748b';
            const pct = item.limit > 0 ? Math.round((item.spent / item.limit) * 100) : 0;
            const status = pct >= 100 ? 'Exceeded' : pct >= 80 ? 'Warning' : 'Safe';
            return (
              <div key={item.category} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 card-hover animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
                <div className="flex items-center gap-4 w-full sm:w-1/3">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: `${color}15` }}>
                    <Tag size={20} style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-gray-900 dark:text-white truncate">{item.category}</h3>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{item.txs} transactions</p>
                  </div>
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-gray-900 dark:text-white">{fmt(item.spent)} spent</span>
                    <span className="text-gray-400">{item.limit > 0 ? `of ${fmt(item.limit)}` : 'No budget set'}</span>
                  </div>
                  {item.limit > 0 && (
                    <div className="h-2 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${Math.min(pct, 100)}%`, background: status === 'Exceeded' ? '#ef4444' : status === 'Warning' ? '#f59e0b' : '#10B981' }} />
                    </div>
                  )}
                </div>

                <div className="w-full sm:w-32 flex items-center justify-between sm:justify-end gap-3 flex-shrink-0 border-t sm:border-t-0 sm:border-l border-gray-100 dark:border-slate-800 pt-3 sm:pt-0 pl-0 sm:pl-4">
                  {item.limit > 0 ? (
                    <span className="text-[10px] font-black uppercase px-2 py-1 rounded-md text-center w-20"
                      style={{
                        background: status === 'Exceeded' ? '#ef444415' : status === 'Warning' ? '#f59e0b15' : '#10B98115',
                        color: status === 'Exceeded' ? '#ef4444' : status === 'Warning' ? '#f59e0b' : '#10B981'
                      }}>
                      {status}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-gray-400 w-20 text-center">--</span>
                  )}
                  <ChevronRight size={16} className="text-gray-300 dark:text-gray-600" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
