
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { saveScore, saveTestAttempt } from '@/lib/scoreStorage';
import { Brain } from 'lucide-react';

type GameState = 'instructions' | 'showing' | 'input' | 'correct' | 'wrong' | 'results';

const SequenceMemoryTest = () => {
  const [gameState, setGameState] = useState<GameState>('instructions');
  const [level, setLevel] = useState<number>(1);
  const [sequence, setSequence] = useState<number[]>([]);
  const [userInput, setUserInput] = useState<number[]>([]);
  const [showingIndex, setShowingIndex] = useState<number>(0);
  const [gridSize] = useState<number>(9);
  const [animatingCells, setAnimatingCells] = useState<Set<number>>(new Set());
  const [isProcessingInput, setIsProcessingInput] = useState<boolean>(false);

  const generateSequence = (level: number) => {
    const sequenceLength = level + 2;
    const newSequence: number[] = [];
    
    for (let i = 0; i < sequenceLength; i++) {
      newSequence.push(Math.floor(Math.random() * gridSize));
    }
    
    setSequence(newSequence);
    setUserInput([]);
  };

  const startLevel = () => {
    generateSequence(level);
    setGameState('showing');
    setShowingIndex(0);
    setIsProcessingInput(false);
  };

  const nextLevel = () => {
    setLevel(level + 1);
    saveScore('sequenceMemory', level);
    saveTestAttempt('sequenceMemory', level);
    generateSequence(level + 1);
    setGameState('showing');
    setShowingIndex(0);
    setIsProcessingInput(false);
  };

  const gameOver = () => {
    saveScore('sequenceMemory', level - 1);
    saveTestAttempt('sequenceMemory', level - 1);
    setGameState('results');
  };

  useEffect(() => {
    if (gameState === 'showing' && showingIndex < sequence.length) {
      const currentCell = sequence[showingIndex];
      
      // Add the cell to animating set
      setAnimatingCells(prev => new Set(prev).add(currentCell));
      
      // Remove after animation
      const timer1 = setTimeout(() => {
        setAnimatingCells(prev => {
          const newSet = new Set(prev);
          newSet.delete(currentCell);
          return newSet;
        });
      }, 600);

      // Move to next cell
      const timer2 = setTimeout(() => {
        setShowingIndex(showingIndex + 1);
      }, 800);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    } else if (gameState === 'showing' && showingIndex >= sequence.length) {
      const timer = setTimeout(() => {
        setGameState('input');
        setIsProcessingInput(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [gameState, showingIndex, sequence]);

  const handleCellClick = (cellIndex: number) => {
    if (gameState !== 'input' || isProcessingInput) return;

    // Prevent double clicks
    setIsProcessingInput(true);

    // Add visual feedback for user click
    setAnimatingCells(prev => new Set(prev).add(cellIndex));
    setTimeout(() => {
      setAnimatingCells(prev => {
        const newSet = new Set(prev);
        newSet.delete(cellIndex);
        return newSet;
      });
    }, 200);

    const newUserInput = [...userInput, cellIndex];
    setUserInput(newUserInput);

    if (sequence[newUserInput.length - 1] !== cellIndex) {
      setGameState('wrong');
      setTimeout(() => {
        gameOver();
      }, 1500);
    } else if (newUserInput.length === sequence.length) {
      setGameState('correct');
      setTimeout(() => {
        nextLevel();
      }, 1500);
    } else {
      // Allow next input after short delay
      setTimeout(() => {
        setIsProcessingInput(false);
      }, 250);
    }
  };

  const resetGame = () => {
    setLevel(1);
    setGameState('instructions');
    setUserInput([]);
    setSequence([]);
    setAnimatingCells(new Set());
    setIsProcessingInput(false);
  };

  const renderGrid = () => {
    const cells = [];

    for (let i = 0; i < gridSize; i++) {
      const isAnimating = animatingCells.has(i);

      cells.push(
        <div
          key={i}
          className={`
            aspect-square border-2 border-gray-300 dark:border-gray-600 rounded-xl cursor-pointer
            transition-all duration-200 hover:scale-105 flex items-center justify-center
            text-lg sm:text-xl font-bold text-gray-600 dark:text-gray-300 backdrop-blur-sm
            ${isAnimating ? 'bg-gradient-to-br from-purple-500 to-purple-600 border-purple-400 text-white shadow-lg shadow-purple-500/25 scale-105' : 'bg-white/80 dark:bg-gray-800/80'}
            ${gameState === 'input' && !isProcessingInput ? 'hover:bg-gray-100 dark:hover:bg-gray-700' : ''}
            touch-manipulation
          `}
          onClick={() => handleCellClick(i)}
          onTouchStart={(e) => {
            e.preventDefault();
            handleCellClick(i);
          }}
        >
          {i + 1}
        </div>
      );
    }

    return (
      <div className="grid grid-cols-3 gap-2 sm:gap-3 mx-auto max-w-xs sm:max-w-sm">
        {cells}
      </div>
    );
  };

  if (gameState === 'instructions') {
    return (
      <Card className="w-full max-w-2xl mx-auto bg-gradient-to-br from-white to-purple-50 dark:from-gray-900 dark:to-purple-900/20 border-0 shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-xl sm:text-2xl">
            <Brain className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
            Sequence Memory Test
          </CardTitle>
          <CardDescription className="text-sm sm:text-base">
            Remember the sequence of numbers
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Instructions:</h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li>• Watch which squares light up in sequence</li>
              <li>• Click the squares in the same order</li>
              <li>• The sequence gets longer each level</li>
              <li>• One mistake ends the game</li>
              <li>• See how long a sequence you can remember</li>
            </ul>
          </div>
          <Button onClick={startLevel} className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700" size="lg">
            Start Test
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (gameState === 'results') {
    return (
      <Card className="w-full max-w-2xl mx-auto bg-gradient-to-br from-white to-purple-50 dark:from-gray-900 dark:to-purple-900/20 border-0 shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-xl sm:text-2xl">Test Complete!</CardTitle>
          <CardDescription className="text-sm sm:text-base">
            You reached level {level - 1}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
          <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl">
            <div className="text-3xl sm:text-4xl font-bold text-purple-600 mb-2">{level - 1}</div>
            <div className="text-lg text-gray-600 dark:text-gray-400">Final Level</div>
            <div className="text-sm text-gray-500 dark:text-gray-500 mt-2">
              Sequence length: {level + 1}
            </div>
          </div>
          
          <div className="space-y-2">
            <Button onClick={resetGame} variant="outline" className="w-full">
              Try Again
            </Button>
            <Button onClick={() => window.location.href = '/'} className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700">
              Back to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto bg-gradient-to-br from-white to-purple-50 dark:from-gray-900 dark:to-purple-900/20 border-0 shadow-xl">
      <CardHeader className="text-center">
        <CardTitle className="text-xl sm:text-2xl">Level {level}</CardTitle>
        <CardDescription className="text-sm sm:text-base">
          {gameState === 'showing' ? `Memorize the sequence... (${showingIndex}/${sequence.length})` : 
           gameState === 'input' ? 'Click the squares in order' :
           gameState === 'correct' ? 'Correct! Moving to next level...' :
           gameState === 'wrong' ? 'Wrong sequence!' : ''}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
        {renderGrid()}
        
        <div className="text-center">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Sequence length: {sequence.length}
          </div>
          {userInput.length > 0 && (
            <div className="text-sm text-gray-500 dark:text-gray-500 mt-2">
              Progress: {userInput.length}/{sequence.length}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default SequenceMemoryTest;
