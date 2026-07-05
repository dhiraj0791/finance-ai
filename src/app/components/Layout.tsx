import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router';
import {
  LayoutDashboard, ArrowLeftRight, Tag, PiggyBank, Brain,
  Target, FileBarChart, Bell, User, LogOut, Menu, X,
  Sun, Moon, Search, ChevronDown, Sparkles, Settings,
  TrendingUp, ChevronRight
} from 'lucide-react';

const NAV = [
  { icon: LayoutDashboard, label: 'Dashboard',        to: '/' },
  { icon: ArrowLeftRight,  label: 'Transactions',     to: '/transactions' },
  { icon: Tag,             label: 'Categories',       to: '/categories' },
  { icon: PiggyBank,       label: 'Budget Planner',   to: '/budget-limit' },
  { icon: Brain,           label: 'AI Insights',      to: '/ai-insights' },
  { icon: Target,          label: 'Savings Goals',    to: '/savings-goals' },
  { icon: FileBarChart,    label: 'Reports',          to: '/reports' },
  { icon: Bell,            label: 'Notifications',    to: '/notifications' },
];

const BOTTOM_NAV = [
  { icon: User,    label: 'Profile',  to: '/profile' },
  { icon: Settings, label: 'Settings', to: '/settings' },
];

function useDark() {
  const [dark, setDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('theme') === 'dark' ||
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);
  return [dark, setDark] as const;
}

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [dark, setDark] = useDark();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const [search, setSearch] = useState('');

  const user = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } })();
  const initials = (user.name || 'U').split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('user') || 'null');
    if (!u) navigate('/login');
  }, [navigate]);

  useEffect(() => setMobileOpen(false), [location]);

  const logout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-gray-100 dark:border-slate-800 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center shadow-md"
          style={{ background: 'linear-gradient(135deg, #10B981, #1E3A8A)' }}>
          <Sparkles size={18} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <span className="text-lg font-black text-gray-900 dark:text-white">Finn<span style={{ color: '#10B981' }}>AI</span></span>
            <p className="text-[9px] font-bold tracking-widest uppercase text-gray-400">Finance Manager</p>
          </div>
        )}
      </div>

      {/* Main Nav */}
      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        {!collapsed && <p className="text-[9px] font-black tracking-widest uppercase text-gray-400 px-3 mb-2">Main Menu</p>}
        {NAV.map(({ icon: Icon, label, to }) => (
          <NavLink key={to} to={to} end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 group relative ${
                isActive
                  ? 'text-white shadow-md'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800'
              } ${collapsed ? 'justify-center' : ''}`
            }
            style={({ isActive }) => isActive ? { background: 'linear-gradient(135deg, #1E3A8A, #4f46e5)' } : {}}>
            {({ isActive }) => (
              <>
                <Icon size={18} className={`flex-shrink-0 ${isActive ? 'text-white' : 'group-hover:scale-105 transition-transform'}`} />
                {!collapsed && <span>{label}</span>}
                {!collapsed && isActive && <ChevronRight size={14} className="ml-auto text-white/60" />}
                {collapsed && (
                  <div className="absolute left-full ml-3 px-2 py-1 rounded-lg bg-gray-900 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-xl">
                    {label}
                  </div>
                )}
              </>
            )}
          </NavLink>
        ))}

        <div className="my-3 border-t border-gray-100 dark:border-slate-800" />
        {!collapsed && <p className="text-[9px] font-black tracking-widest uppercase text-gray-400 px-3 mb-2">Account</p>}
        {BOTTOM_NAV.map(({ icon: Icon, label, to }) => (
          <NavLink key={label} to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all group ${
                isActive ? 'text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800'
              } ${collapsed ? 'justify-center' : ''}`
            }
            style={({ isActive }) => isActive ? { background: 'linear-gradient(135deg, #1E3A8A, #4f46e5)' } : {}}>
            <Icon size={18} className="flex-shrink-0 group-hover:scale-105 transition-transform" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User card */}
      {!collapsed && (
        <div className="p-3 border-t border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-slate-800/60">
            <div className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-black text-white"
              style={{ background: 'linear-gradient(135deg, #10B981, #1E3A8A)' }}>
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{user.name || 'User'}</p>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">{user.email || ''}</p>
            </div>
            <button onClick={logout} className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10">
              <LogOut size={14} />
            </button>
          </div>
        </div>
      )}
      {collapsed && (
        <div className="p-3 border-t border-gray-100 dark:border-slate-800 flex justify-center">
          <button onClick={logout} className="p-2.5 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
            <LogOut size={16} />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-950 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex flex-col bg-white dark:bg-slate-900 border-r border-gray-100 dark:border-slate-800 sidebar-transition flex-shrink-0 ${collapsed ? 'w-[68px]' : 'w-[240px]'}`}>
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-[240px] bg-white dark:bg-slate-900 shadow-2xl flex flex-col animate-slide-left">
            <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500">
              <X size={18} />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Nav */}
        <header className="bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800 px-4 sm:px-6 py-3 flex items-center gap-4 flex-shrink-0 shadow-sm">
          <div className="flex items-center gap-2">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 transition-colors">
              <Menu size={20} />
            </button>
            <button onClick={() => setCollapsed(c => !c)} className="hidden lg:flex p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 transition-colors">
              <Menu size={20} />
            </button>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-sm relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search transactions, reports..." value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all" />
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {/* AI Insight badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
              style={{ background: '#10B98115', color: '#10B981', border: '1px solid #10B98125' }}>
              <TrendingUp size={12} />
              <span>+12.5% savings</span>
            </div>

            {/* Notifications */}
            <NavLink to="/notifications" className="relative p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 dark:text-gray-400 transition-colors">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
            </NavLink>

            {/* Dark toggle */}
            <button onClick={() => setDark(d => !d)}
              className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 dark:text-gray-400 transition-colors">
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* User dropdown */}
            <div className="relative">
              <button onClick={() => setUserDropdown(d => !d)}
                className="flex items-center gap-2 p-1.5 pr-3 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #10B981, #1E3A8A)' }}>
                  {initials}
                </div>
                <span className="hidden sm:block text-sm font-semibold text-gray-700 dark:text-gray-300">{(user.name || 'User').split(' ')[0]}</span>
                <ChevronDown size={14} className="text-gray-400" />
              </button>
              {userDropdown && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-700 py-2 z-50 animate-scale-in">
                  <div className="px-4 py-2 border-b border-gray-100 dark:border-slate-700 mb-1">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{user.name || 'User'}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                  {[
                    { icon: User, label: 'My Profile', action: () => { navigate('/profile'); setUserDropdown(false); } },
                    { icon: Settings, label: 'Settings', action: () => { navigate('/settings'); setUserDropdown(false); } },
                    { icon: LogOut, label: 'Logout', action: logout, danger: true },
                  ].map(item => (
                    <button key={item.label} onClick={item.action}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-gray-50 dark:hover:bg-slate-700 ${item.danger ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10' : 'text-gray-700 dark:text-gray-300'}`}>
                      <item.icon size={15} />{item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
