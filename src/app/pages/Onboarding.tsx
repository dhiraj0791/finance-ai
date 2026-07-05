import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRight, BarChart2, Brain, Target, Zap } from 'lucide-react';

const SLIDES = [
  {
    icon: Brain,
    color: '#10B981',
    gradient: 'from-emerald-500 to-teal-600',
    tag: '01 — AI Classification',
    title: 'Smart Expense\nClassification',
    description: 'Our AI automatically categorizes every transaction — Food, Transport, Shopping, Healthcare, and more — with over 95% accuracy.',
    stat: '95%', statLabel: 'Accuracy Rate',
  },
  {
    icon: BarChart2,
    color: '#6366f1',
    gradient: 'from-indigo-500 to-purple-600',
    tag: '02 — Budget Intelligence',
    title: 'Predict Your\nFuture Budget',
    description: 'Machine learning models analyze your spending patterns and accurately forecast your monthly budget needs before the month begins.',
    stat: '3x', statLabel: 'Faster Planning',
  },
  {
    icon: Zap,
    color: '#f59e0b',
    gradient: 'from-amber-400 to-orange-500',
    tag: '03 — Financial Insights',
    title: 'Real-time AI\nFinancial Insights',
    description: 'Get personalized recommendations, overspending alerts, and actionable tips to grow your wealth — generated fresh every day.',
    stat: '24/7', statLabel: 'Live Monitoring',
  },
  {
    icon: Target,
    color: '#1E3A8A',
    gradient: 'from-blue-600 to-indigo-700',
    tag: '04 — Savings Goals',
    title: 'Achieve Your\nSavings Goals',
    description: 'Set targets, track progress, and let AI predict your achievement date. From emergency funds to vacation plans — all in one place.',
    stat: '2.4x', statLabel: 'Higher Savings',
  },
];

export function Onboarding() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);

  const goTo = (idx: number) => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => { setCurrent(idx); setAnimating(false); }, 200);
  };

  const next = () => {
    if (current < SLIDES.length - 1) goTo(current + 1);
    else finish();
  };

  const finish = () => {
    localStorage.setItem('onboarding_seen', '1');
    navigate('/login');
  };

  const slide = SLIDES[current];
  const Icon = slide.icon;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(160deg, #0f172a 0%, #1e293b 100%)' }}>
      
      {/* Skip */}
      <div className="flex justify-end p-6">
        <button onClick={finish} className="text-sm font-semibold px-4 py-2 rounded-xl transition-all hover:bg-white/10"
          style={{ color: 'rgba(255,255,255,0.5)' }}>
          Skip
        </button>
      </div>

      {/* Content */}
      <div className={`flex-1 flex flex-col items-center justify-center px-8 pb-8 transition-opacity duration-200 ${animating ? 'opacity-0' : 'opacity-100'}`}>
        
        {/* Icon Card */}
        <div className="relative mb-10">
          <div className={`w-32 h-32 rounded-3xl bg-gradient-to-br ${slide.gradient} flex items-center justify-center shadow-2xl animate-scale-in`}
            style={{ boxShadow: `0 25px 60px ${slide.color}40` }}>
            <Icon size={56} className="text-white" />
          </div>
          {/* Decorative rings */}
          <div className="absolute inset-0 rounded-3xl border-2 border-white/10 scale-110 animate-pulse-beat" />
          <div className="absolute inset-0 rounded-3xl border border-white/5 scale-125" />
        </div>

        <p className="text-xs font-bold tracking-[0.3em] uppercase mb-4 animate-fade-up" style={{ color: slide.color }}>
          {slide.tag}
        </p>

        <h2 className="text-3xl sm:text-4xl font-black text-white text-center leading-tight mb-5 animate-fade-up delay-100"
          style={{ whiteSpace: 'pre-line' }}>
          {slide.title}
        </h2>

        <p className="text-center text-sm sm:text-base leading-relaxed max-w-sm animate-fade-up delay-200"
          style={{ color: 'rgba(255,255,255,0.55)' }}>
          {slide.description}
        </p>

        {/* Stat chip */}
        <div className="mt-8 animate-fade-up delay-300 flex items-center gap-3 px-6 py-3 rounded-2xl"
          style={{ background: `${slide.color}20`, border: `1px solid ${slide.color}40` }}>
          <span className="text-3xl font-black" style={{ color: slide.color }}>{slide.stat}</span>
          <span className="text-sm font-medium text-white/60">{slide.statLabel}</span>
        </div>
      </div>

      {/* Bottom */}
      <div className="px-8 pb-10 flex flex-col items-center gap-6">
        {/* Dots */}
        <div className="flex gap-2">
          {SLIDES.map((_, i) => (
            <button key={i} onClick={() => goTo(i)}
              className="rounded-full transition-all duration-300"
              style={{
                width: i === current ? '28px' : '8px', height: '8px',
                background: i === current ? slide.color : 'rgba(255,255,255,0.2)'
              }} />
          ))}
        </div>

        {/* Next Button */}
        <button onClick={next}
          className={`w-full max-w-sm py-4 rounded-2xl font-bold text-white text-base flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl bg-gradient-to-r ${slide.gradient}`}
          style={{ boxShadow: `0 12px 32px ${slide.color}40` }}>
          {current === SLIDES.length - 1 ? 'Get Started' : 'Next'}
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
