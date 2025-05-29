
import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { saveScore, saveTestAttempt } from '@/lib/scoreStorage';
import { Target } from 'lucide-react';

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
    setGameState('countdown');
    setCountdown(3);
  };

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setTimeLeft(30);
    setTargets([generateTarget()]);
  };

  const handleTargetClick = (targetId: number) => {
    setTargets(prev => prev.filter(t => t.id !== targetId));
    setScore(prev => prev + 1);
    
    // Spawn new target immediately
    setTargets([generateTarget()]);
  };

  const endGame = () => {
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
        maxWidth = Math.min(screenWidth - 40, 350);
        maxHeight = Math.min(screenHeight - 400, 250);
      } else if (screenWidth < 1024) { // Tablet
        maxWidth = Math.min(screenWidth - 100, 600);
        maxHeight = Math.min(screenHeight - 350, 400);
      } else { // Desktop
        maxWidth = Math.min(screenWidth - 100, 800);
        maxHeight = Math.min(screenHeight - 300, 500);
      }
      
      setGameArea({ width: maxWidth, height: maxHeight });
    };

    updateGameArea();
    window.addEventListener('resize', updateGameArea);
    return () => window.removeEventListener('resize', updateGameArea);
  }, []);

  if (gameState === 'instructions') {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-xl sm:text-2xl">
            <Target className="h-5 w-5 sm:h-6 sm:w-6" />
            Aim Trainer
          </CardTitle>
          <CardDescription className="text-sm sm:text-base">
            Click targets as fast as possible
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Instructions:</h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li>• Click on the circular targets as they appear</li>
              <li>• New targets spawn immediately after clicking</li>
              <li>• You have 30 seconds to click as many as possible</li>
              <li>• Targets vary in size - smaller ones are worth the same</li>
              <li>• Try to maintain accuracy and speed</li>
            </ul>
          </div>
          <Button onClick={startCountdown} className="w-full" size="lg">
            Start Test
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (gameState === 'countdown') {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="py-12 sm:py-20 text-center">
          <div className="text-6xl sm:text-8xl font-bold text-blue-600 mb-4">
            {countdown}
          </div>
          <div className="text-lg sm:text-xl text-gray-600 dark:text-gray-400">
            Get ready...
          </div>
        </CardContent>
      </Card>
    );
  }

  if (gameState === 'results') {
    const targetsPerMinute = Math.round((score / 30) * 60);
    
    return (
      <Card className="w-full max-w-2xl mx-auto">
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
          className="relative bg-gray-100 dark:bg-gray-800 rounded-lg border-2 border-gray-300 dark:border-gray-600 mx-auto touch-none"
          style={{ width: gameArea.width, height: gameArea.height }}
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
