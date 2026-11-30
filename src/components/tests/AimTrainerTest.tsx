
import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { saveScore, saveTestAttempt } from '@/lib/scoreStorage';
import { Target } from 'lucide-react';
import TestIntro from './TestIntro';
import { useGameAudio } from '@/hooks/useGameAudio';

type GameState = 'instructions' | 'countdown' | 'playing' | 'results';

interface TargetType {
  id: number;
  x: number;
  y: number;
  size: number;
}

const AimTrainerTest = () => {
  const [gameState, setGameState] = useState<GameState>('instructions');
  const [targets, setTargets] = useState<TargetType[]>([]);
  const [score, setScore] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [countdown, setCountdown] = useState<number>(3);
  const [gameArea, setGameArea] = useState({ width: 600, height: 400 });
  const playSound = useGameAudio();

  const generateTarget = useCallback(() => {
    const minSize = 30;
    const maxSize = 60;
    const size = Math.random() * (maxSize - minSize) + minSize;
    
    return {
      id: Date.now() + Math.random(),
      x: Math.random() * (gameArea.width - size),
      y: Math.random() * (gameArea.height - size),
      size
    };
  }, [gameArea]);

  const startCountdown = () => {
    playSound('tap');
    setGameState('countdown');
    setCountdown(3);
  };

  const startGame = () => {
    playSound('signal');
    setGameState('playing');
    setScore(0);
    setTimeLeft(30);
    setTargets([generateTarget()]);
  };

  const handleTargetClick = (targetId: number) => {
    playSound('tap');
    setTargets(prev => prev.filter(t => t.id !== targetId));
    setScore(prev => prev + 1);
    
    // Spawn new target immediately
    setTargets([generateTarget()]);
  };

  const endGame = () => {
    playSound('success');
    setGameState('results');
    const targetsPerMinute = Math.round((score / 30) * 60);
    saveScore('aimTrainer', targetsPerMinute);
    saveTestAttempt('aimTrainer', targetsPerMinute);
  };

  const resetGame = () => {
    setGameState('instructions');
    setScore(0);
    setTargets([]);
    setTimeLeft(30);
  };

  // Countdown timer
  useEffect(() => {
    if (gameState === 'countdown' && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (gameState === 'countdown' && countdown === 0) {
      startGame();
    }
  }, [gameState, countdown]);

  // Game timer
  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (gameState === 'playing' && timeLeft === 0) {
      endGame();
    }
  }, [gameState, timeLeft]);

  // Update game area size responsively
  useEffect(() => {
    const updateGameArea = () => {
      const screenWidth = window.innerWidth;
      const screenHeight = window.innerHeight;
      
      // Calculate responsive dimensions
      let maxWidth, maxHeight;
      
      if (screenWidth < 640) { // Mobile
        maxWidth = Math.min(screenWidth - 96, 350);
        maxHeight = Math.min(screenHeight - 300, 250);
      } else if (screenWidth < 1024) { // Tablet
        maxWidth = Math.min(screenWidth - 100, 600);
        maxHeight = Math.min(screenHeight - 300, 400);
      } else { // Desktop
        maxWidth = Math.min(screenWidth - 100, 800);
        maxHeight = Math.min(screenHeight - 300, 500);
      }
      
      setGameArea({ width: Math.max(200, maxWidth), height: Math.max(160, maxHeight) });
    };

    updateGameArea();
    window.addEventListener('resize', updateGameArea);
    return () => window.removeEventListener('resize', updateGameArea);
  }, []);

  if (gameState === 'instructions') {
    return <TestIntro title="Aim trainer" description="Hit as many targets as you can before time runs out." icon={<Target className="h-6 w-6" />} onStart={startCountdown} instructions={["Tap each target as soon as it appears.","A new target appears after every hit.","You have thirty seconds.","Targets of every size are worth the same."]} />;
  }

  if (gameState === 'results') {
    const targetsPerMinute = Math.round((score / 30) * 60);
    
    return (
      <Card className="result-card w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-xl sm:text-2xl">Test Complete!</CardTitle>
          <CardDescription className="text-sm sm:text-base">
            Your aim training results
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="text-xl sm:text-2xl font-bold text-red-600">{score}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Targets Hit</div>
            </div>
            <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <div className="text-xl sm:text-2xl font-bold text-orange-600">{targetsPerMinute}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Targets/Min</div>
            </div>
          </div>
          
          <div className="space-y-2">
            <Button onClick={resetGame} variant="outline" className="w-full">
              Try Again
            </Button>
            <Button onClick={() => window.location.href = '/'} className="w-full">
              Back to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
          <div>
            <CardTitle className="text-xl sm:text-2xl">Aim Trainer</CardTitle>
            <CardDescription className="text-sm sm:text-base">Click the targets!</CardDescription>
          </div>
          <div className="text-left sm:text-right w-full sm:w-auto">
            <div className="text-xl sm:text-2xl font-bold">{timeLeft}s</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Score: {score}</div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6">
        <div 
          className="relative mx-auto touch-none overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-900"
          style={{ width: `min(100%, ${gameArea.width}px)`, height: gameArea.height }}
        >
          {targets.map(target => (
            <div
              key={target.id}
              className="absolute bg-red-500 rounded-full cursor-pointer hover:bg-red-600 transition-colors shadow-lg animate-pulse touch-manipulation"
              style={{
                left: target.x,
                top: target.y,
                width: target.size,
                height: target.size,
              }}
              onClick={() => handleTargetClick(target.id)}
              onTouchStart={(e) => {
                e.preventDefault();
                handleTargetClick(target.id);
              }}
            />
          ))}
          
          {targets.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-gray-500 text-sm sm:text-base text-center p-4">
              Click targets as they appear
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AimTrainerTest;
