
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { saveScore, saveTestAttempt } from '@/lib/scoreStorage';
import { Hash } from 'lucide-react';

type GameState = 'instructions' | 'showing' | 'input' | 'correct' | 'wrong' | 'results';

const NumberMemoryTest = () => {
  const [gameState, setGameState] = useState<GameState>('instructions');
  const [level, setLevel] = useState<number>(1);
  const [currentNumber, setCurrentNumber] = useState<string>('');
  const [userInput, setUserInput] = useState<string>('');
  const [showTime, setShowTime] = useState<number>(3);
  const [lives, setLives] = useState<number>(3);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [progressValue, setProgressValue] = useState<number>(100);

  const generateNumber = (digits: number) => {
    let number = '';
    for (let i = 0; i < digits; i++) {
      // First digit can't be 0
      if (i === 0) {
        number += Math.floor(Math.random() * 9) + 1;
      } else {
        number += Math.floor(Math.random() * 10);
      }
    }
    return number;
  };

  const startLevel = () => {
    const digits = level + 2; // Start with 3 digits, increase by 1 each level
    const number = generateNumber(digits);
    setCurrentNumber(number);
    setUserInput('');
    setGameState('showing');
    
    // Show time increases slightly with difficulty
    const displayTime = Math.min(Math.max(digits * 0.5, 2), 6);
    setShowTime(displayTime);
    setTimeLeft(displayTime);
    setProgressValue(100);
  };

  const checkAnswer = () => {
    if (userInput === currentNumber) {
      setGameState('correct');
      setTimeout(() => {
        setLevel(level + 1);
        saveScore('numberMemory', level);
        saveTestAttempt('numberMemory', level);
        startLevel();
      }, 1500);
    } else {
      const newLives = lives - 1;
      setLives(newLives);
      
      if (newLives <= 0) {
        setGameState('results');
        saveScore('numberMemory', level - 1);
        saveTestAttempt('numberMemory', level - 1);
      } else {
        setGameState('wrong');
        setTimeout(() => {
          startLevel(); // Retry same level
        }, 2000);
      }
    }
  };

  const resetGame = () => {
    setLevel(1);
    setLives(3);
    setGameState('instructions');
    setUserInput('');
    setCurrentNumber('');
  };

  useEffect(() => {
    if (gameState === 'showing') {
      const interval = setInterval(() => {
        setTimeLeft((prev) => {
          const newTimeLeft = prev - 0.1;
          const newProgress = (newTimeLeft / showTime) * 100;
          setProgressValue(Math.max(0, newProgress));
          
          if (newTimeLeft <= 0) {
            clearInterval(interval);
            setGameState('input');
            return 0;
          }
          return newTimeLeft;
        });
      }, 100);

      return () => clearInterval(interval);
    }
  }, [gameState, showTime]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, ''); // Only allow digits
    setUserInput(value);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && gameState === 'input' && userInput.length > 0) {
      checkAnswer();
    }
  };

  if (gameState === 'instructions') {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-xl sm:text-2xl">
            <Hash className="h-5 w-5 sm:h-6 sm:w-6" />
            Number Memory Test
          </CardTitle>
          <CardDescription className="text-sm sm:text-base">
            Remember longer number sequences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Instructions:</h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li>• A number will be displayed for a few seconds</li>
              <li>• Type the number exactly as shown</li>
              <li>• Numbers get longer each level</li>
              <li>• You have 3 lives - mistakes cost a life</li>
              <li>• See how long a number you can remember</li>
            </ul>
          </div>
          <Button onClick={startLevel} className="w-full" size="lg">
            Start Test
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (gameState === 'results') {
    const finalDigits = level + 1; // Convert level to digit count
    
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-xl sm:text-2xl">Test Complete!</CardTitle>
          <CardDescription className="text-sm sm:text-base">
            You reached level {level - 1}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
          <div className="text-center p-6 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
            <div className="text-3xl sm:text-4xl font-bold text-indigo-600 mb-2">{finalDigits}</div>
            <div className="text-lg text-gray-600 dark:text-gray-400">Longest Number</div>
            <div className="text-sm text-gray-500 dark:text-gray-500 mt-2">
              Level {level - 1}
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
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
          <div className="text-center sm:text-left w-full sm:w-auto">
            <CardTitle className="text-xl sm:text-2xl">Level {level}</CardTitle>
            <CardDescription className="text-sm sm:text-base">
              {gameState === 'showing' ? 'Memorize this number...' : 
               gameState === 'input' ? 'Enter the number you saw' :
               gameState === 'correct' ? 'Correct! Moving to next level...' :
               gameState === 'wrong' ? 'Wrong number! Try again...' : ''}
            </CardDescription>
          </div>
          <div className="text-center sm:text-right w-full sm:w-auto">
            <div className="text-sm text-gray-600 dark:text-gray-400">Lives</div>
            <div className="text-xl font-bold">{'❤️'.repeat(lives)}</div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
        {gameState === 'showing' && (
          <div className="space-y-4">
            <div className="text-center py-8 sm:py-12">
              <div className="text-4xl sm:text-6xl font-mono font-bold text-blue-600 tracking-wider break-all">
                {currentNumber}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-4">
                {currentNumber.length} digits
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Time remaining</span>
                <span>{Math.ceil(timeLeft)}s</span>
              </div>
              <Progress value={progressValue} className="h-2" />
            </div>
          </div>
        )}

        {gameState === 'input' && (
          <div className="space-y-4">
            <div className="text-center text-base sm:text-lg text-gray-600 dark:text-gray-400 mb-4">
              Enter the {currentNumber.length}-digit number:
            </div>
            <Input
              type="text"
              value={userInput}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder="Enter the number..."
              className="text-center text-xl sm:text-2xl font-mono tracking-wider"
              maxLength={currentNumber.length}
              autoFocus
            />
            <Button 
              onClick={checkAnswer} 
              className="w-full" 
              disabled={userInput.length === 0}
              size="lg"
            >
              Submit
            </Button>
          </div>
        )}

        {(gameState === 'correct' || gameState === 'wrong') && (
          <div className="text-center py-6 sm:py-8">
            <div className={`text-3xl sm:text-4xl font-bold mb-2 ${gameState === 'correct' ? 'text-green-600' : 'text-red-600'}`}>
              {gameState === 'correct' ? '✓ Correct!' : '✗ Wrong!'}
            </div>
            {gameState === 'wrong' && (
              <div className="text-base sm:text-lg text-gray-600 dark:text-gray-400">
                The number was: <span className="font-mono font-bold break-all">{currentNumber}</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NumberMemoryTest;
