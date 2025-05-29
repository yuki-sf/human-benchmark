
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { saveScore, saveTestAttempt } from '@/lib/scoreStorage';
import { Eye } from 'lucide-react';

type GameState = 'instructions' | 'showing' | 'input' | 'correct' | 'wrong' | 'results';

const VisualMemoryTest = () => {
  const [gameState, setGameState] = useState<GameState>('instructions');
  const [level, setLevel] = useState<number>(1);
  const [gridSize, setGridSize] = useState<number>(3);
  const [sequence, setSequence] = useState<number[]>([]);
  const [userInput, setUserInput] = useState<number[]>([]);
  const [showingIndex, setShowingIndex] = useState<number>(0);
  const [lives, setLives] = useState<number>(3);

  const generateSequence = (level: number) => {
    const size = Math.min(Math.floor(level / 2) + 3, 6);
    setGridSize(size);
    
    const sequenceLength = Math.min(level + 2, size * size);
    const totalCells = size * size;
    const newSequence: number[] = [];
    
    while (newSequence.length < sequenceLength) {
      const randomCell = Math.floor(Math.random() * totalCells);
      if (!newSequence.includes(randomCell)) {
        newSequence.push(randomCell);
      }
    }
    
    setSequence(newSequence);
    setUserInput([]);
  };

  const startLevel = () => {
    generateSequence(level);
    setGameState('showing');
    setShowingIndex(0);
  };

  const nextLevel = () => {
    setLevel(level + 1);
    saveScore('visualMemory', level);
    saveTestAttempt('visualMemory', level);
    setGameState('showing');
    generateSequence(level + 1);
    setShowingIndex(0);
  };

  const gameOver = () => {
    saveScore('visualMemory', level - 1);
    saveTestAttempt('visualMemory', level - 1);
    setGameState('results');
  };

  useEffect(() => {
    if (gameState === 'showing' && showingIndex < sequence.length) {
      const timer = setTimeout(() => {
        setShowingIndex(showingIndex + 1);
      }, 600);
      return () => clearTimeout(timer);
    } else if (gameState === 'showing' && showingIndex >= sequence.length) {
      const timer = setTimeout(() => {
        setGameState('input');
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [gameState, showingIndex, sequence.length]);

  const handleCellClick = (cellIndex: number) => {
    if (gameState !== 'input') return;

    const newUserInput = [...userInput, cellIndex];
    setUserInput(newUserInput);

    // Check if this click matches the expected sequence position
    const isCorrectPosition = sequence[newUserInput.length - 1] === cellIndex;

    if (!isCorrectPosition) {
      // Wrong cell clicked
      const newLives = lives - 1;
      setLives(newLives);
      
      if (newLives <= 0) {
        gameOver();
      } else {
        setGameState('wrong');
        setTimeout(() => {
          startLevel(); // Retry same level
        }, 1500);
      }
    } else if (newUserInput.length === sequence.length) {
      // Level completed
      setGameState('correct');
      setTimeout(() => {
        nextLevel();
      }, 1500);
    }
  };

  const resetGame = () => {
    setLevel(1);
    setLives(3);
    setGameState('instructions');
    setUserInput([]);
    setSequence([]);
  };

  const renderGrid = () => {
    const cells = [];
    const totalCells = gridSize * gridSize;

    for (let i = 0; i < totalCells; i++) {
      const isShowingNow = gameState === 'showing' && sequence.slice(0, showingIndex).includes(i);
      const isUserClicked = userInput.includes(i);
      const shouldBeClicked = sequence.includes(i);

      cells.push(
        <div
          key={i}
          className={`
            aspect-square border-2 rounded-xl cursor-pointer
            transition-all duration-300 hover:scale-105 shadow-sm
            ${isShowingNow 
              ? 'bg-gradient-to-br from-blue-400 to-blue-600 border-blue-500 shadow-lg shadow-blue-200 dark:shadow-blue-900/50' 
              : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600'}
            ${isUserClicked && gameState === 'input' 
              ? shouldBeClicked 
                ? 'bg-gradient-to-br from-green-400 to-green-600 border-green-500 shadow-lg shadow-green-200 dark:shadow-green-900/50' 
                : 'bg-gradient-to-br from-red-400 to-red-600 border-red-500 shadow-lg shadow-red-200 dark:shadow-red-900/50'
              : ''}
            ${gameState === 'input' && !isUserClicked 
              ? 'hover:bg-gray-100 dark:hover:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500' 
              : ''}
          `}
          onClick={() => handleCellClick(i)}
        />
      );
    }

    return (
      <div 
        className="grid gap-3 mx-auto"
        style={{ 
          gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
          width: `${gridSize * 70}px`
        }}
      >
        {cells}
      </div>
    );
  };

  if (gameState === 'instructions') {
    return (
      <Card className="max-w-2xl mx-auto bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Eye className="h-6 w-6 text-purple-600" />
            Visual Memory Test
          </CardTitle>
          <CardDescription className="text-lg">
            Remember patterns and sequences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Instructions:</h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li>• Watch the sequence of highlighted squares</li>
              <li>• Click the squares in the same order</li>
              <li>• The grid and sequence get longer each level</li>
              <li>• You have 3 lives - don't make mistakes!</li>
              <li>• See how many levels you can complete</li>
            </ul>
          </div>
          <Button onClick={startLevel} className="w-full bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700" size="lg">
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
            You reached level {level - 1}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center p-8 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl border border-purple-200 dark:border-purple-800">
            <div className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">{level - 1}</div>
            <div className="text-xl text-gray-600 dark:text-gray-400">Final Level</div>
          </div>
          
          <div className="flex gap-3">
            <Button onClick={resetGame} variant="outline" className="flex-1 border-2 hover:border-purple-400">
              Try Again
            </Button>
            <Button onClick={() => window.location.href = '/'} className="flex-1 bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700">
              Back to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl mx-auto bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-0 shadow-xl">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-2xl">Level {level}</CardTitle>
            <CardDescription className="text-lg">
              {gameState === 'showing' ? 'Watch the sequence...' : 
               gameState === 'input' ? 'Click the squares in order' :
               gameState === 'correct' ? 'Correct! Moving to next level...' :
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
        {renderGrid()}
        
        <div className="text-center space-y-2">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Sequence length: {sequence.length}
          </div>
          {userInput.length > 0 && (
            <div className="text-sm text-gray-500 dark:text-gray-500">
              Progress: {userInput.length}/{sequence.length}
            </div>
          )}
          
          {gameState === 'correct' && (
            <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded-lg font-medium">
              ✅ Excellent! Moving to level {level + 1}
            </div>
          )}
          
          {gameState === 'wrong' && (
            <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 rounded-lg font-medium">
              ❌ Try again! {lives} lives remaining
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default VisualMemoryTest;
