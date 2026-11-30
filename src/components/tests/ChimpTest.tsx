
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { saveScore, saveTestAttempt } from '@/lib/scoreStorage';
import { Brain, Heart, CheckCircle2, XCircle } from 'lucide-react';
import TestIntro from './TestIntro';
import { useGameAudio } from '@/hooks/useGameAudio';

type GameState = 'instructions' | 'ready' | 'input' | 'correct' | 'wrong' | 'results';

const ChimpTest = () => {
  const [gameState, setGameState] = useState<GameState>('instructions');
  const [level, setLevel] = useState<number>(4);
  const [numbers, setNumbers] = useState<{ value: number; targetSize: number; position: { x: number; y: number } }[]>([]);
  const [hiddenNumbers, setHiddenNumbers] = useState<Set<number>>(new Set());
  const [selectedNumbers, setSelectedNumbers] = useState<Set<number>>(new Set());
  const [currentExpected, setCurrentExpected] = useState<number>(1);
  const [lives, setLives] = useState<number>(3);
  const [wrongAnswer, setWrongAnswer] = useState<string>('');
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const playSound = useGameAudio();

  const generateNumbers = (count: number) => {
    const boardWidth = Math.max(220, Math.min(window.innerWidth - 80, 800));
    const boardHeight = Math.max(256, Math.min(window.innerHeight * 0.6, 416));
    let targetSize = 48;

    const placeRandomTargets = (size: number) => {
      const marginX = (size / 2 + 3) / boardWidth * 100;
      const marginY = (size / 2 + 3) / boardHeight * 100;
      const placed: { value: number; targetSize: number; position: { x: number; y: number } }[] = [];

      for (let value = 1; value <= count; value++) {
        let position: { x: number; y: number } | undefined;
          for (let attempt = 0; attempt < 400; attempt++) {
          const candidate = {
            x: marginX + Math.random() * (100 - marginX * 2),
            y: marginY + Math.random() * (100 - marginY * 2),
          };
          const overlaps = placed.some(({ position: other }) =>
            Math.abs(candidate.x - other.x) * boardWidth / 100 < size + 6 &&
            Math.abs(candidate.y - other.y) * boardHeight / 100 < size + 6
          );
          if (!overlaps) {
            position = candidate;
            break;
          }
        }
        if (!position) return null;
        placed.push({ value, targetSize: size, position });
      }
      return placed;
    };

    let newNumbers = placeRandomTargets(targetSize);
    while (!newNumbers && targetSize > 20) {
      targetSize -= 2;
      newNumbers = placeRandomTargets(targetSize);
    }
    if (!newNumbers) newNumbers = placeRandomTargets(20) ?? [];
    
    setNumbers(newNumbers);
    setHiddenNumbers(new Set());
    setSelectedNumbers(new Set());
    setCurrentExpected(1);
    setWrongAnswer('');
    setHasStarted(false);
  };

  const startLevel = () => {
    playSound('tap');
    generateNumbers(level);
    setGameState('ready');
  };

  const handleNumberClick = (clickedNumber: number) => {
    if (gameState !== 'ready' && gameState !== 'input') return;
    playSound('tap');

    // If this is the first click (number 1), start the game
    if (!hasStarted && clickedNumber === 1) {
      setHasStarted(true);
      setGameState('input');
      
      // Hide all numbers except the selected ones
      const toHide = new Set<number>();
      for (let i = 2; i <= level; i++) {
        toHide.add(i);
      }
      setHiddenNumbers(toHide);
    }

    if (clickedNumber === currentExpected) {
      const newSelected = new Set(selectedNumbers);
      newSelected.add(clickedNumber);
      setSelectedNumbers(newSelected);
      
      if (currentExpected === level) {
        // Level completed
        playSound('success');
        setGameState('correct');
        setTimeout(() => {
          nextLevel();
        }, 1500);
      } else {
        setCurrentExpected(currentExpected + 1);
      }
    } else {
      // Wrong number clicked
      playSound('error');
      setWrongAnswer(`You clicked ${clickedNumber}, but the correct answer was ${currentExpected}`);
      const newLives = lives - 1;
      setLives(newLives);
      
      if (newLives <= 0) {
        gameOver();
      } else {
        setGameState('wrong');
        setTimeout(() => {
          startLevel();
        }, 2500);
      }
    }
  };

  const nextLevel = () => {
    const newLevel = level + 1;
    setLevel(newLevel);
    saveScore('chimpTest', newLevel - 1);
    saveTestAttempt('chimpTest', newLevel - 1);
    
    generateNumbers(newLevel);
    setGameState('ready');
  };

  const gameOver = () => {
    saveScore('chimpTest', level - 1);
    saveTestAttempt('chimpTest', level - 1);
    setGameState('results');
  };

  const resetGame = () => {
    setLevel(4);
    setLives(3);
    setGameState('instructions');
    setNumbers([]);
    setHiddenNumbers(new Set());
    setSelectedNumbers(new Set());
    setCurrentExpected(1);
    setWrongAnswer('');
    setHasStarted(false);
  };

  if (gameState === 'instructions') {
    return (
      <TestIntro title="Chimp test" description="Memorize the positions, then tap each number in order." icon={<Brain className="h-6 w-6" />} onStart={startLevel} instructions={['Study every number on the board.', 'Tap 1 to begin; the other numbers disappear.', 'Tap the hidden positions in ascending order.', 'Each level adds a number. You have three lives.']} />
    );
  }

  if (gameState === 'results') {
    return (
      <Card className="result-card max-w-2xl mx-auto bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl">Test Complete!</CardTitle>
          <CardDescription className="text-lg">
            You reached {level - 1} numbers
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center p-8 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl border border-orange-200 dark:border-orange-800">
            <div className="text-5xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-2">{level - 1}</div>
            <div className="text-xl text-gray-600 dark:text-gray-400">Numbers Completed</div>
          </div>
          
          <div className="flex gap-3">
            <Button onClick={resetGame} variant="outline" className="flex-1 border-2 hover:border-orange-400">
              Try Again
            </Button>
            <Button onClick={() => window.location.href = '/'} className="flex-1 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700">
              Back to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-4xl mx-auto bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-0 shadow-xl">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-2xl">{level} Numbers</CardTitle>
            <CardDescription className="text-lg">
              {gameState === 'ready' ? `Click number 1 to start` : 
               gameState === 'input' ? `Click ${currentExpected} next` :
               gameState === 'correct' ? 'Perfect! Moving to next level...' :
               gameState === 'wrong' ? 'Wrong! Try again...' : ''}
            </CardDescription>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600 dark:text-gray-400">Lives</div>
            <div className="flex justify-end gap-1" aria-label={`${lives} lives remaining`}>{Array.from({ length: 3 }, (_, index) => <Heart key={index} className={`h-5 w-5 ${index < lives ? 'fill-rose-500 text-rose-500' : 'text-slate-300 dark:text-slate-600'}`} />)}</div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="relative h-[min(60svh,26rem)] min-h-64 bg-gray-100 dark:bg-gray-800 rounded-xl border-2 border-gray-200 dark:border-gray-700">
          {numbers.map((number) => {
            const isSelected = selectedNumbers.has(number.value);
            const isHidden = hiddenNumbers.has(number.value);
            
            return (
              <button
                key={number.value}
                type="button"
                aria-label={isHidden && !isSelected ? 'Hidden number' : `Number ${number.value}`}
                className={`
                  absolute flex items-center justify-center rounded-lg font-bold text-white
                  transition-all duration-200 hover:scale-110 shadow-lg
                  ${isSelected 
                    ? 'bg-green-500 border-2 border-green-300' 
                    : isHidden 
                      ? 'bg-gray-400 dark:bg-gray-600' 
                      : 'bg-gradient-to-br from-blue-500 to-blue-700'}
                `}
                style={{
                  left: `${number.position.x}%`,
                  top: `${number.position.y}%`,
                  width: number.targetSize,
                  height: number.targetSize,
                  fontSize: Math.max(10, Math.round(number.targetSize * 0.375)),
                  transform: 'translate(-50%, -50%)'
                }}
                onClick={() => handleNumberClick(number.value)}
              >
                {isHidden && !isSelected ? '' : number.value}
              </button>
            );
          })}
        </div>
        
        <div className="text-center space-y-2">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {gameState === 'ready' ? 'Click number 1 to start the test' : 'Click the numbers in order: 1, 2, 3...'}
          </div>
          
          {gameState === 'correct' && (
              <div className="flex items-center justify-center gap-2 p-3 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded-lg font-medium">
              <CheckCircle2 className="h-4 w-4" /> Amazing! Moving to {level + 1} numbers
            </div>
          )}
          
          {gameState === 'wrong' && (
            <div className="p-4 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 rounded-lg font-medium">
              <div className="mb-2 flex items-center justify-center gap-2"><XCircle className="h-4 w-4" /> Wrong answer</div>
              <div className="text-sm">{wrongAnswer}</div>
              <div className="text-sm mt-1">{lives} lives remaining</div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ChimpTest;
