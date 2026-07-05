import { Trash2, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import type { Expense } from '../types';

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
}

const categoryColors: Record<string, string> = {
  'Shopping': 'bg-pink-100 text-pink-700',
  'Groceries': 'bg-orange-100 text-orange-700',
  'Loan EMI': 'bg-red-100 text-red-700',
  'Electricity Bill': 'bg-yellow-100 text-yellow-700',
  'Rent': 'bg-indigo-100 text-indigo-700',
  'Entertainment': 'bg-purple-100 text-purple-700',
  'Subscriptions': 'bg-cyan-100 text-cyan-700',
  'Transportation': 'bg-blue-100 text-blue-700',
  'Healthcare': 'bg-green-100 text-green-700',
  'Miscellaneous': 'bg-gray-100 text-gray-700',
};

export function ExpenseList({ expenses, onDelete }: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        <p>No expenses found</p>
        <p className="text-sm mt-1">Add your first expense to get started</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
      {expenses.map((expense) => (
        <div
          key={expense.id}
          className="p-4 hover:bg-gray-50 transition-colors group"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <p className="font-medium text-gray-900 truncate">
                  {expense.description}
                </p>
                {expense.aiSuggested && (
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    categoryColors[expense.category] ?? 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {expense.category}
                </span>
                <span className="text-xs text-gray-500">
                  {format(new Date(expense.date), 'MMM d, yyyy')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="font-semibold text-gray-900">
                  ₹{expense.amount.toFixed(2)}
                </p>
              </div>
              <button
                onClick={() => onDelete(expense.id)}
                className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                aria-label="Delete expense"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
