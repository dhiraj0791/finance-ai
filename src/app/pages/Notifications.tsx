import { useState } from 'react';
import { Bell, ShieldAlert, Sparkles, TrendingUp, CheckCircle, Clock } from 'lucide-react';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'alert' | 'success' | 'info' | 'ai';
  time: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: '1', title: 'High Risk Alert', message: 'Entertainment spending has reached 90% of your monthly budget limit.', type: 'alert', time: '10 mins ago', read: false },
  { id: '2', title: 'AI Insight', message: 'You spent 15% less on food this week compared to last week. Great job!', type: 'ai', time: '2 hours ago', read: false },
  { id: '3', title: 'Savings Goal Update', message: 'You are on track to reach your "Vacation Trip" goal by August.', type: 'success', time: 'Yesterday', read: true },
  { id: '4', title: 'Monthly Report Ready', message: 'Your financial summary for May is ready to view.', type: 'info', time: 'May 1', read: true },
];

export function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'alert': return <ShieldAlert size={18} className="text-red-500" />;
      case 'success': return <CheckCircle size={18} className="text-emerald-500" />;
      case 'ai': return <Sparkles size={18} className="text-indigo-500" />;
      default: return <TrendingUp size={18} className="text-blue-500" />;
    }
  };

  const getBg = (type: string) => {
    switch (type) {
      case 'alert': return 'bg-red-50 dark:bg-red-500/10';
      case 'success': return 'bg-emerald-50 dark:bg-emerald-500/10';
      case 'ai': return 'bg-indigo-50 dark:bg-indigo-500/10';
      default: return 'bg-blue-50 dark:bg-blue-500/10';
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Bell size={16} className="text-amber-500" />
            <span className="text-xs font-black text-amber-500 uppercase tracking-widest">Updates</span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Notifications</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">You have {unreadCount} unread notifications.</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="px-4 py-2 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shadow-sm">
            Mark all as read
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 overflow-hidden shadow-sm">
        {notifications.length > 0 ? (
          <div className="divide-y divide-gray-100 dark:divide-slate-800">
            {notifications.map((n, i) => (
              <div key={n.id} className={`p-4 sm:p-6 flex gap-4 transition-colors hover:bg-gray-50 dark:hover:bg-slate-800/50 animate-fade-up ${!n.read ? 'bg-blue-50/30 dark:bg-slate-800/30' : ''}`} style={{ animationDelay: `${i * 50}ms` }}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${getBg(n.type)}`}>
                  {getIcon(n.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className={`text-sm font-bold truncate ${!n.read ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                      {n.title}
                    </h3>
                    <span className="text-[10px] font-medium text-gray-400 flex items-center gap-1 flex-shrink-0">
                      <Clock size={10} /> {n.time}
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed ${!n.read ? 'text-gray-700 dark:text-gray-400 font-medium' : 'text-gray-500 dark:text-gray-500'}`}>
                    {n.message}
                  </p>
                </div>
                {!n.read && (
                  <div className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-gray-50 dark:bg-slate-800 flex items-center justify-center mb-4">
              <Bell size={24} className="text-gray-300 dark:text-gray-600" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 font-medium">No notifications yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
