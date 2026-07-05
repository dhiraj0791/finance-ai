import { Brain, TrendingUp, TrendingDown, AlertCircle, Lightbulb } from 'lucide-react';
import type { Expense } from '../types';

interface AIInsightsProps {
  expenses: Expense[];
  monthlyBudget: number;
}

export function AIInsights({ expenses, monthlyBudget }: AIInsightsProps) {
  // Calculate insights
  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const categoryTotals = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);

  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
  const averageExpense = expenses.length > 0 ? totalSpent / expenses.length : 0;
  const budgetRemaining = monthlyBudget - totalSpent;
  const budgetUsagePercent = (totalSpent / monthlyBudget) * 100;

  const insights = [];

  // Budget insight
  if (budgetUsagePercent > 90) {
    insights.push({
      icon: AlertCircle,
      type: 'warning',
      text: `You've used ${budgetUsagePercent.toFixed(0)}% of your monthly budget. Consider reducing spending.`,
      color: 'text-red-600',
      bg: 'bg-red-50',
    });
  } else if (budgetUsagePercent > 75) {
    insights.push({
      icon: TrendingUp,
      type: 'info',
      text: `You're on track but approaching your budget limit at ${budgetUsagePercent.toFixed(0)}%.`,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    });
  } else {
    insights.push({
      icon: TrendingDown,
      type: 'success',
      text: `Great job! You're ${(100 - budgetUsagePercent).toFixed(0)}% under budget with ₹${budgetRemaining.toFixed(2)} remaining.`,
      color: 'text-green-600',
      bg: 'bg-green-50',
    });
  }

  // Top category insight
  if (topCategory) {
    const categoryPercent = (topCategory[1] / totalSpent) * 100;
    insights.push({
      icon: Brain,
      type: 'analysis',
      text: `${topCategory[0]} is your highest spending category at ₹${topCategory[1].toFixed(2)} (${categoryPercent.toFixed(0)}% of total).`,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
    });
  }

  // Average expense insight
  insights.push({
    icon: Lightbulb,
    type: 'tip',
    text: `Your average expense is ₹${averageExpense.toFixed(2)}. Try to keep individual purchases under this amount.`,
    color: 'text-purple-600',
    bg: 'bg-purple-50',
  });

  // Daily spending rate
  const daysInMonth = new Date().getDate();
  const dailyRate = totalSpent / daysInMonth;
  const projectedMonthly = dailyRate * 30;

  if (projectedMonthly > monthlyBudget) {
    insights.push({
      icon: AlertCircle,
      type: 'warning',
      text: `At your current rate of ₹${dailyRate.toFixed(2)}/day, you'll exceed budget by ₹${(projectedMonthly - monthlyBudget).toFixed(2)}.`,
      color: 'text-red-600',
      bg: 'bg-red-50',
    });
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <Brain className="w-5 h-5 text-indigo-600" />
        <h2 className="text-lg font-semibold text-gray-900">AI Insights</h2>
      </div>

      <div className="space-y-3">
        {insights.map((insight, index) => (
          <div
            key={index}
            className={`flex items-start gap-3 p-4 rounded-xl ${insight.bg}`}
          >
            <insight.icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${insight.color}`} />
            <p className={`text-sm ${insight.color}`}>{insight.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
