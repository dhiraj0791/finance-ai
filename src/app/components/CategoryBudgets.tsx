import { useState } from 'react';
import { Save } from 'lucide-react';
import { toast } from 'sonner';

const CATEGORIES = [
  'Shopping',
  'Groceries',
  'Loan EMI',
  'Electricity Bill',
  'Rent',
  'Entertainment',
  'Subscriptions',
  'Miscellaneous',
];

interface CategoryBudgetsProps {
  monthlyIncome: number;
}

export function CategoryBudgets({ monthlyIncome }: CategoryBudgetsProps) {
  const [categoryLimits, setCategoryLimits] = useState<Record<string, number>>(() => {
    const stored = localStorage.getItem('categoryLimits');
    return stored ? JSON.parse(stored) : {
      'Shopping': 10000,
      'Groceries': 8000,
      'Loan EMI': 25000,
      'Electricity Bill': 2000,
      'Rent': 15000,
      'Entertainment': 5000,
      'Subscriptions': 2000,
      'Miscellaneous': 5000,
    };
  });

  const handleSaveLimits = () => {
    localStorage.setItem('categoryLimits', JSON.stringify(categoryLimits));
    toast.success('Category budget limits saved successfully!');
  };

  const updateCategoryLimit = (category: string, value: string) => {
    setCategoryLimits({
      ...categoryLimits,
      [category]: parseFloat(value) || 0,
    });
  };

  const totalLimits = Object.values(categoryLimits).reduce((sum, val) => sum + val, 0);
  const remainingBudget = monthlyIncome - totalLimits;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Set Money Budgets</h2>
          <p className="text-sm text-gray-600">Set spending limits for each category</p>
        </div>
        <button
          onClick={handleSaveLimits}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all shadow-sm"
        >
          <Save className="w-4 h-4" />
          Save Limits
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        {CATEGORIES.map((category) => (
          <div key={category} className="border border-gray-200 rounded-lg p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {category}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-gray-500">₹</span>
              <input
                type="number"
                value={categoryLimits[category] || 0}
                onChange={(e) => updateCategoryLimit(category, e.target.value)}
                className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>
            <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-600"
                style={{ width: `${Math.min((categoryLimits[category] / Math.max(monthlyIncome, 1)) * 100, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-200 pt-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-indigo-50 rounded-lg p-4">
            <p className="text-sm text-indigo-600 mb-1">Total Allocated</p>
            <p className="text-2xl font-bold text-indigo-900">
              ₹{totalLimits.toLocaleString('en-IN')}
            </p>
          </div>
          <div className={`rounded-lg p-4 ${remainingBudget >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
            <p className={`text-sm mb-1 ${remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {remainingBudget >= 0 ? 'Remaining' : 'Over Budget'}
            </p>
            <p className={`text-2xl font-bold ${remainingBudget >= 0 ? 'text-green-900' : 'text-red-900'}`}>
              ₹{Math.abs(remainingBudget).toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
