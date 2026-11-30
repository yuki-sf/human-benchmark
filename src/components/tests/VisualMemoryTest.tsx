
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { saveScore, saveTestAttempt } from '@/lib/scoreStorage';
import { Eye, Heart, CheckCircle2, XCircle } from 'lucide-react';
import TestIntro from './TestIntro';
import { useGameAudio } from '@/hooks/useGameAudio';

type GameState = 'instructions' | 'showing' | 'input' | 'correct' | 'wrong' | 'results';

const VisualMemoryTest = () => {
  const [gameState, setGameState] = useState<GameState>('instructions');
  const [level, setLevel] = useState<number>(1);
  const [gridSize, setGridSize] = useState<number>(3);
  const [pattern, setPattern] = useState<number[]>([]);
  const [userInput, setUserInput] = useState<number[]>([]);
  const [lives, setLives] = useState<number>(3);
  const playSound = useGameAudio();

  const generatePattern = (level: number) => {
    const size = Math.min(Math.floor(level / 2) + 3, 6);
    setGridSize(size);
    
    const patternLength = Math.min(level + 2, size * size);
    const totalCells = size * size;
    const newSequence: number[] = [];
    
    while (newSequence.length < patternLength) {
      const randomCell = Math.floor(Math.random() * totalCells);
      if (!newSequence.includes(randomCell)) {
        newSequence.push(randomCell);
      }
    }
    
    setPattern(newSequence);
    setUserInput([]);
  };

  const startLevel = () => {
    generatePattern(level);
    setUserInput([]);
    playSound('reveal');
    setGameState('showing');
  };

  const nextLevel = () => {
    setLevel(level + 1);
    saveScore('visualMemory', level);
    saveTestAttempt('visualMemory', level);
    setGameState('showing');
    generatePattern(level + 1);
  };

  const gameOver = () => {
    saveScore('visualMemory', level - 1);
    saveTestAttempt('visualMemory', level - 1);
    setGameState('results');
  };

  useEffect(() => {
    if (gameState === 'showing') {
      const timer = setTimeout(() => setGameState('input'), Math.max(950, 1700 - level * 40));
      return () => clearTimeout(timer);
    }
  }, [gameState, level]);

  const handleCellClick = (cellIndex: number) => {
    if (gameState !== 'input') return;
    playSound('tap');

    const newUserInput = [...userInput, cellIndex];
    setUserInput(newUserInput);

    // Spatial recall accepts the highlighted cells in any order.
    const isCorrectCell = pattern.includes(cellIndex) && !userInput.includes(cellIndex);

    if (!isCorrectCell) {
      playSound('error');
      // Wrong cell clicked
      const newLives = lives - 1;
      setLives(newLives);
      
      if (newLives <= 0) {
        gameOver();
      } else {
        setGameState('wrong');
        setTimeout(() => {
          setUserInput([]);
          playSound('reveal');
          setGameState('showing');
        }, 1500);
      }
    } else if (pattern.every((cell) => newUserInput.includes(cell))) {
      // Level completed
      playSound('success');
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
    setPattern([]);
  };

  const renderGrid = () => {
    const cells = [];
    const totalCells = gridSize * gridSize;

    for (let i = 0; i < totalCells; i++) {
      const isShowingNow = gameState === 'showing' && pattern.includes(i);
      const isUserClicked = userInput.includes(i);
      const shouldBeClicked = pattern.includes(i);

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
          width: `min(100%, ${Math.min(gridSize * 70, 420)}px)`
        }}
      >
        {cells}
      </div>
    );
  };

  if (gameState === 'instructions') {
    return (
      <TestIntro title="Visual memory" description="Study a spatial pattern and find its tiles in any order." icon={<Eye className="h-6 w-6" />} onStart={startLevel} instructions={['All target tiles glow together.', 'Memorize the shape they form.', 'Tap every target in any order.', 'The pattern grows each level.']} />
    );
  }

  if (gameState === 'results') {
    return (
      <Card className="result-card max-w-2xl mx-auto bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-0 shadow-xl">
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
              {gameState === 'showing' ? 'Study the full pattern...' : 
               gameState === 'input' ? 'Find each tile in any order' :
               gameState === 'correct' ? 'Pattern found! Moving up...' :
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
        {renderGrid()}
        
        <div className="text-center space-y-2">
          <div className="text-sm text-gray-600 dark:text-gray-400">
          Pattern tiles: {pattern.length}
          </div>
          {userInput.length > 0 && (
            <div className="text-sm text-gray-500 dark:text-gray-500">
              Progress: {userInput.length}/{pattern.length}
            </div>
          )}
          
          {gameState === 'correct' && (
            <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded-lg font-medium">
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Excellent! Moving to level {level + 1}</span>
            </div>
          )}
          
          {gameState === 'wrong' && (
            <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 rounded-lg font-medium">
              <span className="inline-flex items-center gap-2"><XCircle className="h-4 w-4" /> Try again! {lives} lives remaining</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default VisualMemoryTest;
