import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

export function SplashScreen() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(interval); return 100; }
        return p + 2;
      });
    }, 30);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress >= 100) {
      setTimeout(() => setFadeOut(true), 300);
      setTimeout(() => {
        const seen = localStorage.getItem('onboarding_seen');
        navigate(seen ? '/login' : '/onboarding');
      }, 800);
    }
  }, [progress, navigate]);

  return (
    <div className={`fixed inset-0 flex flex-col items-center justify-center transition-opacity duration-500 ${fadeOut ? 'opacity-0' : 'opacity-100'}`}
      style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #0f172a 100%)' }}>
      
      {/* Background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <div key={i} className="absolute rounded-full opacity-10 animate-float"
            style={{
              width: `${Math.random() * 80 + 20}px`, height: `${Math.random() * 80 + 20}px`,
              left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
              background: i % 2 === 0 ? '#10B981' : '#6366f1',
              animationDelay: `${i * 0.3}s`, animationDuration: `${3 + i * 0.5}s`
            }} />
        ))}
      </div>

      {/* Logo */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="animate-scale-in mb-6">
          <div className="w-24 h-24 rounded-3xl flex items-center justify-center shadow-2xl animate-pulse-beat"
            style={{ background: 'linear-gradient(135deg, #10B981, #1E3A8A)' }}>
            <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
              <circle cx="26" cy="26" r="20" stroke="white" strokeWidth="2.5" strokeDasharray="6 3" className="animate-spin-slow" />
              <path d="M18 26h16M26 18v16" stroke="white" strokeWidth="3" strokeLinecap="round" />
              <circle cx="26" cy="26" r="5" fill="white" />
            </svg>
          </div>
        </div>

        <div className="animate-fade-up delay-200 text-center">
          <h1 className="text-4xl font-black text-white tracking-tight mb-1">
            Finn<span style={{ color: '#10B981' }}>AI</span>
          </h1>
          <p className="text-sm font-medium tracking-[0.25em] uppercase" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Smart Finance Manager
          </p>
        </div>

        <div className="animate-fade-up delay-400 mt-14 w-64">
          <div className="flex justify-between text-xs mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>
            <span>Loading AI Engine...</span><span>{progress}%</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
            <div className="h-full rounded-full transition-all duration-100"
              style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #10B981, #6366f1)' }} />
          </div>
          <div className="flex justify-center gap-6 mt-8 animate-fade-up delay-500">
            {['AI Powered', 'Secure', 'Real-time'].map(tag => (
              <div key={tag} className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#10B981' }} />
                <span className="text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>{tag}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
