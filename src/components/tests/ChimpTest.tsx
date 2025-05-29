
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { saveScore, saveTestAttempt } from '@/lib/scoreStorage';
import { Brain } from 'lucide-react';

type GameState = 'instructions' | 'ready' | 'input' | 'correct' | 'wrong' | 'results';

const ChimpTest = () => {
  const [gameState, setGameState] = useState<GameState>('instructions');
  const [level, setLevel] = useState<number>(4);
  const [numbers, setNumbers] = useState<{ value: number; position: { x: number; y: number } }[]>([]);
  const [hiddenNumbers, setHiddenNumbers] = useState<Set<number>>(new Set());
  const [selectedNumbers, setSelectedNumbers] = useState<Set<number>>(new Set());
  const [currentExpected, setCurrentExpected] = useState<number>(1);
  const [lives, setLives] = useState<number>(3);
  const [wrongAnswer, setWrongAnswer] = useState<string>('');
  const [hasStarted, setHasStarted] = useState<boolean>(false);

  const generateNumbers = (count: number) => {
    const newNumbers = [];
    const positions = new Set<string>();
    
    for (let i = 1; i <= count; i++) {
      let position;
      do {
        position = {
          x: Math.random() * 80 + 10, // 10% to 90% of container width
          y: Math.random() * 70 + 15  // 15% to 85% of container height
        };
      } while (positions.has(`${Math.floor(position.x/15)}-${Math.floor(position.y/15)}`));
      
      positions.add(`${Math.floor(position.x/15)}-${Math.floor(position.y/15)}`);
      newNumbers.push({ value: i, position });
    }
    
    setNumbers(newNumbers);
    setHiddenNumbers(new Set());
    setSelectedNumbers(new Set());
    setCurrentExpected(1);
    setWrongAnswer('');
    setHasStarted(false);
  };

  const startLevel = () => {
    generateNumbers(level);
    setGameState('ready');
  };

  const handleNumberClick = (clickedNumber: number) => {
    if (gameState !== 'ready' && gameState !== 'input') return;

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
        setGameState('correct');
        setTimeout(() => {
          nextLevel();
        }, 1500);
      } else {
        setCurrentExpected(currentExpected + 1);
      }
    } else {
      // Wrong number clicked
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
      <Card className="max-w-2xl mx-auto bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Brain className="h-6 w-6 text-orange-600" />
            Chimp Test
          </CardTitle>
          <CardDescription className="text-lg">
            Click numbers in ascending order
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Instructions:</h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li>• Numbers will appear on the screen</li>
              <li>• Click number 1 first to start the test</li>
              <li>• After clicking 1, all other numbers will disappear</li>
              <li>• Continue clicking in ascending order (2, 3, 4...)</li>
              <li>• Selected numbers will be highlighted in green</li>
              <li>• Each level adds more numbers</li>
              <li>• You have 3 lives - good luck!</li>
            </ul>
          </div>
          <Button onClick={startLevel} className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700" size="lg">
            Start Test
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (gameState === 'results') {
    return (
      <Card className="max-w-2xl mx-auto bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-0 shadow-xl">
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
            <div className="text-2xl">{'❤️'.repeat(lives)}</div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="relative h-96 bg-gray-100 dark:bg-gray-800 rounded-xl border-2 border-gray-200 dark:border-gray-700">
          {numbers.map((number) => {
            const isSelected = selectedNumbers.has(number.value);
            const isHidden = hiddenNumbers.has(number.value);
            
            return (
              <div
                key={number.value}
                className={`
                  absolute w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-lg cursor-pointer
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
                  transform: 'translate(-50%, -50%)'
                }}
                onClick={() => handleNumberClick(number.value)}
              >
                {isHidden ? '' : number.value}
              </div>
            );
          })}
        </div>
        
        <div className="text-center space-y-2">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {gameState === 'ready' ? 'Click number 1 to start the test' : 'Click the numbers in order: 1, 2, 3...'}
          </div>
          
          {gameState === 'correct' && (
            <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded-lg font-medium">
              ✅ Amazing! Moving to {level + 1} numbers
            </div>
          )}
          
          {gameState === 'wrong' && (
            <div className="p-4 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 rounded-lg font-medium">
              <div className="mb-2">❌ Wrong Answer!</div>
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
