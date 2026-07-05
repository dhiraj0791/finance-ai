import { useState, useRef, useEffect, Fragment } from 'react';
import { Send, Brain, User, Sparkles, X, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router';

// Reusing some logic from AIChat
const getRealFinancialData = (): any => {
  const storedUser = localStorage.getItem('user');
  const storedExpenses = localStorage.getItem('expenses');
  const storedCategories = localStorage.getItem('categories');
  const storedBudgets = localStorage.getItem('budgets');

  const user = storedUser ? JSON.parse(storedUser) : { name: 'User', monthlyIncome: 75000 };
  const expenses: any[] = storedExpenses ? JSON.parse(storedExpenses) : [];
  const categories: string[] = storedCategories
    ? JSON.parse(storedCategories)
    : ['Groceries', 'Transportation', 'Entertainment', 'Shopping'];
  const budgets: any[] = storedBudgets ? JSON.parse(storedBudgets) : [];

  const monthlyIncome = user.monthlyIncome || 75000;
  const totalSpent = expenses.reduce((sum: number, exp: any) => sum + exp.amount, 0);
  const totalRemaining = monthlyIncome - totalSpent;
  const savingsRate = Math.max(0, Math.round((totalRemaining / monthlyIncome) * 100));

  const categoryData = categories.map((categoryName: string) => {
    const categoryExpenses = expenses.filter((exp: any) => exp.category === categoryName);
    const spent = categoryExpenses.reduce((sum: number, exp: any) => sum + exp.amount, 0);
    const budgetObj = budgets.find((b: any) => b.category === categoryName);
    const limit = budgetObj ? budgetObj.limit : 5000;
    const remaining = Math.max(0, limit - spent);
    const percentageUsed = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    let status = 'On Track';
    if (percentageUsed >= 100) status = 'Exceeded';
    else if (percentageUsed >= 85) status = 'Approaching Limit';
    else if (percentageUsed >= 60) status = 'Near Limit';
    return { name: categoryName, limit, spent, remaining, percentageUsed, status };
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

  const mentionedCategory = data.categories.find((cat: any) => lower.includes(cat.name.toLowerCase()));
  if (mentionedCategory) {
    const cat = mentionedCategory;
    const emoji = cat.percentageUsed >= 100 ? '🔴' : cat.percentageUsed >= 85 ? '⚠️' : '✅';
    return `${emoji} **${cat.name} Budget**\nSpent: ${formatCurrency(cat.spent)} of ${formatCurrency(cat.limit)}\nRemaining: ${formatCurrency(cat.remaining)}`;
  }

  if (lower.includes('afford') || lower.includes('buy')) {
    const numbers = userMessage.match(/\d+/g);
    if (numbers) {
      const amount = parseInt(numbers[0]);
      if (amount <= data.totalRemaining) {
        return `✅ **Yes, you can afford ${formatCurrency(amount)}!**\nRemaining after purchase: ${formatCurrency(data.totalRemaining - amount)}`;
      } else {
        return `⚠️ **Tight Budget Warning**\nSpending ${formatCurrency(amount)} exceeds your budget by ${formatCurrency(amount - data.totalRemaining)}.`;
      }
    }
  }

  if (lower.includes('health') || lower.includes('score')) {
    return `📊 **Financial Health**\nSavings Rate: ${data.savingsRate}%\n${data.savingsRate >= 20 ? '✅ Healthy' : '🔧 Needs Improvement'}`;
  }

  if (lower.includes('spent') || lower.includes('overview') || lower.includes('summary')) {
    return `📈 **Overview**\nTotal Spent: ${formatCurrency(data.totalSpent)}\nRemaining: ${formatCurrency(data.totalRemaining)}\nSavings Rate: ${data.savingsRate}%`;
  }

  return `I'm **FinBot**. I can answer quick questions about your budget, spending, and affordability!`;
};

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const data = getRealFinancialData();
      setMessages([
        {
          id: '1',
          role: 'assistant',
          content: `Hi ${data.userName}! 👋 I'm **FinBot**.\n\nAsk me anything about your budget or spending!`,
          timestamp: new Date(),
        },
      ]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = () => {
    if (!input.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: getAIResponse(userMessage.content),
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 800 + Math.random() * 500);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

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
    <div className="relative z-50">
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-[340px] h-[480px] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl flex flex-col border border-gray-200 dark:border-slate-800 animate-fade-down origin-top-right">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-t-2xl flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2">
              <Brain size={20} />
              <div>
                <h3 className="font-bold text-sm">FinBot AI</h3>
                <p className="text-[10px] text-indigo-100">Online</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/ai-chat')} className="text-white/80 hover:text-white p-1 transition-colors" title="Expand to full page">
                <Sparkles size={14} />
              </button>
              <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white p-1 transition-colors">
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-slate-950">
            {messages.map((msg, i) => (
              <div key={msg.id} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center flex-shrink-0 mt-1">
                    <Brain size={12} className="text-indigo-600 dark:text-indigo-400" />
                  </div>
                )}
                <div className={`max-w-[80%] rounded-xl px-3 py-2 text-sm shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-indigo-600 text-white rounded-tr-sm' 
                    : 'bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 text-gray-800 dark:text-gray-200 rounded-tl-sm'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.role === 'assistant' ? renderContent(msg.content) : msg.content}</p>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex gap-2 justify-start">
                <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center flex-shrink-0 mt-1">
                  <Brain size={12} className="text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl rounded-tl-sm px-3 py-2 shadow-sm flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-b-2xl">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about finances..."
                className="flex-1 bg-gray-100 dark:bg-slate-800 border-none rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="w-9 h-9 flex items-center justify-center bg-indigo-600 text-white rounded-xl shadow-md disabled:opacity-50 transition-colors hover:bg-indigo-700"
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="animate-fade-up delay-100 flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-white text-sm shadow-lg transition-all hover:scale-[1.03] active:scale-[0.97] bg-gradient-to-br from-indigo-500 to-purple-600"
      >
        <Brain size={16} /> AI Chat
      </button>
    </div>
  );
}
