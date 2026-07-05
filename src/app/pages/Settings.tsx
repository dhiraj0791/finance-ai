import { useState } from 'react';
import { 
  Bell, Moon, Globe, Shield, CreditCard, 
  Download, Trash2, ChevronRight, Check
} from 'lucide-react';

export function Settings() {
  const [notifications, setNotifications] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(false);
  const [currency, setCurrency] = useState('INR');
  const [language, setLanguage] = useState('English');

  const [dark, setDark] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
           document.documentElement.classList.contains('dark');
  });

  const handleThemeToggle = () => {
    const newDark = !dark;
    setDark(newDark);
    document.documentElement.classList.toggle('dark', newDark);
    localStorage.setItem('theme', newDark ? 'dark' : 'light');
  };

  const SETTING_SECTIONS = [
    {
      title: 'Preferences',
      items: [
        {
          id: 'theme',
          icon: Moon,
          label: 'Dark Mode',
          description: 'Toggle dark mode appearance',
          type: 'toggle',
          state: dark,
          action: handleThemeToggle
        },
        {
          id: 'language',
          icon: Globe,
          label: 'Language',
          description: 'Change app language',
          type: 'select',
          value: language,
          options: ['English', 'Spanish', 'French', 'Hindi'],
          onChange: (e: any) => setLanguage(e.target.value)
        },
        {
          id: 'currency',
          icon: CreditCard,
          label: 'Default Currency',
          description: 'Base currency for reports',
          type: 'select',
          value: currency,
          options: ['INR', 'USD', 'EUR', 'GBP'],
          onChange: (e: any) => setCurrency(e.target.value)
        }
      ]
    },
    {
      title: 'Notifications',
      items: [
        {
          id: 'push',
          icon: Bell,
          label: 'Push Notifications',
          description: 'Receive alerts for budget limits',
          type: 'toggle',
          state: notifications,
          action: () => setNotifications(!notifications)
        },
        {
          id: 'email',
          icon: Shield,
          label: 'Email Summaries',
          description: 'Weekly financial summary emails',
          type: 'toggle',
          state: emailAlerts,
          action: () => setEmailAlerts(!emailAlerts)
        }
      ]
    },
    {
      title: 'Data & Privacy',
      items: [
        {
          id: 'export',
          icon: Download,
          label: 'Export Data',
          description: 'Download all transactions as CSV',
          type: 'button',
          buttonText: 'Export',
          action: () => alert('Exporting data...')
        },
        {
          id: 'delete',
          icon: Trash2,
          label: 'Delete Account',
          description: 'Permanently remove all data',
          type: 'button',
          buttonText: 'Delete',
          danger: true,
          action: () => {
            if (confirm('Are you sure you want to delete your account? This cannot be undone.')) {
              alert('Account deletion requested.');
            }
          }
        }
      ]
    }
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <div className="animate-fade-up">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your app preferences and account settings</p>
      </div>

      <div className="space-y-8 animate-fade-up delay-100">
        {SETTING_SECTIONS.map((section, idx) => (
          <div key={section.title} className="space-y-4" style={{ animationDelay: `${(idx + 1) * 100}ms` }}>
            <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider pl-1">
              {section.title}
            </h3>
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 overflow-hidden shadow-sm">
              {section.items.map((item, index) => (
                <div key={item.id} 
                  className={`flex items-center justify-between p-4 sm:p-5 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors
                    ${index !== section.items.length - 1 ? 'border-b border-gray-100 dark:border-slate-800' : ''}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700">
                      <item.icon size={18} className={item.danger ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{item.label}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.description}</p>
                    </div>
                  </div>

                  {item.type === 'toggle' && (
                    <button 
                      onClick={item.action}
                      className={`relative w-11 h-6 rounded-full transition-colors duration-300 focus:outline-none ${item.state ? 'bg-emerald-500' : 'bg-gray-200 dark:bg-slate-700'}`}>
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform duration-300 shadow-sm ${item.state ? 'left-6' : 'left-1'}`} />
                    </button>
                  )}

                  {item.type === 'select' && (
                    <div className="relative">
                      <select 
                        value={item.value} 
                        onChange={item.onChange}
                        className="appearance-none bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white text-sm font-bold rounded-xl pl-4 pr-10 py-2 outline-none focus:ring-2 focus:ring-blue-500/30 transition-all cursor-pointer">
                        {item.options?.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                      <ChevronRight size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none rotate-90" />
                    </div>
                  )}

                  {item.type === 'button' && (
                    <button 
                      onClick={item.action}
                      className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                        item.danger 
                          ? 'bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-500/10 dark:hover:bg-red-500/20 dark:text-red-500' 
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-gray-300'
                      }`}>
                      {item.buttonText}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
