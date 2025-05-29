
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { saveScore, saveTestAttempt } from '@/lib/scoreStorage';
import { Type } from 'lucide-react';

type GameState = 'instructions' | 'playing' | 'results';

const VerbalMemoryTest = () => {
  const [gameState, setGameState] = useState<GameState>('instructions');
  const [currentWord, setCurrentWord] = useState<string>('');
  const [seenWords, setSeenWords] = useState<Set<string>>(new Set());
  const [score, setScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(3);
  const [wordCount, setWordCount] = useState<number>(0);

  // Common English words for the test
  const wordBank = [
    'apple', 'book', 'chair', 'dog', 'elephant', 'fire', 'guitar', 'house', 'ice', 'jungle',
    'kite', 'lamp', 'moon', 'notebook', 'ocean', 'piano', 'queen', 'rainbow', 'star', 'tree',
    'umbrella', 'violin', 'water', 'xylophone', 'yellow', 'zebra', 'computer', 'mountain', 'river', 'flower',
    'bottle', 'window', 'garden', 'bridge', 'castle', 'diamond', 'engine', 'forest', 'galaxy', 'horizon',
    'island', 'journal', 'kitchen', 'library', 'mirror', 'network', 'orange', 'planet', 'quartz', 'robot',
    'sandwich', 'telescope', 'universe', 'village', 'wizard', 'crystal', 'dragon', 'phoenix', 'thunder', 'volcano',
    'butterfly', 'carousel', 'fountain', 'lighthouse', 'masterpiece', 'orchestra', 'painting', 'sculpture', 'symphony', 'treasure',
    'adventure', 'beautiful', 'celebrate', 'discovery', 'education', 'fantastic', 'gratitude', 'happiness', 'imagine', 'journey',
    'knowledge', 'laughter', 'mystery', 'nature', 'opportunity', 'paradise', 'question', 'remember', 'sunshine', 'tomorrow'
  ];

  const getRandomWord = () => {
    // 30% chance to show a word we've seen before (if we have seen words)
    if (seenWords.size > 0 && Math.random() < 0.3) {
      const seenWordsArray = Array.from(seenWords);
      return seenWordsArray[Math.floor(Math.random() * seenWordsArray.length)];
    }
    
    // 70% chance to show a new word
    const availableWords = wordBank.filter(word => !seenWords.has(word));
    if (availableWords.length === 0) {
      // If we've used all words, start recycling
      return wordBank[Math.floor(Math.random() * wordBank.length)];
    }
    
    return availableWords[Math.floor(Math.random() * availableWords.length)];
  };

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setLives(3);
    setWordCount(0);
    setSeenWords(new Set());
    showNextWord();
  };

  const showNextWord = () => {
    const word = getRandomWord();
    setCurrentWord(word);
    setWordCount(prev => prev + 1);
  };

  const handleAnswer = (hasSeenBefore: boolean) => {
    const actuallySeenBefore = seenWords.has(currentWord);
    const correct = hasSeenBefore === actuallySeenBefore;

    if (correct) {
      setScore(score + 1);
    } else {
      const newLives = lives - 1;
      setLives(newLives);
      
      if (newLives <= 0) {
        endGame();
        return;
      }
    }

    // Add word to seen set if it's new
    if (!actuallySeenBefore) {
      setSeenWords(prev => new Set([...prev, currentWord]));
    }

    showNextWord();
  };

  const endGame = () => {
    setGameState('results');
    saveScore('verbalMemory', score);
    saveTestAttempt('verbalMemory', score);
  };

  const resetGame = () => {
    setGameState('instructions');
    setScore(0);
    setLives(3);
    setWordCount(0);
    setSeenWords(new Set());
    setCurrentWord('');
  };

  if (gameState === 'instructions') {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-xl sm:text-2xl">
            <Type className="h-5 w-5 sm:h-6 sm:w-6" />
            Verbal Memory Test
          </CardTitle>
          <CardDescription className="text-sm sm:text-base">
            Remember which words you've seen before
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Instructions:</h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li>• Words will appear one at a time</li>
              <li>• Click "SEEN" if you've seen the word before in this test</li>
              <li>• Click "NEW" if it's the first time seeing this word</li>
              <li>• You have 3 lives - wrong answers cost a life</li>
              <li>• See how many words you can correctly identify</li>
            </ul>
          </div>
          <Button onClick={startGame} className="w-full" size="lg">
            Start Test
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (gameState === 'results') {
    const accuracy = wordCount > 0 ? Math.round((score / wordCount) * 100) : 0;
    
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-xl sm:text-2xl">Test Complete!</CardTitle>
          <CardDescription className="text-sm sm:text-base">
            Your verbal memory results
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="text-center p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
              <div className="text-xl sm:text-2xl font-bold text-teal-600">{score}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Correct Answers</div>
            </div>
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-xl sm:text-2xl font-bold text-green-600">{accuracy}%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Accuracy</div>
            </div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-base sm:text-lg text-gray-600 dark:text-gray-400">
              {wordCount} total words • {seenWords.size} unique words seen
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
            <CardTitle className="text-xl sm:text-2xl">Verbal Memory</CardTitle>
            <CardDescription className="text-sm sm:text-base">
              Have you seen this word before in this test?
            </CardDescription>
          </div>
          <div className="text-center sm:text-right w-full sm:w-auto">
            <div className="text-sm text-gray-600 dark:text-gray-400">Lives</div>
            <div className="text-xl font-bold">{'❤️'.repeat(lives)}</div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 sm:space-y-8 p-4 sm:p-6">
        <div className="text-center py-8 sm:py-12 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="text-3xl sm:text-5xl font-bold text-gray-800 dark:text-gray-200 mb-4 break-words px-4">
            {currentWord}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Word #{wordCount}
          </div>
        </div>

        <div className="space-y-2">
          <Button
            onClick={() => handleAnswer(true)}
            className="w-full h-12 sm:h-16 text-base sm:text-lg bg-blue-600 hover:bg-blue-700"
          >
            SEEN
          </Button>
          <Button
            onClick={() => handleAnswer(false)}
            className="w-full h-12 sm:h-16 text-base sm:text-lg bg-green-600 hover:bg-green-700"
          >
            NEW
          </Button>
        </div>

        <div className="text-center text-sm text-gray-600 dark:text-gray-400">
          Score: {score} • Unique words remembered: {seenWords.size}
        </div>
      </CardContent>
    </Card>
  );
};

export default VerbalMemoryTest;
