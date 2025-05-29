
import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { saveScore, saveTestAttempt } from '@/lib/scoreStorage';
import { Clock } from 'lucide-react';

type GameState = 'instructions' | 'waiting' | 'ready' | 'clicked' | 'too-early' | 'results';

const ReactionTimeTest = () => {
  const [gameState, setGameState] = useState<GameState>('instructions');
  const [startTime, setStartTime] = useState<number>(0);
  const [reactionTime, setReactionTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number[]>([]);
  const [currentAttempt, setCurrentAttempt] = useState<number>(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const startTest = useCallback(() => {
    setGameState('waiting');
    const delay = Math.random() * 4000 + 1000; // Random delay between 1-5 seconds
    
    timeoutRef.current = setTimeout(() => {
      setGameState('ready');
      setStartTime(performance.now());
    }, delay);
  }, []);

  const handleClick = useCallback(() => {
    if (gameState === 'waiting') {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setGameState('too-early');
      return;
    }
    
    if (gameState === 'ready') {
      const endTime = performance.now();
      const reaction = Math.round(endTime - startTime);
      setReactionTime(reaction);
      
      const newAttempts = [...attempts, reaction];
      setAttempts(newAttempts);
      setCurrentAttempt(currentAttempt + 1);
      
      // Save the attempt
      saveTestAttempt('reactionTime', reaction);
      
      if (newAttempts.length >= 5) {
        // Calculate average and save best score
        const average = Math.round(newAttempts.reduce((a, b) => a + b, 0) / newAttempts.length);
        saveScore('reactionTime', average);
        setGameState('results');
      } else {
        setGameState('clicked');
      }
    }
  }, [gameState, startTime, attempts, currentAttempt]);

  const continueTest = () => {
    startTest();
  };

  const tryAgain = () => {
    setGameState('waiting');
    setTimeout(() => {
      startTest();
    }, 1000);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const resetTest = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setGameState('instructions');
    setAttempts([]);
    setCurrentAttempt(0);
    setReactionTime(0);
  };

  const getBackgroundColor = () => {
    switch (gameState) {
      case 'waiting':
        return 'bg-red-500';
      case 'ready':
        return 'bg-green-500';
      case 'too-early':
        return 'bg-red-600';
      case 'clicked':
        return 'bg-blue-500';
      default:
        return 'bg-blue-500';
    }
  };

  const getStateMessage = () => {
    switch (gameState) {
      case 'waiting':
        return 'Wait for green...';
      case 'ready':
        return 'CLICK NOW!';
      case 'too-early':
        return 'Too early! Click to try again.';
      case 'clicked':
        return `${reactionTime}ms - Click to continue`;
      default:
        return '';
    }
  };

  if (gameState === 'instructions') {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-xl sm:text-2xl">
            <Clock className="h-5 w-5 sm:h-6 sm:w-6" />
            Reaction Time Test
          </CardTitle>
          <CardDescription className="text-sm sm:text-base">
            Test your reflexes and response speed
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Instructions:</h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li>• When the screen turns red, wait</li>
              <li>• When it turns green, click as fast as possible</li>
              <li>• Don't click early or you'll have to restart</li>
              <li>• Complete 5 attempts for your average score</li>
            </ul>
          </div>
          <Button onClick={startTest} className="w-full" size="lg">
            Start Test
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (gameState === 'results') {
    const average = Math.round(attempts.reduce((a, b) => a + b, 0) / attempts.length);
    const best = Math.min(...attempts);
    
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-xl sm:text-2xl">Test Complete!</CardTitle>
          <CardDescription className="text-sm sm:text-base">
            Your reaction time results
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="text-xl sm:text-2xl font-bold text-blue-600">{average}ms</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Average</div>
            </div>
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-xl sm:text-2xl font-bold text-green-600">{best}ms</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Best</div>
            </div>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-semibold">All attempts:</h4>
            <div className="flex flex-wrap gap-2">
              {attempts.map((time, index) => (
                <span key={index} className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-sm">
                  {time}ms
                </span>
              ))}
            </div>
          </div>
          
          <div className="space-y-2">
            <Button onClick={resetTest} variant="outline" className="w-full">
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
    <div 
      className={`min-h-80 sm:min-h-96 ${getBackgroundColor()} rounded-lg flex items-center justify-center cursor-pointer transition-colors duration-150 user-select-none touch-manipulation`}
      onClick={gameState === 'too-early' ? tryAgain : gameState === 'clicked' ? continueTest : handleClick}
      onTouchStart={(e) => {
        e.preventDefault();
        if (gameState === 'too-early') {
          tryAgain();
        } else if (gameState === 'clicked') {
          continueTest();
        } else {
          handleClick();
        }
      }}
    >
      <div className="text-center text-white p-4">
        <div className="text-2xl sm:text-3xl font-bold mb-4">
          {getStateMessage()}
        </div>
        {attempts.length > 0 && (
          <div className="text-lg opacity-75">
            Attempt {currentAttempt + 1} of 5
          </div>
        )}
      </div>
    </div>
  );
};

export default ReactionTimeTest;
