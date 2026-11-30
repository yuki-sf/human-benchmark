import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, BarChart3, Brain, Check, Clock3, Eye, Hash, Keyboard, MemoryStick, Moon, Search, Sun, Target, Trophy, Type, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { getScores } from '@/lib/scoreStorage';
import BenchmarkChart from '@/components/BenchmarkChart';
import { applyTheme } from '@/lib/theme';

const tests = [
  { id: 'reaction-time', title: 'Reaction time', description: 'How fast can you react to a signal?', icon: Zap, color: 'amber', scoreKey: 'reactionTime', category: 'Speed', duration: '1 min', unit: 'ms' },
  { id: 'visual-memory', title: 'Visual memory', description: 'Remember the pattern as it grows.', icon: Eye, color: 'violet', scoreKey: 'visualMemory', category: 'Memory', duration: '2 min', unit: 'level' },
  { id: 'sequence-memory', title: 'Sequence memory', description: 'Repeat an increasingly long sequence.', icon: MemoryStick, color: 'emerald', scoreKey: 'sequenceMemory', category: 'Memory', duration: '2 min', unit: 'level' },
  { id: 'aim-trainer', title: 'Aim trainer', description: 'Hit as many targets as you can.', icon: Target, color: 'rose', scoreKey: 'aimTrainer', category: 'Precision', duration: '30 sec', unit: 'targets/min' },
  { id: 'number-memory', title: 'Number memory', description: 'See how many digits you can recall.', icon: Hash, color: 'blue', scoreKey: 'numberMemory', category: 'Memory', duration: '2 min', unit: 'digits' },
  { id: 'verbal-memory', title: 'Verbal memory', description: 'Keep track of every word you see.', icon: Type, color: 'cyan', scoreKey: 'verbalMemory', category: 'Memory', duration: '2 min', unit: 'words' },
  { id: 'typing-speed', title: 'Typing speed', description: 'Measure your speed and accuracy.', icon: Keyboard, color: 'orange', scoreKey: 'typingSpeed', category: 'Speed', duration: '1 min', unit: 'WPM' },
  { id: 'chimp-test', title: 'Chimp test', description: 'Remember where the numbers were.', icon: Trophy, color: 'pink', scoreKey: 'chimpTest', category: 'Memory', duration: '2 min', unit: 'level' },
] as const;

const filters = ['All tests', 'Memory', 'Speed', 'Precision'];
const colorStyles: Record<string, string> = {
  amber: 'bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300', violet: 'bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300',
  emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300', rose: 'bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
  blue: 'bg-blue-100 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300', cyan: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-300',
  orange: 'bg-orange-100 text-orange-700 dark:bg-orange-400/15 dark:text-orange-300', pink: 'bg-pink-100 text-pink-700 dark:bg-pink-400/15 dark:text-pink-300',
};

const Index = () => {
  const navigate = useNavigate();
  const [scores, setScores] = useState<Record<string, number>>({});
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [filter, setFilter] = useState('All tests');
  const [query, setQuery] = useState('');
  const [mobileView, setMobileView] = useState<'challenges' | 'insights'>('challenges');
  const [selectedChart, setSelectedChart] = useState<string>(tests[0].id);

  useEffect(() => {
    setScores(getScores());
    const dark = localStorage.getItem('darkMode') === 'true';
    setIsDarkMode(dark);
    applyTheme(dark);
  }, []);

  const toggleDarkMode = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    localStorage.setItem('darkMode', String(next));
    applyTheme(next);
  };

  const completedCount = tests.filter((test) => scores[test.scoreKey] !== undefined).length;
  const filteredTests = useMemo(() => tests.filter((test) => {
    const matchesCategory = filter === 'All tests' || test.category === filter;
    const matchesSearch = `${test.title} ${test.description}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  }), [filter, query]);

  const getScoreDisplay = (test: typeof tests[number]) => {
    const score = scores[test.scoreKey];
    if (score === undefined) return 'Not played yet';
    if (test.scoreKey === 'reactionTime') return `${score} ms`;
    if (test.scoreKey === 'aimTrainer') return `${score} / min`;
    if (test.scoreKey === 'typingSpeed') return `${score} WPM`;
    return `${score} ${test.unit === 'level' ? 'level' : test.unit}`;
  };

  const getProgress = (test: typeof tests[number]) => {
    const score = scores[test.scoreKey];
    if (score === undefined) return 0;
    const value = test.scoreKey === 'reactionTime' ? 100 - (score - 150) / 3
      : test.scoreKey === 'aimTrainer' ? score / 60 * 100
      : test.scoreKey === 'typingSpeed' ? score : score / 10 * 100;
    return Math.max(0, Math.min(100, value));
  };

  return (
    <div className="app-shell min-h-screen text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/75">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="/" className="flex items-center gap-2.5" aria-label="Human Benchmark home">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white shadow-lg shadow-indigo-950/20 dark:bg-white dark:text-slate-950"><Brain className="h-5 w-5" /></span>
            <span className="font-semibold tracking-tight">human<span className="text-indigo-500">benchmark</span></span>
          </a>
          <div className="flex items-center gap-2">
            <a href="#tests" className="hidden rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 sm:block dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white">Explore tests</a>
            <a href="#progress" className="hidden rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 sm:block dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white">Your progress</a>
            <Button variant="ghost" size="icon" className="rounded-full" onClick={toggleDarkMode} aria-label={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}>
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-3 sm:px-6 sm:pt-12 lg:px-8">
        <div className="mobile-view-switcher md:hidden" role="tablist" aria-label="Dashboard pages">
          <button role="tab" aria-selected={mobileView === 'challenges'} onClick={() => setMobileView('challenges')} className={mobileView === 'challenges' ? 'mobile-view-tab active' : 'mobile-view-tab'}><Brain className="h-4 w-4" />Challenges</button>
          <button role="tab" aria-selected={mobileView === 'insights'} onClick={() => setMobileView('insights')} className={mobileView === 'insights' ? 'mobile-view-tab active' : 'mobile-view-tab'}><BarChart3 className="h-4 w-4" />Insights</button>
        </div>
        <section className={`${mobileView === 'insights' ? 'hidden md:block' : ''} hero-panel relative isolate overflow-hidden rounded-[2rem] px-6 py-10 sm:mt-0 sm:px-10 sm:py-14 lg:px-16 lg:py-16 ${isDarkMode ? 'hero-panel-dark' : 'hero-panel-light'}`}>
          <div className="hero-orb hero-orb-one" /><div className="hero-orb hero-orb-two" />
          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1fr_auto]">
            <div className="max-w-2xl animate-enter">
              <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">Get to know your <span className="hero-accent">brilliant mind.</span></h1>
              <p className="mt-5 max-w-lg text-base leading-7 sm:text-lg">Explore quick tests for memory, focus, and reflexes. Find a challenge and see where you shine.</p>
              <Button onClick={() => document.getElementById('tests')?.scrollIntoView({ behavior: 'smooth' })} className="mt-7 h-12 rounded-full bg-white px-6 text-sm font-semibold text-slate-950 shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:bg-indigo-50">
                Explore the tests <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
            <div className="relative z-10 grid grid-cols-2 gap-3 sm:min-w-[300px]">
              <div className="hero-stat"><Activity className="mb-4 h-5 w-5 text-violet-500 dark:text-violet-300" /><div className="hero-stat-number">08</div><div className="hero-stat-label">quick challenges</div></div>
              <div className="hero-stat hero-stat-offset"><Check className="mb-4 h-5 w-5 text-emerald-600 dark:text-emerald-300" /><div className="hero-stat-number">{String(completedCount).padStart(2, '0')}</div><div className="hero-stat-label">tests completed</div></div>
            </div>
          </div>
          <div className="hero-grid" />
        </section>

        <section id="tests" className={`${mobileView === 'insights' ? 'hidden md:block' : ''} scroll-mt-24 pt-10 sm:pt-16`}>
          <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div><h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Choose a test</h2><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Short challenges for your memory, speed, and focus.</p></div>
            <div className="relative w-full sm:max-w-xs"><Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input aria-label="Search tests" placeholder="Search tests..." value={query} onChange={(event) => setQuery(event.target.value)} className="h-11 rounded-full border-slate-200 bg-white pl-10 shadow-sm dark:border-white/10 dark:bg-white/5" /></div>
          </div>
          <div className="mb-6 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter tests">
            {filters.map((item) => <button key={item} onClick={() => setFilter(item)} aria-pressed={filter === item} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${filter === item ? 'bg-slate-950 text-white shadow-md dark:bg-white dark:text-slate-950' : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'}`}>{item}</button>)}
          </div>
          {filteredTests.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {filteredTests.map((test, index) => {
              const Icon = test.icon;
              return <button key={test.id} onClick={() => navigate(`/test/${test.id}`)} className="test-card group animate-enter text-left" style={{ animationDelay: `${index * 55}ms` }}>
                <div className="mb-6 flex items-start justify-between"><span className={`flex h-12 w-12 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-110 group-hover:rotate-[-4deg] ${colorStyles[test.color]}`}><Icon className="h-5 w-5" /></span><span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500 dark:bg-white/5 dark:text-slate-400"><Clock3 className="h-3 w-3" />{test.duration}</span></div>
                <h3 className="text-base font-semibold tracking-tight">{test.title}</h3><p className="mt-1.5 min-h-10 text-sm leading-5 text-slate-500 dark:text-slate-400">{test.description}</p>
                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-white/10"><div className="mb-2 flex justify-between gap-2 text-xs"><span className="text-slate-500 dark:text-slate-400">Personal best</span><span className="truncate font-semibold text-slate-800 dark:text-slate-200">{getScoreDisplay(test)}</span></div><Progress value={getProgress(test)} className="h-1.5 bg-slate-100 dark:bg-white/10" /></div>
                <div className="mt-4 flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-300"><span>Play challenge</span><ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></div>
              </button>;
            })}
          </div> : <div className="rounded-3xl border border-dashed border-slate-300 py-14 text-center dark:border-white/15"><Search className="mx-auto h-6 w-6 text-slate-400" /><p className="mt-3 font-medium">No tests found</p><p className="mt-1 text-sm text-slate-500">Try another search or category.</p></div>}
        </section>

        <section id="progress" className={`${mobileView === 'insights' ? 'hidden md:block' : ''} scroll-mt-24 pt-12 sm:pt-20`}>
          <div className="mb-7 flex items-end justify-between"><div><h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Your progress</h2></div><span className="hidden text-sm text-slate-500 dark:text-slate-400 sm:block">Saved on this device</span></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tests.map((test) => <div key={test.id} className="progress-tile"><div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500 dark:text-slate-400">{test.title}</span><span className={`h-2 w-2 rounded-full ${scores[test.scoreKey] === undefined ? 'bg-slate-300 dark:bg-slate-600' : 'bg-emerald-400'}`} /></div><div className="mt-3 text-2xl font-semibold tracking-tight">{scores[test.scoreKey] === undefined ? '—' : getScoreDisplay(test)}</div><div className="mt-1 text-xs text-slate-400">{scores[test.scoreKey] === undefined ? 'Complete a test to set a best' : 'Personal best'}</div></div>)}
          </div>
        </section>

        <section className={`${mobileView === 'challenges' ? 'hidden md:block' : ''} pt-8 sm:pt-20`}>
          <div className="mb-6"><h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Performance insights</h2><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Compare your results with the modeled benchmark.</p></div>
          <div className="mb-4 grid grid-cols-2 gap-2 md:hidden">
            {tests.map((test) => <button key={test.id} onClick={() => setSelectedChart(test.id)} aria-pressed={selectedChart === test.id} className={`rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition ${selectedChart === test.id ? 'border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-indigo-400/40 dark:bg-indigo-400/10 dark:text-indigo-200' : 'border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-white/[.03] dark:text-slate-300'}`}>{test.title}</button>)}
          </div>
          <div className="grid gap-5 xl:grid-cols-2">{tests.map((test) => <div key={test.scoreKey} className={selectedChart === test.id ? 'block' : 'hidden md:block'}><BenchmarkChart testType={test.scoreKey} userScore={scores[test.scoreKey]} title={test.title} /></div>)}</div>
        </section>
      </main>
      <footer className="border-t border-slate-200/70 py-6 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">© 2026 Human Benchmark</footer>
    </div>
  );
};

export default Index;
