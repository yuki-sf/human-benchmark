import { useState, useEffect } from 'react';
import { Brain, Target, Eye, Hash, Type, Zap, Keyboard, MemoryStick, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useNavigate } from 'react-router-dom';
import { getScores } from '@/lib/scoreStorage';
import BenchmarkChart from '@/components/BenchmarkChart';

const tests = [
  {
    id: 'reaction-time',
    title: 'Reaction Time',
    description: 'Test your reflexes and response speed',
    icon: Zap,
    color: 'from-blue-500 to-cyan-500',
    scoreKey: 'reactionTime'
  },
  {
    id: 'visual-memory',
    title: 'Visual Memory',
    description: 'Remember patterns and sequences',
    icon: Eye,
    color: 'from-purple-500 to-pink-500',
    scoreKey: 'visualMemory'
  },
  {
    id: 'sequence-memory',
    title: 'Sequence Memory',
    description: 'Recall sequences in correct order',
    icon: MemoryStick,
    color: 'from-green-500 to-emerald-500',
    scoreKey: 'sequenceMemory'
  },
  {
    id: 'aim-trainer',
    title: 'Aim Trainer',
    description: 'Click targets as fast as possible',
    icon: Target,
    color: 'from-red-500 to-orange-500',
    scoreKey: 'aimTrainer'
  },
  {
    id: 'number-memory',
    title: 'Number Memory',
    description: 'Remember longer number sequences',
    icon: Hash,
    color: 'from-indigo-500 to-blue-500',
    scoreKey: 'numberMemory'
  },
  {
    id: 'verbal-memory',
    title: 'Verbal Memory',
    description: 'Recall words and vocabulary',
    icon: Type,
    color: 'from-teal-500 to-green-500',
    scoreKey: 'verbalMemory'
  },
  {
    id: 'typing-speed',
    title: 'Typing Speed',
    description: 'Test your typing speed and accuracy',
    icon: Keyboard,
    color: 'from-amber-500 to-orange-500',
    scoreKey: 'typingSpeed'
  },
  {
    id: 'chimp-test',
    title: 'Chimp Test',
    description: 'Click numbers in ascending order',
    icon: Trophy,
    color: 'from-orange-500 to-red-500',
    scoreKey: 'chimpTest'
  }
];

const Index = () => {
  const navigate = useNavigate();
  const [scores, setScores] = useState<Record<string, number>>({});
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const savedScores = getScores();
    setScores(savedScores);
    
    // Check for dark mode preference
    const darkMode = localStorage.getItem('darkMode') === 'true';
    setIsDarkMode(darkMode);
    if (darkMode) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('darkMode', newMode.toString());
    document.documentElement.classList.toggle('dark');
  };

  const getScoreDisplay = (test: typeof tests[0]) => {
    const score = scores[test.scoreKey];
    if (!score) return 'No attempts yet';
    
    switch (test.scoreKey) {
      case 'reactionTime':
        return `${score}ms`;
      case 'aimTrainer':
        return `${score} targets/min`;
      case 'typingSpeed':
        return `${score} WPM`;
      default:
        return `Level ${score}`;
    }
  };

  const getProgressValue = (test: typeof tests[0]) => {
    const score = scores[test.scoreKey];
    if (!score) return 0;
    
    switch (test.scoreKey) {
      case 'reactionTime':
        return Math.max(0, 100 - (score - 150) / 3);
      case 'aimTrainer':
        return Math.min(100, (score / 60) * 100);
      case 'typingSpeed':
        return Math.min(100, (score / 100) * 100);
      default:
        return Math.min(100, (score / 10) * 100);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-300">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-4 sm:mb-6">
            <div className="p-3 sm:p-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-xl shadow-blue-500/25">
              <Brain className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent">
              Human Benchmark
            </h1>
          </div>
          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed px-4">
            Challenge your mind with scientifically designed cognitive tests. Track your progress and improve your mental performance.
          </p>
          
          {/* Dark mode toggle */}
          <Button
            variant="outline"
            onClick={toggleDarkMode}
            className="mt-4 sm:mt-6 px-4 sm:px-6 py-2 sm:py-3 rounded-full border-2 border-gray-200 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500 transition-all duration-300"
          >
            {isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </Button>
        </div>

        {/* Test Grid - Responsive layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 max-w-7xl mx-auto mb-12 sm:mb-16">
          {tests.map((test) => {
            const IconComponent = test.icon;
            return (
              <Card 
                key={test.id} 
                className="group hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 sm:hover:-translate-y-2 cursor-pointer border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg hover:bg-white/90 dark:hover:bg-slate-800/90"
                onClick={() => navigate(`/test/${test.id}`)}
              >
                <CardHeader className="pb-3 sm:pb-4 p-4 sm:p-6">
                  <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                    <div className={`p-2 sm:p-3 rounded-2xl bg-gradient-to-br ${test.color} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <IconComponent className="h-4 w-4 sm:h-6 sm:w-6 text-white" />
                    </div>
                    <CardTitle className="text-lg sm:text-xl font-bold text-gray-800 dark:text-gray-100 leading-tight">
                      {test.title}
                    </CardTitle>
                  </div>
                  <CardDescription className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                    {test.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-0">
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Best Score</span>
                      <span className="text-xs sm:text-sm font-bold text-gray-900 dark:text-gray-100 truncate ml-2">
                        {getScoreDisplay(test)}
                      </span>
                    </div>
                    <Progress 
                      value={getProgressValue(test)} 
                      className="h-2 bg-gray-200 dark:bg-gray-700"
                    />
                    <Button 
                      className={`w-full bg-gradient-to-r ${test.color} hover:opacity-90 transition-all duration-300 text-white font-medium shadow-lg hover:shadow-xl text-sm sm:text-base py-2 sm:py-3`}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/test/${test.id}`);
                      }}
                    >
                      Start Test
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Benchmark Charts */}
        <div className="max-w-7xl mx-auto mb-12 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-gray-200 dark:to-gray-400 bg-clip-text text-transparent mb-6 sm:mb-8 text-center px-4">Performance Analytics</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {tests.map((test) => (
              <div key={test.id} className="w-full">
                <BenchmarkChart
                  testType={test.scoreKey as any}
                  userScore={scores[test.scoreKey]}
                  title={test.title}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Statistics Section */}
        <div className="mt-12 sm:mt-16 mb-8 sm:mb-12 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-gray-200 dark:to-gray-400 bg-clip-text text-transparent mb-6 sm:mb-8 px-4">Your Progress</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4 max-w-6xl mx-auto">
            {tests.map((test) => (
              <div key={test.id} className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-lg rounded-2xl p-4 sm:p-6 border border-gray-200/50 dark:border-gray-700/50 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-all duration-300">
                <div className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                  {scores[test.scoreKey] || 0}
                </div>
                <div className="text-xs sm:text-xs text-gray-600 dark:text-gray-400 font-medium leading-tight">
                  {test.title}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="bg-gradient-to-r from-gray-50 to-blue-50/50 dark:from-gray-900 dark:to-slate-800 border-t border-gray-200/50 dark:border-gray-700/50 py-4 sm:py-6">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">
                Crafted with ❤️ by
              </p>
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <div className="animate-bounce-gentle">
                  <span className="text-2xl">🌸</span>
                </div>
                <div className="animate-wiggle">
                  <p className="text-lg sm:text-xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 dark:from-pink-400 dark:via-purple-400 dark:to-indigo-400 bg-clip-text text-transparent animate-pulse-glow">
                    Yuki-SF
                  </p>
                </div>
                <div className="animate-bounce-gentle">
                  <span className="text-2xl">✨</span>
                </div>
              </div>
            </div>
            <div className="text-center md:text-right">
              <p className="text-xs text-gray-500 dark:text-gray-500">
                © 2025 Human Benchmark
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
