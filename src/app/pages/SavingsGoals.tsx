import { useState } from 'react';
import { Target, Plus, Edit3, Trash2, Calendar, X, Sparkles } from 'lucide-react';

interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string;
  color: string;
}

const COLORS = ['#10B981', '#6366f1', '#f59e0b', '#1E3A8A', '#ec4899', '#0ea5e9', '#8b5cf6'];

const DEFAULT_GOALS: Goal[] = [
  { id: '1', name: 'Emergency Fund', targetAmount: 200000, savedAmount: 85000, targetDate: '2026-12-31', color: '#10B981' },
  { id: '2', name: 'Vacation Trip', targetAmount: 80000, savedAmount: 32000, targetDate: '2026-08-15', color: '#6366f1' },
  { id: '3', name: 'New Laptop', targetAmount: 120000, savedAmount: 75000, targetDate: '2026-06-30', color: '#f59e0b' },
];

const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function SavingsGoals() {
  const [goals, setGoals] = useState<Goal[]>(() => {
    const s = localStorage.getItem('savingsGoals');
    return s ? JSON.parse(s) : DEFAULT_GOALS;
  });
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', targetAmount: '', savedAmount: '', targetDate: '' });

  const save = (newGoals: Goal[]) => { setGoals(newGoals); localStorage.setItem('savingsGoals', JSON.stringify(newGoals)); };

  const openNew = () => { setForm({ name: '', targetAmount: '', savedAmount: '', targetDate: '' }); setEditId(null); setShowForm(true); };
  const openEdit = (g: Goal) => {
    setForm({ name: g.name, targetAmount: g.targetAmount.toString(), savedAmount: g.savedAmount.toString(), targetDate: g.targetDate });
    setEditId(g.id); setShowForm(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.targetAmount) return;
    if (editId) {
      save(goals.map(g => g.id === editId ? { ...g, name: form.name, targetAmount: +form.targetAmount, savedAmount: +(form.savedAmount || '0'), targetDate: form.targetDate } : g));
    } else {
      save([...goals, { id: Date.now().toString(), name: form.name, targetAmount: +form.targetAmount, savedAmount: +(form.savedAmount || '0'), targetDate: form.targetDate, color: COLORS[goals.length % COLORS.length] }]);
    }
    setShowForm(false);
  };

  const del = (id: string) => { if (confirm('Delete this goal?')) save(goals.filter(g => g.id !== id)); };

  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalSaved = goals.reduce((s, g) => s + g.savedAmount, 0);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Target size={16} className="text-emerald-500" />
            <span className="text-xs font-black text-emerald-500 uppercase tracking-widest">Goals</span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Savings Goals</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Track progress toward your financial targets.</p>
        </div>
        <button onClick={openNew}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-white text-sm shadow-lg transition-all hover:scale-[1.03] active:scale-[0.97]"
          style={{ background: 'linear-gradient(135deg, #10B981, #0d9468)', boxShadow: '0 8px 24px rgba(16,185,129,0.3)' }}>
          <Plus size={16} /> New Goal
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Goals', value: goals.length.toString(), color: '#6366f1' },
          { label: 'Total Target', value: fmt(totalTarget), color: '#1E3A8A' },
          { label: 'Total Saved', value: fmt(totalSaved), color: '#10B981' },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-5 card-hover">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{s.label}</p>
            <p className="text-xl font-black text-gray-900 dark:text-white">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {goals.map((goal, i) => {
          const pct = goal.targetAmount > 0 ? Math.round((goal.savedAmount / goal.targetAmount) * 100) : 0;
          const remaining = goal.targetAmount - goal.savedAmount;
          const daysLeft = Math.max(0, Math.round((new Date(goal.targetDate).getTime() - Date.now()) / 86400000));
          return (
            <div key={goal.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-5 card-hover animate-fade-up"
              style={{ animationDelay: `${i * 80}ms` }}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${goal.color}15` }}>
                    <Target size={20} style={{ color: goal.color }} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white">{goal.name}</h3>
                    <p className="text-[10px] text-gray-400 flex items-center gap-1">
                      <Calendar size={10} />{daysLeft} days left
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(goal)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-400 transition-colors">
                    <Edit3 size={13} />
                  </button>
                  <button onClick={() => del(goal.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="mb-3">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-bold text-gray-900 dark:text-white">{fmt(goal.savedAmount)}</span>
                  <span className="text-gray-400">{fmt(goal.targetAmount)}</span>
                </div>
                <div className="h-2.5 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(pct, 100)}%`, background: goal.color }} />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-black px-2 py-0.5 rounded-md" style={{ color: goal.color, background: `${goal.color}15` }}>
                  {pct}% done
                </span>
                <span className="text-[10px] text-gray-400">Remaining: {fmt(Math.max(0, remaining))}</span>
              </div>

              {/* AI Prediction */}
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-slate-800 flex items-center gap-1.5">
                <Sparkles size={11} className="text-indigo-500" />
                <span className="text-[10px] font-medium text-indigo-500">
                  {pct >= 100 ? '🎉 Goal achieved!' : daysLeft > 0 ? `AI predicts completion in ${Math.round(remaining / ((goal.savedAmount / Math.max(1, 30 - daysLeft)) || 3000))} days` : 'Deadline passed — keep going!'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {goals.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <Target size={32} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm">No goals yet. Create your first savings goal!</p>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowForm(false)} />
          <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md p-6 animate-scale-in border border-gray-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">{editId ? 'Edit Goal' : 'New Goal'}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-400"><X size={18} /></button>
            </div>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Goal Name</label>
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Emergency Fund"
                  className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-emerald-500/30" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Target Amount</label>
                  <input type="number" min="0" value={form.targetAmount} onChange={e => setForm({ ...form, targetAmount: e.target.value })} placeholder="₹0"
                    className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-emerald-500/30" required />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Saved So Far</label>
                  <input type="number" min="0" value={form.savedAmount} onChange={e => setForm({ ...form, savedAmount: e.target.value })} placeholder="₹0"
                    className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-emerald-500/30" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Target Date</label>
                <input type="date" value={form.targetDate} onChange={e => setForm({ ...form, targetDate: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500/30" />
              </div>
              <button type="submit"
                className="w-full py-3.5 rounded-xl font-bold text-white text-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={{ background: 'linear-gradient(135deg, #10B981, #0d9468)' }}>
                {editId ? 'Update Goal' : 'Create Goal'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
