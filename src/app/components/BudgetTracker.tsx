import { Target } from 'lucide-react';

interface BudgetTrackerProps {
  totalExpenses: number;
  monthlyBudget: number;
}

export function BudgetTracker({ totalExpenses, monthlyBudget }: BudgetTrackerProps) {
  const percentage = Math.min((totalExpenses / monthlyBudget) * 100, 100);
  const isOverBudget = totalExpenses > monthlyBudget;
  const remaining = monthlyBudget - totalExpenses;

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <Target className="w-5 h-5 text-indigo-600" />
        <h2 className="text-lg font-semibold text-gray-900">Monthly Budget</h2>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-baseline">
          <span className="text-2xl font-bold text-gray-900">
            ₹{totalExpenses.toFixed(2)}
          </span>
          <span className="text-sm text-gray-500">
            of ₹{monthlyBudget.toFixed(2)}
          </span>
        </div>

        <div className="relative">
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOverBudget
                  ? 'bg-gradient-to-r from-red-500 to-red-600'
                  : percentage > 75
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                  : 'bg-gradient-to-r from-indigo-500 to-purple-600'
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">
              {isOverBudget ? 'Over budget' : 'Remaining'}
            </p>
            <p className={`text-lg font-semibold ${
              isOverBudget ? 'text-red-600' : 'text-green-600'
            }`}>
              ₹{Math.abs(remaining).toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Usage</p>
            <p className={`text-lg font-semibold ${
              isOverBudget
                ? 'text-red-600'
                : percentage > 75
                ? 'text-amber-600'
                : 'text-indigo-600'
            }`}>
              {percentage.toFixed(1)}%
            </p>
          </div>
        </div>

        {!isOverBudget && remaining > 0 && (
          <div className="pt-2 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              Daily budget remaining: ₹{(remaining / (30 - new Date().getDate())).toFixed(2)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
