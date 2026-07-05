import { useMemo, useState, useEffect } from 'react';
import { Tag, ClipboardList, ShieldCheck, TrendingUp, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../api';
import type { Expense, CategoryBudget } from '../types';

const DEFAULT_CATEGORIES = [
  'Food',
  'Transport',
  'Shopping',
  'Bills',
  'Healthcare',
  'Education',
  'Entertainment',
  'Investments',
  'Others'
];

const DEFAULT_BUDGETS: CategoryBudget[] = [
  { category: 'Food', limit: 15000, remainingBudget: 15000 },
  { category: 'Transport', limit: 8000, remainingBudget: 8000 },
  { category: 'Shopping', limit: 12000, remainingBudget: 12000 },
  { category: 'Bills', limit: 10000, remainingBudget: 10000 }
];

export function MoneyManager() {
  // Category management state
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState<string>(DEFAULT_CATEGORIES[0]);
  const [categoryName, setCategoryName] = useState('');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Budget management state
  const [globalLimit, setGlobalLimit] = useState(75000);
  const [categoryBudgets, setCategoryBudgets] = useState<CategoryBudget[]>(DEFAULT_BUDGETS);
  const [budgetCategory, setBudgetCategory] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [userData, expensesData, budgetsData] = await Promise.all([
          api.getUser(),
          api.getExpenses(),
          api.getBudgets()
        ]);
        
        if (userData.monthlyIncome) setGlobalLimit(userData.monthlyIncome);
        if (expensesData && expensesData.length > 0) setExpenses(expensesData);
        if (budgetsData && budgetsData.length > 0) setCategoryBudgets(budgetsData);

        const storedCategories = localStorage.getItem('customCategories');
        if (storedCategories) {
          const parsed = JSON.parse(storedCategories);
          setCategories(parsed);
          setSelectedCategory(parsed[0]);
        }
      } catch (e) {
        console.error('Error loading data:', e);
      }
    };
    loadData();
  }, []);

  const categoryExpenses = useMemo(
    () => expenses.filter((expense) => expense.category === selectedCategory),
    [expenses, selectedCategory]
  );

  const totalCategoryLimit = useMemo(
    () => categoryBudgets.reduce((sum, item) => sum + item.limit, 0),
    [categoryBudgets]
  );

  const addCategory = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = categoryName.trim();
    if (!trimmed || categories.includes(trimmed)) return;
    const newCategories = [trimmed, ...categories];
    setCategories(newCategories);
    localStorage.setItem('customCategories', JSON.stringify(newCategories));
    setCategoryName('');
    setSelectedCategory(trimmed);
    toast.success(`Category "${trimmed}" added successfully!`);
  };

  const addExpense = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!description || !amount) return;
    setIsSubmitting(true);
    const expenseAmount = parseFloat(amount);
    
    try {
      const newExpense = await api.addExpense({
        description,
        amount: expenseAmount,
        category: selectedCategory,
        date,
      });

      setExpenses([newExpense, ...expenses]);

      // Reduce the remaining budget for the selected category
      const updatedBudgets = categoryBudgets.map((budget) => {
        if (budget.category.toLowerCase() === selectedCategory.toLowerCase()) {
          return {
            ...budget,
            remainingBudget: Math.max(0, budget.remainingBudget - expenseAmount)
          };
        }
        return budget;
      });
      
      setCategoryBudgets(updatedBudgets);
      await api.updateBudgets(updatedBudgets);

      setDescription('');
      setAmount('');
      setDate(new Date().toISOString().split('T')[0]);
      toast.success('Transaction added successfully!');
    } catch (e) {
      console.error('Error adding expense:', e);
      // fallback local
      const fallback: Expense = {
        id: Date.now().toString(),
        description,
        amount: expenseAmount,
        category: selectedCategory,
        date
      };
      setExpenses([fallback, ...expenses]);
      setDescription('');
      setAmount('');
      toast.success('Transaction added locally!');
    } finally {
      setIsSubmitting(false);
    }
  };

  const addOrUpdateBudget = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!budgetCategory || !budgetLimit) return;

    const numericLimit = parseFloat(budgetLimit);
    if (Number.isNaN(numericLimit) || numericLimit <= 0) return;

    const existingIndex = categoryBudgets.findIndex((item) => item.category.toLowerCase() === budgetCategory.trim().toLowerCase());
    let updatedBudgets = [];
    
    if (existingIndex >= 0) {
      updatedBudgets = [...categoryBudgets];
      const currentBudget = updatedBudgets[existingIndex];
      const spentAmount = currentBudget.limit - currentBudget.remainingBudget;
      updatedBudgets[existingIndex] = { 
        category: currentBudget.category, 
        limit: numericLimit,
        remainingBudget: numericLimit - spentAmount
      };
    } else {
      updatedBudgets = [{ category: budgetCategory.trim(), limit: numericLimit, remainingBudget: numericLimit }, ...categoryBudgets];
    }

    try {
      setCategoryBudgets(updatedBudgets);
      await api.updateBudgets(updatedBudgets);
      setBudgetCategory('');
      setBudgetLimit('');
      toast.success(`Budget updated for ${budgetCategory}!`);
    } catch (e) {
      console.error('Error updating budget:', e);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-5 h-5 text-indigo-500" />
          <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">Management</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Money Manager</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Manage categories, update allocations, and register transactions manually.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        {/* Main Content Column */}
        <div className="space-y-6">
          
          {/* Monthly Budget Target Overview */}
          <div className="bg-white dark:bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-gray-700/50 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Monthly Capital Limits</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">Keep your overall spending targets aligned.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="rounded-xl bg-gray-50 dark:bg-gray-900/40 p-5 border border-gray-100 dark:border-gray-700/50">
                <p className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">Global Limit Target</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">₹{globalLimit.toLocaleString('en-IN')}</p>
              </div>
              <div className="rounded-xl bg-gray-50 dark:bg-gray-900/40 p-5 border border-gray-100 dark:border-gray-700/50">
                <p className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">Category Limits Total</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">₹{totalCategoryLimit.toLocaleString('en-IN')}</p>
              </div>
            </div>

            <form onSubmit={addOrUpdateBudget} className="grid gap-4 sm:grid-cols-[1fr_1fr] items-end">
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5 uppercase tracking-wide">Category</label>
                <input
                  value={budgetCategory}
                  onChange={(event) => setBudgetCategory(event.target.value)}
                  placeholder="e.g. Shopping"
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900/50 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5 uppercase tracking-wide">Limit amount (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={budgetLimit}
                  onChange={(event) => setBudgetLimit(event.target.value)}
                  placeholder="e.g. 10000"
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900/50 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 outline-none transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={!budgetCategory || !budgetLimit}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-sm font-bold transition-all shadow-sm col-span-full"
              >
                Set Category Allocation
              </button>
            </form>
          </div>

          {/* Add Expense Form */}
          <div className="bg-white dark:bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-gray-700/50 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <ClipboardList className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Register Transaction</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">Adding to: <span className="font-bold text-emerald-500 dark:text-emerald-400">{selectedCategory}</span></p>
              </div>
            </div>

            <form onSubmit={addExpense} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5 uppercase tracking-wide">Merchant / Description</label>
                <input
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="e.g. Starbucks Coffee"
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900/50 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5 uppercase tracking-wide">Amount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900/50 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5 uppercase tracking-wide">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900/50 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !description || !amount}
                className="w-full px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-sm font-bold transition-all shadow-sm flex justify-center items-center gap-2"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : null}
                Add Transaction
              </button>
            </form>
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">
          
          {/* Category List */}
          <div className="bg-white dark:bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-gray-700/50 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Tag className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white">Active Categories</h2>
            </div>

            <form onSubmit={addCategory} className="mb-5">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5 uppercase tracking-wide">Create Category</label>
              <div className="flex gap-2">
                <input
                  value={categoryName}
                  onChange={(event) => setCategoryName(event.target.value)}
                  placeholder="New tag..."
                  className="w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900/50 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 outline-none transition-all"
                />
                <button
                  type="submit"
                  disabled={!categoryName}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all shadow-sm whitespace-nowrap"
                >
                  Create
                </button>
              </div>
            </form>

            <div className="space-y-2 pt-4 border-t border-gray-100 dark:border-gray-700/50">
              <h3 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3">Choose Target Category:</h3>
              <div className="flex flex-wrap gap-2 max-h-[200px] overflow-y-auto pr-1 pb-1">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                      selectedCategory === category
                        ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-600/30 ring-offset-1 dark:ring-offset-gray-800'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Selected Category Expenses List */}
          <div className="bg-white dark:bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-gray-700/50 shadow-sm p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-bold text-gray-900 dark:text-white">{selectedCategory}</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">Transactions grouped here</p>
              </div>
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-md">
                {categoryExpenses.length} items
              </span>
            </div>

            {categoryExpenses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-200 dark:border-gray-700 p-8 text-center text-gray-400 dark:text-gray-500 text-sm font-medium">
                No items added for this category yet.
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {categoryExpenses.map((expense) => (
                  <div key={expense.id} className="rounded-xl border border-gray-100 dark:border-gray-700/50 p-3 bg-gray-50 dark:bg-gray-900/40 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white text-xs">{expense.description}</p>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">{expense.date}</p>
                      </div>
                      <p className="font-bold text-gray-900 dark:text-white text-sm">₹{expense.amount.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Allocation Health */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-500/10 dark:to-purple-500/10 rounded-2xl border border-indigo-100 dark:border-indigo-500/20 p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              <h2 className="text-sm font-bold text-gray-900 dark:text-white">Allocation Health</h2>
            </div>
            
            <div className="rounded-xl bg-white/60 dark:bg-gray-900/60 p-4 border border-indigo-50 dark:border-indigo-500/10">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Total category allocations vs global cap</p>
              
              <div className="h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden mb-3">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500"
                  style={{ width: `${Math.min(100, (totalCategoryLimit / globalLimit) * 100)}%` }}
                />
              </div>
              
              <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 leading-tight">
                {totalCategoryLimit >= globalLimit
                  ? <span className="text-amber-600 dark:text-amber-500">⚠️ Warning: Category budgets meet or exceed global limits.</span>
                  : <span className="text-emerald-600 dark:text-emerald-500">✅ Operating ₹${(globalLimit - totalCategoryLimit).toLocaleString('en-IN')} below global limits.</span>}
              </p>
            </div>
          </div>

        </div>
      </div>
      
    </div>
  );
}