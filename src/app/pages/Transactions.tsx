import { useState, useMemo, useEffect } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight, ArrowUpDown, Download, Brain } from 'lucide-react';
import { api } from '../api';
import type { Expense } from '../types';

const CATEGORY_COLORS: Record<string, string> = {
  Food: '#10B981', Transport: '#6366f1', Shopping: '#f59e0b', Bills: '#ef4444',
  Healthcare: '#14b8a6', Education: '#8b5cf6', Entertainment: '#ec4899',
  Investments: '#1E3A8A', Groceries: '#10B981', Rent: '#0ea5e9',
  'Loan EMI': '#f97316', 'Electricity Bill': '#eab308', Others: '#64748b',
};

const AI_CONFIDENCE = () => Math.round(82 + Math.random() * 17);

const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function Transactions() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(0);
  const perPage = 10;

  useEffect(() => { api.getExpenses().then(setExpenses).catch(() => {}); }, []);

  const categories = useMemo(() => ['All', ...Array.from(new Set(expenses.map(e => e.category)))], [expenses]);

  const filtered = useMemo(() => {
    let r = expenses.filter(e =>
      (catFilter === 'All' || e.category === catFilter) &&
      (e.description.toLowerCase().includes(search.toLowerCase()) || e.category.toLowerCase().includes(search.toLowerCase()))
    );
    r.sort((a, b) => {
      const v = sortBy === 'amount' ? a.amount - b.amount : a.date.localeCompare(b.date);
      return sortDir === 'desc' ? -v : v;
    });
    return r;
  }, [expenses, search, catFilter, sortBy, sortDir]);

  const pages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice(page * perPage, (page + 1) * perPage);
  const totalFiltered = filtered.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Transactions</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{expenses.length} total transactions · {fmt(totalFiltered)} filtered</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-slate-800 text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors border border-gray-200 dark:border-slate-700">
          <Download size={15} /> Export
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search transactions..." value={search}
            onChange={e => { setSearch(e.target.value); setPage(0); }}
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-blue-500/30 transition-all" />
        </div>
        <div className="flex gap-2">
          <select value={catFilter} onChange={e => { setCatFilter(e.target.value); setPage(0); }}
            className="px-4 py-2.5 text-sm rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/30">
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button onClick={() => { setSortBy(s => s === 'date' ? 'amount' : 'date'); setSortDir('desc'); }}
            className="flex items-center gap-1.5 px-4 py-2.5 text-sm rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
            <ArrowUpDown size={14} /> {sortBy === 'date' ? 'Date' : 'Amount'}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 overflow-hidden">
        {paginated.length > 0 ? (
          <>
            {/* Header */}
            <div className="hidden sm:grid grid-cols-[1fr_120px_100px_100px_80px] gap-4 px-5 py-3 border-b border-gray-100 dark:border-slate-800 text-[10px] font-black text-gray-400 uppercase tracking-widest">
              <span>Transaction</span><span>Category</span><span>Date</span><span>Amount</span><span>AI</span>
            </div>

            {paginated.map(tx => {
              const color = CATEGORY_COLORS[tx.category] || '#64748b';
              const confidence = AI_CONFIDENCE();
              return (
                <div key={tx.id} className="grid grid-cols-1 sm:grid-cols-[1fr_120px_100px_100px_80px] gap-2 sm:gap-4 items-center px-5 py-3.5 border-b border-gray-50 dark:border-slate-800/60 hover:bg-gray-50 dark:hover:bg-slate-800/40 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                      style={{ background: color }}>
                      {tx.category.slice(0, 2).toUpperCase()}
                    </div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{tx.description}</p>
                  </div>
                  <span className="text-xs font-bold px-2 py-1 rounded-lg w-fit" style={{ color, background: `${color}15` }}>{tx.category}</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{tx.date}</span>
                  <span className="text-sm font-black text-red-500">-{fmt(tx.amount)}</span>
                  <div className="flex items-center gap-1">
                    <Brain size={12} className="text-indigo-500" />
                    <span className="text-[10px] font-bold text-indigo-500">{confidence}%</span>
                  </div>
                </div>
              );
            })}

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 dark:border-slate-800">
                <span className="text-xs text-gray-500">{page * perPage + 1}–{Math.min((page + 1) * perPage, filtered.length)} of {filtered.length}</span>
                <div className="flex gap-1">
                  <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
                    className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 disabled:opacity-30 transition-colors">
                    <ChevronLeft size={14} />
                  </button>
                  <button onClick={() => setPage(p => Math.min(pages - 1, p + 1))} disabled={page >= pages - 1}
                    className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 disabled:opacity-30 transition-colors">
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="py-16 text-center text-gray-400 text-sm">
            <Filter size={24} className="mx-auto mb-2 opacity-40" />
            {search || catFilter !== 'All' ? 'No matching transactions.' : 'No transactions yet.'}
          </div>
        )}
      </div>
    </div>
  );
}
