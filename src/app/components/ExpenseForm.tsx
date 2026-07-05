import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { Expense } from '../types';

interface ExpenseFormProps {
  onSubmit: (expense: Omit<Expense, 'id'>) => void;
  onCancel: () => void;
}

const DEFAULT_CATEGORIES = [
  'Shopping',
  'Groceries',
  'Loan EMI',
  'Electricity Bill',
  'Rent',
  'Entertainment',
  'Subscriptions',
  'Miscellaneous',
  'Transportation',
  'Healthcare',
];

// AI-powered category suggestion based on description
const suggestCategory = (description: string): string => {
  const lower = description.toLowerCase();

  if (lower.includes('uber') || lower.includes('ola') || lower.includes('rapido') || lower.includes('petrol') || lower.includes('gas') || lower.includes('parking')) {
    return 'Transportation';
  }
  if (lower.includes('bigbasket') || lower.includes('grocery') || lower.includes('vegetables') || lower.includes('fruits') || lower.includes('dmart')) {
    return 'Groceries';
  }
  if (lower.includes('netflix') || lower.includes('spotify') || lower.includes('prime') || lower.includes('hotstar') || lower.includes('movie') || lower.includes('game') || lower.includes('gym')) {
    return 'Entertainment';
  }
  if (lower.includes('doctor') || lower.includes('hospital') || lower.includes('pharmacy') || lower.includes('medical')) {
    return 'Healthcare';
  }
  if (lower.includes('electric') || lower.includes('electricity') || lower.includes('power')) {
    return 'Electricity Bill';
  }
  if (lower.includes('rent') || lower.includes('house')) {
    return 'Rent';
  }
  if (lower.includes('emi') || lower.includes('loan')) {
    return 'Loan EMI';
  }
  if (lower.includes('subscription') || lower.includes('netflix') || lower.includes('spotify') || lower.includes('prime')) {
    return 'Subscriptions';
  }
  if (lower.includes('amazon') || lower.includes('flipkart') || lower.includes('myntra') || lower.includes('shopping')) {
    return 'Shopping';
  }

  return 'Miscellaneous';
};

export function ExpenseForm({ onSubmit, onCancel }: ExpenseFormProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [aiSuggested, setAiSuggested] = useState(false);

  const [categories] = useState<string[]>(() => {
    const stored = localStorage.getItem('customCategories');
    return stored ? JSON.parse(stored) : DEFAULT_CATEGORIES;
  });

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    if (value.length > 3 && !category) {
      const suggested = suggestCategory(value);
      setCategory(suggested);
      setAiSuggested(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || !category) return;

    onSubmit({
      description,
      amount: parseFloat(amount),
      category,
      date,
      aiSuggested,
    });

    setDescription('');
    setAmount('');
    setCategory('');
    setDate(new Date().toISOString().split('T')[0]);
    setAiSuggested(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <input
          type="text"
          value={description}
          onChange={(e) => handleDescriptionChange(e.target.value)}
          placeholder="e.g., Coffee at Starbucks"
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount
          </label>
          <div className="relative">
            <span className="absolute left-3 top-2 text-gray-500">₹</span>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full pl-7 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          <span className="flex items-center gap-2">
            Category
            {aiSuggested && (
              <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                <Sparkles className="w-3 h-3" />
                AI suggested
              </span>
            )}
          </span>
        </label>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setAiSuggested(false);
          }}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900"
          required
        >
          <option value="">Select category</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          className="flex-1 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all"
        >
          Add Expense
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
