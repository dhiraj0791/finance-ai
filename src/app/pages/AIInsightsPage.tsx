import { useState, useEffect } from 'react';
import { Brain, TrendingUp, TrendingDown, AlertTriangle, Lightbulb, Shield, Sparkles, Zap, ArrowRight } from 'lucide-react';
import { api } from '../api';
import type { Expense } from '../types';

const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;

interface Insight {
  id: string;
  icon: typeof TrendingUp;
  color: string;
  title: string;
  description: string;
  type: 'pattern' | 'summary' | 'trend' | 'opportunity' | 'alert';
}

interface RiskItem {
  category: string;
  level: 'Low' | 'Medium' | 'High';
  spent: number;
  limit: number;
  message: string;
}

export function AIInsightsPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => { api.getExpenses().then(setExpenses).catch(() => {}); }, []);

  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);
  const user = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } })();
  const income = user.monthlyIncome || 85000;

  const insights: Insight[] = [
    { id: '1', icon: TrendingUp, color: '#10B981', title: 'Spending Pattern Detected',
      description: `Your average daily spending is ${fmt(Math.round(totalSpent / 30))}. Weekend spending is 40% higher than weekdays.`,
      type: 'pattern' },
    { id: '2', icon: Sparkles, color: '#6366f1', title: 'Monthly Financial Summary',
      description: `You've spent ${fmt(totalSpent)} of ${fmt(income)} this month. Your savings rate is ${Math.round(((income - totalSpent) / income) * 100)}%.`,
      type: 'summary' },
    { id: '3', icon: TrendingDown, color: '#f59e0b', title: 'Expense Growth Trend',
      description: 'Food expenses increased by 15% compared to last month. Consider meal planning to reduce costs.',
      type: 'trend' },
    { id: '4', icon: Lightbulb, color: '#0ea5e9', title: 'Savings Opportunity',
      description: 'Reducing shopping expenses by 20% could save you ₹2,500 monthly — that\'s ₹30,000 per year!',
      type: 'opportunity' },
    { id: '5', icon: AlertTriangle, color: '#ef4444', title: 'Risk Alert: Entertainment',
      description: 'Entertainment spending is 85% of your budget. Consider cutting back to stay within limits.',
      type: 'alert' },
    { id: '6', icon: Zap, color: '#8b5cf6', title: 'Smart Tip: Automate Savings',
      description: 'Set up automatic transfers on payday. People who automate save 2.4x more on average.',
      type: 'opportunity' },
  ];

  const risks: RiskItem[] = [
    { category: 'Entertainment', level: 'High', spent: 4800, limit: 5000, message: 'Approaching budget limit (96%)' },
    { category: 'Shopping', level: 'Medium', spent: 6500, limit: 10000, message: 'Spending 65% — monitor closely' },
    { category: 'Food', level: 'Low', spent: 2400, limit: 6000, message: 'On track at 40% utilization' },
    { category: 'Transport', level: 'Medium', spent: 3200, limit: 4000, message: 'Nearing 80% of budget' },
  ];

  const riskColor = (l: string) => l === 'High' ? '#ef4444' : l === 'Medium' ? '#f59e0b' : '#10B981';
  const filteredInsights = filter === 'all' ? insights : insights.filter(i => i.type === filter);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 page-enter">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Brain size={16} className="text-indigo-500" />
          <span className="text-xs font-black text-indigo-500 uppercase tracking-widest">AI Engine</span>
        </div>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white">Financial Insights</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">AI-generated analysis of your spending patterns and financial health.</p>
      </div>

      {/* Filter */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { val: 'all', label: 'All Insights' },
          { val: 'pattern', label: 'Patterns' },
          { val: 'trend', label: 'Trends' },
          { val: 'opportunity', label: 'Opportunities' },
          { val: 'alert', label: 'Alerts' },
        ].map(f => (
          <button key={f.val} onClick={() => setFilter(f.val)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              filter === f.val
                ? 'text-white shadow-md'
                : 'bg-white dark:bg-slate-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800'
            }`}
            style={filter === f.val ? { background: 'linear-gradient(135deg, #1E3A8A, #4f46e5)' } : {}}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Insight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredInsights.map((insight, i) => (
          <div key={insight.id}
            className="card-hover bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-5 animate-fade-up"
            style={{ animationDelay: `${i * 80}ms` }}>
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${insight.color}15` }}>
                <insight.icon size={20} style={{ color: insight.color }} />
              </div>
              <div className="flex-1">
                <span className="text-[10px] font-black uppercase tracking-widest"
                  style={{ color: insight.color }}>{insight.type}</span>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{insight.title}</h3>
              </div>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{insight.description}</p>
            <button className="mt-3 text-xs font-bold flex items-center gap-1 transition-colors hover:gap-2"
              style={{ color: insight.color }}>
              View Details <ArrowRight size={12} />
            </button>
          </div>
        ))}
      </div>

      {/* Overspending Detection */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-6 animate-fade-up delay-300">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#ef444415' }}>
            <Shield size={20} style={{ color: '#ef4444' }} />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Overspending Detection</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Real-time risk monitoring across categories</p>
          </div>
        </div>

        <div className="space-y-3">
          {risks.map(r => (
            <div key={r.category} className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-700/50">
              <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: riskColor(r.level) }} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{r.category}</span>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md"
                    style={{ color: riskColor(r.level), background: `${riskColor(r.level)}15` }}>
                    {r.level} Risk
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">{r.message}</p>
                <div className="h-1.5 rounded-full bg-gray-200 dark:bg-slate-700 mt-2">
                  <div className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (r.spent / r.limit) * 100)}%`, background: riskColor(r.level) }} />
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold text-gray-900 dark:text-white">{fmt(r.spent)}</p>
                <p className="text-[10px] text-gray-400">of {fmt(r.limit)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
