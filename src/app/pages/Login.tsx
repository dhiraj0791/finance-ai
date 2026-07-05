import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Eye, EyeOff, Mail, Lock, Phone, User, ArrowRight, RefreshCcw, Sparkles, CheckCircle } from 'lucide-react';

type Mode = 'signin' | 'signup' | 'reset' | 'otp';

const FEATURES = [
  { icon: '🤖', text: 'AI-powered expense classification' },
  { icon: '📊', text: 'Real-time budget predictions' },
  { icon: '🎯', text: 'Personalised savings goals' },
  { icon: '🔔', text: 'Smart overspending alerts' },
];

const getPasswordStrength = (pw: string) => {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['', '#ef4444', '#f59e0b', '#3b82f6', '#10B981'];
  return { score, label: labels[score], color: colors[score] };
};

export function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('signin');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '', mobile: '' });

  const pwStrength = getPasswordStrength(formData.password);

  const handleOtpChange = (i: number, val: string) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp]; next[i] = val;
    setOtp(next);
    if (val && i < 5) (document.getElementById(`otp-${i + 1}`) as HTMLInputElement)?.focus();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    setLoading(false);

    if (mode === 'reset') { setMessage('OTP sent! Check your email.'); setMode('otp'); return; }
    if (mode === 'otp') { setMessage('Password reset successful!'); setMode('signin'); return; }
    if (mode === 'signup') {
      if (!otpSent) { setOtpSent(true); setMessage('OTP sent to your mobile number.'); return; }
      if (formData.password !== formData.confirmPassword) { setMessage('Passwords do not match.'); return; }
    }
    localStorage.setItem('user', JSON.stringify({ id: '1', name: formData.name || 'User', email: formData.email, monthlyIncome: 100000, mobileNumber: formData.mobile }));
    navigate('/');
  };

  const googleSignIn = () => {
    localStorage.setItem('user', JSON.stringify({ id: 'g1', name: 'Google User', email: 'googleuser@example.com', monthlyIncome: 100000 }));
    navigate('/');
  };

  const inp = "w-full rounded-xl border bg-gray-50 dark:bg-slate-900 px-4 py-3.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none transition-all focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 border-gray-200 dark:border-slate-700";

  return (
    <div className="min-h-screen flex bg-white dark:bg-slate-950">
      {/* Left Branding Panel */}
      <div className="hidden lg:flex lg:w-[52%] relative flex-col p-12 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #312e81 100%)' }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute w-96 h-96 rounded-full opacity-20 -top-20 -left-20" style={{ background: 'radial-gradient(circle, #10B981, transparent)' }} />
          <div className="absolute w-80 h-80 rounded-full opacity-15 bottom-10 right-10" style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />
        </div>

        <div className="relative z-10 flex items-center gap-3 mb-16">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10B981, #6366f1)' }}>
            <Sparkles size={20} className="text-white" />
          </div>
          <span className="text-2xl font-black text-white">Finn<span style={{ color: '#10B981' }}>AI</span></span>
        </div>

        <div className="relative z-10 flex-1 flex flex-col justify-center">
          <p className="text-xs font-bold tracking-[0.3em] uppercase mb-4" style={{ color: '#10B981' }}>
            AI-Powered Finance
          </p>
          <h2 className="text-5xl font-black text-white leading-tight mb-6">
            Take control of<br />your <span style={{ color: '#10B981' }}>money</span>
          </h2>
          <p className="text-base leading-relaxed mb-10" style={{ color: 'rgba(255,255,255,0.55)' }}>
            Join thousands using AI to manage budgets, track expenses, and achieve financial freedom.
          </p>
          <div className="space-y-4">
            {FEATURES.map(f => (
              <div key={f.text} className="flex items-center gap-3">
                <span className="text-xl">{f.icon}</span>
                <span className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.75)' }}>{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Mock card */}
        <div className="relative z-10 mt-12 rounded-2xl p-5 glass-dark">
          <div className="flex justify-between items-start mb-5">
            <div>
              <p className="text-xs text-white/40 mb-1">Total Balance</p>
              <p className="text-2xl font-black text-white">₹1,24,580</p>
            </div>
            <div className="text-xs font-bold px-2 py-1 rounded-lg" style={{ background: '#10B98120', color: '#10B981' }}>+12.5%</div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[['Income', '₹85,000', '#10B981'], ['Expenses', '₹42,300', '#ef4444'], ['Savings', '₹42,700', '#6366f1']].map(([l, v, c]) => (
              <div key={l} className="rounded-xl p-3 text-center" style={{ background: 'rgba(255,255,255,0.05)' }}>
                <p className="text-xs text-white/40 mb-1">{l}</p>
                <p className="text-sm font-bold" style={{ color: c as string }}>{v}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Auth Panel */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 sm:px-10 lg:px-16 xl:px-20">
        <div className="max-w-md w-full mx-auto">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10B981, #1e3a8a)' }}>
              <Sparkles size={18} className="text-white" />
            </div>
            <span className="text-xl font-black text-gray-900 dark:text-white">Finn<span style={{ color: '#10B981' }}>AI</span></span>
          </div>

          <div className="mb-8 animate-fade-up">
            <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-2">
              {mode === 'signup' ? 'Create account' : mode === 'reset' ? 'Reset password' : mode === 'otp' ? 'Enter OTP' : 'Welcome back'}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {mode === 'signup' ? 'Start your financial journey today.' : mode === 'reset' ? 'Enter your email and we\'ll send an OTP.' : mode === 'otp' ? 'Enter the 6-digit code sent to your email.' : 'Sign in to your account.'}
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4 animate-fade-up delay-100">
            {mode === 'signup' && (
              <div className="relative">
                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="Full Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className={inp + ' pl-10'} required />
              </div>
            )}
            {mode === 'signup' && (
              <div className="relative">
                <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="tel" placeholder="Mobile Number" value={formData.mobile} onChange={e => setFormData({ ...formData, mobile: e.target.value })}
                  className={inp + ' pl-10'} required />
              </div>
            )}
            {mode !== 'otp' && (
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="email" placeholder="Email Address" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className={inp + ' pl-10'} required />
              </div>
            )}
            {(mode === 'signin' || mode === 'signup') && (
              <div>
                {mode === 'signin' && (
                  <div className="flex justify-between mb-1">
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Password</span>
                    <button type="button" onClick={() => setMode('reset')} className="text-xs font-bold" style={{ color: '#1E3A8A' }}>Forgot password?</button>
                  </div>
                )}
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type={showPass ? 'text' : 'password'} placeholder="Password" value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                    className={inp + ' pl-10 pr-10'} required />
                  <button type="button" onClick={() => setShowPass(p => !p)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {mode === 'signup' && formData.password && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1,2,3,4].map(s => (
                        <div key={s} className="h-1 flex-1 rounded-full transition-all duration-300"
                          style={{ background: s <= pwStrength.score ? pwStrength.color : '#e5e7eb' }} />
                      ))}
                    </div>
                    <p className="text-xs font-semibold" style={{ color: pwStrength.color }}>{pwStrength.label}</p>
                  </div>
                )}
              </div>
            )}
            {mode === 'signup' && (
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={showPass ? 'text' : 'password'} placeholder="Confirm Password" value={formData.confirmPassword}
                  onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className={inp + ' pl-10'} required />
              </div>
            )}
            {mode === 'otp' && (
              <div className="flex gap-2 justify-center my-4">
                {otp.map((v, i) => (
                  <input key={i} id={`otp-${i}`} type="text" inputMode="numeric" maxLength={1} value={v}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    className="w-12 h-14 text-center text-xl font-bold rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all" />
                ))}
              </div>
            )}

            {mode === 'signin' && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded accent-blue-600" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Remember me</span>
              </label>
            )}

            {message && (
              <div className="flex items-center gap-2 rounded-xl p-3 text-sm font-medium"
                style={{ background: '#10B98115', color: '#10B981', border: '1px solid #10B98130' }}>
                <CheckCircle size={16} />{message}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-4 rounded-xl font-bold text-white text-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg, #1E3A8A, #4f46e5)', boxShadow: '0 8px 24px rgba(30,58,138,0.35)' }}>
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>
                {mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Create Account' : mode === 'reset' ? 'Send OTP' : 'Verify OTP'}
                <ArrowRight size={16} />
              </>}
            </button>
          </form>

          {mode !== 'otp' && mode !== 'reset' && (
            <>
              <div className="flex items-center gap-3 my-5">
                <div className="h-px flex-1 bg-gray-200 dark:bg-slate-700" />
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">or</span>
                <div className="h-px flex-1 bg-gray-200 dark:bg-slate-700" />
              </div>
              <button onClick={googleSignIn}
                className="w-full py-3.5 rounded-xl border font-semibold text-sm flex items-center justify-center gap-3 transition-all hover:bg-gray-50 dark:hover:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-200">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
                  <path d="M21.35 11.1H12v2.8h5.65c-.25 1.4-1.4 4.1-5.65 4.1-3.4 0-6.2-2.8-6.2-6.2 0-3.4 2.8-6.2 6.2-6.2 2.2 0 3.6.9 4.4 1.7l1.9-1.9C17.55 3.9 15.05 2.4 12 2.4 6.8 2.4 2.5 6.7 2.5 11.9s4.3 9.5 9.5 9.5c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1-.2-1.2Z" fill="#4285F4" />
                  <path d="M5.1 7.7 7.2 9.4C7.8 8.4 9.8 6.2 12 6.2c1.8 0 3 .7 3.7 1.3l2.7-2.8C16.2 2.9 14.2 2 12 2 8.4 2 5.3 4.1 3.8 7.7Z" fill="#34A853" />
                  <path d="M12 21.5c2.6 0 4.8-.9 6.5-2.4l-3-2.3c-.8.6-1.9 1.2-3.5 1.2-3 0-5.4-2-6.3-4.7L3.9 14c1.3 2.6 3.6 4.5 7.9 4.5Z" fill="#FBBC05" />
                  <path d="M21.35 11.1H12v2.8h5.65c-.25 1.4-1.4 4.1-5.65 4.1-3.4 0-6.2-2.8-6.2-6.2 0-.4.1-.8.1-1.2L5.1 7.7Z" fill="#EA4335" />
                </svg>
                Continue with Google
              </button>

              <p className="text-center text-sm mt-6 text-gray-500 dark:text-gray-400">
                {mode === 'signup' ? 'Already have an account? ' : 'Don\'t have an account? '}
                <button onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setMessage(''); }}
                  className="font-bold" style={{ color: '#1E3A8A' }}>
                  {mode === 'signup' ? 'Sign In' : 'Sign Up'}
                </button>
              </p>
            </>
          )}

          {mode === 'reset' && (
            <button onClick={() => setMode('signin')} className="flex items-center gap-1.5 mt-4 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
              <RefreshCcw size={14} /> Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
