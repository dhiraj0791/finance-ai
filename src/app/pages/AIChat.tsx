import { useState, useRef, useEffect, Fragment } from 'react';
import { Send, Brain, User, Sparkles, TrendingUp, Wallet, Activity, Heart, Mic, RotateCcw } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface Transaction {
  description: string;
  amount: number;
  date: string;
}

interface CategoryData {
  name: string;
  limit: number;
  spent: number;
  remaining: number;
  percentageUsed: number;
  status: string;
  transactions: Transaction[];
}

interface FinancialData {
  userName: string;
  monthlyIncome: number;
  currency: string;
  totalSpent: number;
  totalRemaining: number;
  savingsRate: number;
  categories: CategoryData[];
}

const getRealFinancialData = (): FinancialData => {
  const storedUser = localStorage.getItem('user');
  const storedExpenses = localStorage.getItem('expenses');
  const storedCategories = localStorage.getItem('customCategories');
  const storedBudgets = localStorage.getItem('categoryLimits');

  const user = storedUser ? JSON.parse(storedUser) : { name: 'User', monthlyIncome: 75000 };
  const expenses: any[] = storedExpenses ? JSON.parse(storedExpenses) : [];
  const categories: string[] = storedCategories
    ? JSON.parse(storedCategories)
    : ['Groceries', 'Transportation', 'Entertainment', 'Shopping'];
  const budgets: Record<string, number> = storedBudgets ? JSON.parse(storedBudgets) : {};

  const monthlyIncome = user.monthlyIncome || 75000;
  const totalSpent = expenses.reduce((sum: number, exp: any) => sum + exp.amount, 0);
  const totalRemaining = monthlyIncome - totalSpent;
  const savingsRate = Math.max(0, Math.round((totalRemaining / monthlyIncome) * 100));

  const categoryData: CategoryData[] = categories.map((categoryName: string) => {
    const categoryExpenses = expenses.filter((exp: any) => exp.category === categoryName);
    const spent = categoryExpenses.reduce((sum: number, exp: any) => sum + exp.amount, 0);
    const limit = budgets[categoryName] || 5000;
    const remaining = Math.max(0, limit - spent);
    const percentageUsed = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    let status = 'On Track';
    if (percentageUsed >= 100) status = 'Exceeded';
    else if (percentageUsed >= 85) status = 'Approaching Limit';
    else if (percentageUsed >= 60) status = 'Near Limit';
    return { name: categoryName, limit, spent, remaining, percentageUsed, status, transactions: categoryExpenses.slice(-3) };
  });

  return {
    userName: user.name?.split(' ')[0] || 'User',
    monthlyIncome,
    currency: 'INR',
    totalSpent,
    totalRemaining,
    savingsRate,
    categories: categoryData,
  };
};

const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

const getAIResponse = (userMessage: string): string => {
  const lower = userMessage.toLowerCase();
  const data = getRealFinancialData();

  const mentionedCategory = data.categories.find(cat => lower.includes(cat.name.toLowerCase()));
  if (mentionedCategory) {
    const cat = mentionedCategory;
    const emoji = cat.percentageUsed >= 100 ? '🔴' : cat.percentageUsed >= 85 ? '⚠️' : '✅';
    return `${emoji} **${cat.name} Budget**\n\n• Spent: ${formatCurrency(cat.spent)} of ${formatCurrency(cat.limit)}\n• Remaining: ${formatCurrency(cat.remaining)}\n• Usage: ${cat.percentageUsed}% — ${cat.status}\n\n💡 ${cat.percentageUsed >= 85
      ? `You're ${cat.status.toLowerCase()} in ${cat.name}. Consider reducing spending here for the rest of the month.`
      : `You're doing well in ${cat.name}. Keep monitoring to stay within your limit.`}`;
  }

  if (lower.includes('afford') || lower.includes('buy') || lower.includes('can i spend')) {
    const numbers = userMessage.match(/\d+/g);
    if (numbers) {
      const amount = parseInt(numbers[0]);
      if (amount <= data.totalRemaining) {
        const newRate = Math.round(((data.totalRemaining - amount) / data.monthlyIncome) * 100);
        return `✅ **Yes, you can afford ${formatCurrency(amount)}!**\n\n• Remaining after purchase: ${formatCurrency(data.totalRemaining - amount)}\n• New savings rate: ${newRate}%\n\n💡 As long as this is within your category budgets, you're good to go.`;
      } else {
        return `⚠️ **Tight Budget Warning**\n\nSpending ${formatCurrency(amount)} would exceed your remaining budget by ${formatCurrency(amount - data.totalRemaining)}.\n\n💡 Consider waiting until next month or reducing spending in other categories first.`;
      }
    }
  }

  if (lower.includes('health') || lower.includes('score') || lower.includes('status')) {
    const savingsScore = Math.min(30, (data.savingsRate / 20) * 30);
    const budgetAdherence = data.categories.reduce((s, c) => s + (c.percentageUsed <= 100 ? 30 / data.categories.length : 0), 0);
    const totalScore = Math.round(savingsScore + budgetAdherence + 20 + 10);
    const grade = totalScore >= 80 ? 'Excellent' : totalScore >= 60 ? 'Good' : 'Needs Improvement';
    return `📊 **Financial Health Report**\n\nScore: **${totalScore}/100** — ${grade}\n\n• Savings Rate: ${Math.round(savingsScore)}/30 pts\n• Budget Adherence: ${Math.round(budgetAdherence)}/30 pts\n• Bill Readiness: 20/20 pts\n• Trend Score: 10/20 pts\n\n${data.savingsRate >= 20 ? '✅ Healthy savings rate' : '🔧 Savings rate below 20% target'}\n${data.categories.filter(c => c.percentageUsed <= 60).length} categories on track`;
  }

  if (lower.includes('spent') || lower.includes('spending') || lower.includes('overview') || lower.includes('summary') || lower.includes('budget') || lower.includes('how much')) {
    return `📈 **Your Financial Overview**\n\n• Monthly Income: ${formatCurrency(data.monthlyIncome)}\n• Total Spent: ${formatCurrency(data.totalSpent)}\n• Remaining: ${formatCurrency(data.totalRemaining)}\n• Savings Rate: ${data.savingsRate}%\n\n**Category Breakdown:**\n${data.categories.map(c => `• ${c.name}: ${formatCurrency(c.spent)}/${formatCurrency(c.limit)} (${c.percentageUsed}%)`).join('\n')}\n\n💡 ${data.savingsRate >= 20 ? `Great job! You're saving ${data.savingsRate}% of your income.` : `Try to increase savings to at least 20% of income.`}`;
  }

  if (lower.includes('save') || lower.includes('saving') || lower.includes('tip')) {
    return `💰 **Savings Tips for You**\n\n1. Follow the 50/30/20 rule — 50% needs, 30% wants, 20% savings\n2. Automate your savings on payday\n3. Review subscriptions monthly and cancel unused ones\n4. Cook at home more — dining out adds up fast\n5. Track every expense for 30 days to spot patterns\n\nYour current savings rate is **${data.savingsRate}%**. ${data.savingsRate >= 20 ? '🎉 That\'s above the 20% target — great work!' : '📌 Try to reach the 20% target this month.'}`;
  }

  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    return `Hi ${data.userName}! 👋 I'm **FinBot**, your personal AI financial advisor.\n\nI can help you with:\n• Real-time budget & spending analysis\n• Category-wise breakdowns\n• Savings recommendations\n• Affordability checks\n• Financial health scores\n\nWhat would you like to explore today?`;
  }

  if (lower.includes('thank')) {
    return `You're welcome, ${data.userName}! 😊 Keep making smart financial decisions — every rupee saved counts. Feel free to ask me anything anytime!`;
  }

  return `I'm **FinBot**, your AI financial advisor. I have access to your real expense data!\n\nTry asking me:\n• "Show my spending overview"\n• "What's my financial health score?"\n• "Can I afford to spend ₹5,000?"\n• "Give me savings tips"\n• "How much have I spent on groceries?"\n\nI'm here to help you make smarter financial decisions! 💪`;
};

const QUICK_PROMPTS = [
  { icon: TrendingUp, label: 'Monthly Overview', msg: 'Show my spending overview', color: 'indigo' },
  { icon: Wallet, label: 'Savings Rate', msg: "What's my current savings rate?", color: 'emerald' },
  { icon: Activity, label: 'Affordability', msg: 'Can I afford to spend ₹5,000?', color: 'purple' },
  { icon: Heart, label: 'Health Score', msg: 'Show my financial health report', color: 'amber' },
];

const COLOR_MAP: Record<string, string> = {
  indigo: 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 border-indigo-100 dark:border-indigo-500/20',
  emerald: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 border-emerald-100 dark:border-emerald-500/20',
  purple: 'bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-500/20 border-purple-100 dark:border-purple-500/20',
  amber: 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-500/20 border-amber-100 dark:border-amber-500/20',
};

export function AIChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const data = getRealFinancialData();
    setMessages([
      {
        id: '1',
        role: 'assistant',
        content: `Hi ${data.userName}! 👋 I'm **FinBot**, your personal AI financial advisor.\n\nI have real-time access to your expense data. Ask me anything about your finances — budgets, spending patterns, savings tips, or affordability checks!\n\nHow can I help you today?`,
        timestamp: new Date(),
      },
    ]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (customMessage?: string) => {
    const messageContent = customMessage || input;
    if (!messageContent.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageContent,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    if (!customMessage) setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: getAIResponse(messageContent),
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 900 + Math.random() * 800);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    const data = getRealFinancialData();
    setMessages([{
      id: Date.now().toString(),
      role: 'assistant',
      content: `Chat cleared! Hi ${data.userName}! I'm ready to help. What would you like to know? 😊`,
      timestamp: new Date(),
    }]);
  };

  // Render markdown-like bold text
  const renderContent = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-bold">{part.slice(2, -2)}</strong>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <Fragment>
      <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
        {/* Header */}
        <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 px-4 sm:px-6 py-3.5 flex items-center justify-between shadow-sm flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md shadow-indigo-200 dark:shadow-indigo-900/50">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-white dark:border-gray-900 animate-pulse" />
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                FinBot
                <span className="px-1.5 py-0.5 text-[9px] font-bold bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-full uppercase tracking-wide">AI</span>
              </h1>
              <p className="text-xs text-emerald-500 font-medium">Online · Real-time data</p>
            </div>
          </div>
          <button
            onClick={handleClearChat}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear
          </button>
        </div>

        {/* Quick Prompts */}
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-100 dark:border-gray-800 px-4 py-2.5 flex-shrink-0">
          <div className="max-w-3xl mx-auto flex gap-2 overflow-x-auto pb-0.5 scrollbar-none">
            {QUICK_PROMPTS.map(({ icon: Icon, label, msg, color }) => (
              <button
                key={label}
                onClick={() => handleSend(msg)}
                disabled={isTyping}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all disabled:opacity-50 disabled:cursor-not-allowed ${COLOR_MAP[color]}`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 py-5 space-y-4">
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                style={{ animationDelay: `${index * 30}ms` }}
              >
                {/* Assistant Avatar */}
                {message.role === 'assistant' && (
                  <div className="w-8 h-8 flex-shrink-0 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-sm mt-1">
                    <Brain className="w-4 h-4 text-white" />
                  </div>
                )}

                {/* Bubble */}
                <div
                  className={`max-w-[82%] sm:max-w-[72%] rounded-2xl px-4 py-3 shadow-sm ${
                    message.role === 'user'
                      ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-tr-sm'
                      : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-tl-sm'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">
                    {message.role === 'assistant' ? renderContent(message.content) : message.content}
                  </p>
                  <p className={`text-[10px] mt-1.5 ${message.role === 'user' ? 'text-indigo-200' : 'text-gray-400 dark:text-gray-500'}`}>
                    {message.timestamp.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>

                {/* User Avatar */}
                {message.role === 'user' && (
                  <div className="w-8 h-8 flex-shrink-0 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-sm mt-1">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 flex-shrink-0 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-sm">
                  <Brain className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                  <div className="flex gap-1 items-center">
                    {[0, 150, 300].map(delay => (
                      <div
                        key={delay}
                        className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"
                        style={{ animationDelay: `${delay}ms` }}
                      />
                    ))}
                    <span className="ml-2 text-xs text-gray-400 dark:text-gray-500">FinBot is thinking...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Bar */}
        <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border-t border-gray-200 dark:border-gray-800 px-4 py-3 flex-shrink-0 shadow-lg">
          <div className="max-w-3xl mx-auto">
            <div className="flex gap-2 items-end">
              <div className="flex-1 relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask FinBot about your finances..."
                  className="w-full px-4 py-3 pr-10 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent outline-none transition-all"
                />
                <button className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 dark:text-gray-600 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">
                  <Mic className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || isTyping}
                className="w-11 h-11 flex-shrink-0 flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-md shadow-indigo-200 dark:shadow-indigo-900/50 transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-center gap-1.5 mt-2">
              <Sparkles className="w-3 h-3 text-indigo-400" />
              <p className="text-[10px] text-gray-400 dark:text-gray-600">
                FinBot uses your real expense data · For demo purposes only
              </p>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}
