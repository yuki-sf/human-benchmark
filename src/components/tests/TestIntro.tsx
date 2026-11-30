import type { ReactNode } from 'react';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TestIntroProps {
  title: string;
  description: string;
  icon: ReactNode;
  instructions: string[];
  onStart: () => void;
  accessory?: ReactNode;
}

const TestIntro = ({ title, description, icon, instructions, onStart, accessory }: TestIntroProps) => (
  <section aria-label={`${title}. ${description}`} className="test-intro mx-auto w-full max-w-3xl animate-enter">
    <div className="test-intro-head">
      <span className="test-intro-icon">{icon}</span>
    </div>
    <div className="test-intro-content">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100"><Sparkles className="h-4 w-4 text-indigo-500" /> How it works</div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {instructions.map((instruction, index) => <li key={instruction} className="flex items-start gap-3 rounded-xl bg-slate-50/90 p-3.5 text-sm leading-5 text-slate-700 dark:bg-white/[.04] dark:text-slate-300"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300"><CheckCircle2 className="h-3.5 w-3.5" /></span><span><span className="mr-2 text-xs font-semibold text-indigo-500">0{index + 1}</span>{instruction}</span></li>)}
      </ul>
      {accessory}
      <Button onClick={onStart} className="mt-6 h-12 w-full rounded-xl bg-slate-950 text-white shadow-lg shadow-slate-950/10 transition hover:-translate-y-0.5 hover:bg-indigo-700 dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-100 sm:w-auto sm:min-w-52">Start challenge <ArrowRight className="ml-2 h-4 w-4" /></Button>
    </div>
  </section>
);

export default TestIntro;
