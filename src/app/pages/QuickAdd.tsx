import { useState, useEffect } from 'react';
import { PlusCircle, Wallet, CheckCircle2, Sparkles, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../api';

export function QuickAdd() {
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDescription, setExpenseDescription] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [addingExpense, setAddingExpense] = useState(false);
  
  const [incomeAmount, setIncomeAmount] = useState('');
  const [currentCategories, setCurrentCategories] = useState<string[]>([]);
  const [currentIncome, setCurrentIncome] = useState<number>(0);
  const [addingIncome, setAddingIncome] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [categories, user] = await Promise.all([api.getCategories(), api.getUser()]);
        setCurrentCategories(categories);
        if (categories.length > 0) setExpenseCategory(categories[0]);
        if (user.monthlyIncome) setCurrentIncome(user.monthlyIncome);
      } catch (e) {
        console.error('Error loading data:', e);
      }
    };
    loadData();
  }, []);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(expenseAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount.');
      return;
    }
    if (!expenseDescription.trim()) {
      toast.error('Please enter a description.');
      return;
    }
    
    setAddingExpense(true);
    try {
      await api.addExpense({
        amount,
        description: expenseDescription,
        category: expenseCategory,
        date: expenseDate
      });
      toast.success(`Expense added successfully!`);
      setExpenseAmount('');
      setExpenseDescription('');
    } catch (e) {
      toast.error('Failed to add expense.');
    } finally {
      setAddingExpense(false);
    }
  };

  const handleAddIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(incomeAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount.');
      return;
    }
    setAddingIncome(true);
    try {
      const updatedUser = await api.updateUser({ monthlyIncome: amount });
      setCurrentIncome(updatedUser.monthlyIncome);
      toast.success(`Monthly income updated to ₹${amount.toLocaleString('en-IN')}!`);
      setIncomeAmount('');
    } catch (e) {
      toast.error('Failed to update income.');
    } finally {
      setAddingIncome(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-5 h-5 text-indigo-500" />
          <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">Quick Actions</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Add New Expense</h1>
        <p className="text-gray-500 dark:text-gray-400">
          Record a new expense and keep your monthly budget target up to date.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Add Expense */}
        <div className="bg-white dark:bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-gray-700/50 shadow-sm overflow-hidden">
          {/* Card Header */}
          <div className="p-6 pb-4 border-b border-gray-100 dark:border-gray-700/50">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Add Expense</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">Record a new transaction</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Amount
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 text-sm font-bold">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full pl-9 pr-4 py-3 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent outline-none text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-all text-sm"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <input
                  type="text"
                  value={expenseDescription}
                  onChange={(e) => setExpenseDescription(e.target.value)}
                  placeholder="e.g. Lunch at Cafe"
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent outline-none text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-all text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Category
                  </label>
                  <select
                    value={expenseCategory}
                    onChange={(e) => setExpenseCategory(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent outline-none text-gray-900 dark:text-white transition-all text-sm"
                    required
                  >
                    {currentCategories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Date
                  </label>
                  <input
                    type="date"
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent outline-none text-gray-900 dark:text-white transition-all text-sm"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={addingExpense}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 mt-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl transition-all font-semibold text-sm shadow-sm hover:shadow-indigo-200 dark:hover:shadow-indigo-900/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {addingExpense ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <PlusCircle className="w-4 h-4" />
                )}
                Add Expense
              </button>
            </form>
          </div>
        </div>

        {/* Add Income */}
        <div className="bg-white dark:bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-gray-700/50 shadow-sm overflow-hidden">
          {/* Card Header */}
          <div className="p-6 pb-4 border-b border-gray-100 dark:border-gray-700/50">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Monthly Income</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">Update your monthly spending limit</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <form onSubmit={handleAddIncome} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Monthly Income / Budget Limit
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 text-sm font-bold">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={incomeAmount}
                    onChange={(e) => setIncomeAmount(e.target.value)}
                    placeholder="e.g. 85000"
                    className="w-full pl-9 pr-4 py-3 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-transparent outline-none text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-all text-sm"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={addingIncome || !incomeAmount}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl transition-all font-semibold text-sm shadow-sm hover:shadow-emerald-200 dark:hover:shadow-emerald-900/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {addingIncome ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                Update Income
              </button>
            </form>

            {/* Current Income Display */}
            <div className="mt-5 pt-5 border-t border-gray-100 dark:border-gray-700/50">
              <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">
                Current Monthly Target
              </p>
              <div className="flex items-end gap-2">
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  ₹{currentIncome.toLocaleString('en-IN')}
                </p>
                <span className="text-sm text-gray-400 dark:text-gray-500 mb-1">/ month</span>
              </div>
              {currentIncome > 0 && (
                <div className="mt-3 p-3 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl border border-emerald-100 dark:border-emerald-500/20">
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    💡 Recommended savings: ₹{Math.round(currentIncome * 0.2).toLocaleString('en-IN')} (20% of income)
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
