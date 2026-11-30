import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Brain, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ReactionTimeTest from '@/components/tests/ReactionTimeTest';
import VisualMemoryTest from '@/components/tests/VisualMemoryTest';
import SequenceMemoryTest from '@/components/tests/SequenceMemoryTest';
import AimTrainerTest from '@/components/tests/AimTrainerTest';
import NumberMemoryTest from '@/components/tests/NumberMemoryTest';
import VerbalMemoryTest from '@/components/tests/VerbalMemoryTest';
import TypingSpeedTest from '@/components/tests/TypingSpeedTest';
import ChimpTest from '@/components/tests/ChimpTest';
import { applyTheme } from '@/lib/theme';

const testDetails: Record<string, { title: string; subtitle: string; component: ReactNode }> = {
  'reaction-time': { title: 'Reaction time', subtitle: 'Trust your instincts and react when the moment comes.', component: <ReactionTimeTest /> },
  'visual-memory': { title: 'Visual memory', subtitle: 'Take a good look. How much of the pattern can you keep?', component: <VisualMemoryTest /> },
  'sequence-memory': { title: 'Sequence memory', subtitle: 'Watch the sequence, then repeat it back.', component: <SequenceMemoryTest /> },
  'aim-trainer': { title: 'Aim trainer', subtitle: 'Find your rhythm and hit each target.', component: <AimTrainerTest /> },
  'number-memory': { title: 'Number memory', subtitle: 'A few digits at a time. How far can you go?', component: <NumberMemoryTest /> },
  'verbal-memory': { title: 'Verbal memory', subtitle: 'Remember each word as the list grows.', component: <VerbalMemoryTest /> },
  'typing-speed': { title: 'Typing speed', subtitle: 'Settle in, find your flow, and start typing.', component: <TypingSpeedTest /> },
  'chimp-test': { title: 'Chimp test', subtitle: 'Memorize the numbers, then find them in order.', component: <ChimpTest /> },
};

const TestPage = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const detail = testId ? testDetails[testId] : undefined;

  useEffect(() => {
    const dark = localStorage.getItem('darkMode') === 'true';
    applyTheme(dark);
    setSoundEnabled(localStorage.getItem('soundEnabled') !== 'false');
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    localStorage.setItem('soundEnabled', String(next));
  };

  useEffect(() => {
    if (!detail) navigate('/', { replace: true });
  }, [detail, navigate]);

  if (!detail) return null;

  return (
    <div className="app-shell min-h-screen text-slate-900 dark:text-slate-100">
      <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/75">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <button onClick={() => navigate('/')} className="inline-flex items-center gap-2 rounded-full px-2 py-2 text-sm font-medium text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"><ArrowLeft className="h-4 w-4" /><span className="hidden sm:inline">All challenges</span><span className="sm:hidden">Back</span></button>
          <a href="/" className="flex items-center gap-2 text-sm font-semibold tracking-tight"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950"><Brain className="h-4 w-4" /></span>human<span className="-ml-2 text-indigo-500">benchmark</span></a>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="rounded-full text-slate-500" onClick={toggleSound} aria-label={soundEnabled ? 'Mute game sounds' : 'Enable game sounds'} aria-pressed={soundEnabled}><span className="sr-only">{soundEnabled ? 'Sound on' : 'Sound off'}</span>{soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}</Button>
            <Button variant="ghost" size="sm" className="rounded-full text-slate-500" onClick={() => window.location.reload()}><RotateCcw className="mr-2 h-4 w-4" /><span className="hidden sm:inline">Reset</span></Button>
          </div>
        </div>
      </header>
      <main className="test-page-main mx-auto max-w-5xl px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <div className="mx-auto mb-5 max-w-2xl text-center animate-enter"><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{detail.title}</h1><p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">{detail.subtitle}</p></div>
        <div className="test-stage animate-enter">{detail.component}</div>
      </main>
      <footer className="border-t border-slate-200/70 py-4 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">Human Benchmark</footer>
    </div>
  );
};

export default TestPage;
