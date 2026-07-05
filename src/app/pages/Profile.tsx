import { useState } from 'react';
import { Camera, Edit3, Save, LogOut, Bell, Shield, Globe, CreditCard, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router';

export function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; }
  });
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'security'>('profile');
  const [form, setForm] = useState({ name: user.name || '', email: user.email || '', mobile: user.mobileNumber || '', income: user.monthlyIncome || '' });

  const initials = (user.name || 'User').split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);

  const save = () => {
    const updated = { ...user, name: form.name, email: form.email, mobileNumber: form.mobile, monthlyIncome: Number(form.income) };
    setUser(updated);
    localStorage.setItem('user', JSON.stringify(updated));
    setIsEditing(false);
  };

  const logout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const inputClass = "w-full rounded-xl border bg-gray-50 dark:bg-slate-800 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none transition-all focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 border-gray-200 dark:border-slate-700 disabled:opacity-60 disabled:bg-gray-100 dark:disabled:bg-slate-900";

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6 page-enter">
      <div>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white">Account Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Manage your profile, preferences, and security.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Tabs */}
        <div className="w-full md:w-64 flex-shrink-0 flex md:flex-col gap-2 overflow-x-auto pb-2 md:pb-0">
          {[
            { id: 'profile', label: 'Profile', icon: Edit3 },
            { id: 'preferences', label: 'Preferences', icon: Globe },
            { id: 'security', label: 'Security', icon: Shield },
          ].map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id as any)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                activeTab === t.id
                  ? 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-gray-200'
              }`}>
              <t.icon size={18} /> {t.label}
            </button>
          ))}
          <div className="hidden md:block my-2 border-t border-gray-100 dark:border-slate-800" />
          <button onClick={logout} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors whitespace-nowrap">
            <LogOut size={18} /> Sign Out
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0 bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 p-6 sm:p-8 shadow-sm animate-fade-up">
          {activeTab === 'profile' && (
            <div className="space-y-8 animate-fade-in">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-black text-white shadow-xl"
                    style={{ background: 'linear-gradient(135deg, #10B981, #1E3A8A)' }}>
                    {initials}
                  </div>
                  <button className="absolute bottom-0 right-0 p-2 rounded-full bg-white dark:bg-slate-800 text-gray-700 dark:text-white shadow-lg border border-gray-100 dark:border-slate-700 hover:scale-105 transition-transform">
                    <Camera size={16} />
                  </button>
                </div>
                <div className="text-center sm:text-left">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user.name || 'User'}</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                </div>
                <div className="sm:ml-auto">
                  <button onClick={() => isEditing ? save() : setIsEditing(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:scale-105"
                    style={{ background: isEditing ? '#10B981' : 'linear-gradient(135deg, #1E3A8A, #4f46e5)' }}>
                    {isEditing ? <><Save size={16} /> Save Changes</> : <><Edit3 size={16} /> Edit Profile</>}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Full Name</label>
                  <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} disabled={!isEditing} className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Email Address</label>
                  <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} disabled={!isEditing} className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Mobile Number</label>
                  <input type="tel" value={form.mobile} onChange={e => setForm({ ...form, mobile: e.target.value })} disabled={!isEditing} className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Monthly Income (₹)</label>
                  <input type="number" value={form.income} onChange={e => setForm({ ...form, income: e.target.value })} disabled={!isEditing} className={inputClass} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-slate-800 pb-4">App Preferences</h2>
              
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-slate-800 flex items-center justify-center"><Globe size={18} className="text-gray-500" /></div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">Currency</p>
                    <p className="text-xs text-gray-500">Indian Rupee (INR - ₹)</p>
                  </div>
                </div>
                <button className="text-sm font-bold text-blue-600 hover:text-blue-700">Change</button>
              </div>

              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-slate-800 flex items-center justify-center"><Bell size={18} className="text-gray-500" /></div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">Push Notifications</p>
                    <p className="text-xs text-gray-500">Alerts for budget limits and AI insights</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-slate-800 pb-4">Security Settings</h2>
              
              <button className="w-full flex items-center justify-between p-4 rounded-2xl border border-gray-100 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-slate-700 flex items-center justify-center"><Shield size={18} className="text-gray-500 dark:text-gray-400" /></div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">Change Password</p>
                    <p className="text-xs text-gray-500">Update your account password</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-gray-400" />
              </button>
              
              <button className="w-full flex items-center justify-between p-4 rounded-2xl border border-gray-100 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-slate-700 flex items-center justify-center"><CreditCard size={18} className="text-gray-500 dark:text-gray-400" /></div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">Two-Factor Auth</p>
                    <p className="text-xs text-gray-500">Add an extra layer of security</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-gray-400" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
