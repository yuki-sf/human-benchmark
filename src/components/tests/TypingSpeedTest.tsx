import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { saveScore, saveTestAttempt } from '@/lib/scoreStorage';
import { Keyboard } from 'lucide-react';


type GameState = 'instructions' | 'ready' | 'typing' | 'results';
type Mode = 'basic' | 'normal';

interface TypingDataPoint {
  time: number;
  wpm: number;
  hasError: boolean;
}

const basicTexts = [
  "the warm wind blew gently through the trees while birds chirped in the distance and the sun cast golden light across the quiet field where they had spent the afternoon together",
"she sat on the old wooden bench near the pond and watched the ducks swim in circles while the sky above turned from bright blue to soft shades of orange and pink",
"they walked along the empty beach with waves crashing beside them and their footprints slowly fading behind them as the tide moved higher with each passing moment",
"he opened the small notebook he kept in his backpack and began writing about the day he had just experienced full of laughter quiet moments and peaceful walks",
"the forest path was covered in leaves and the sound of their steps was soft and steady as they moved deeper into the trees surrounded by the calm of nature",
"she stood by the open window breathing in the fresh air and listening to the distant sound of children playing and birds calling to one another in the trees",
"they sat under the big oak tree sharing stories and memories while the breeze gently moved the grass and the sun warmed their faces through the soft afternoon haze",
"he watched the rain fall on the glass roof above him feeling calm as each drop tapped softly and slowly made small trails down toward the edge of the window",
"the garden was full of color and scent with flowers in bloom and butterflies fluttering between petals while bees hummed lazily in the warm afternoon sunlight",
"she took a walk around the quiet lake where the water was still and clear reflecting the sky above and the trees lining the shore like a perfect mirror",
"they enjoyed the simple moment of sitting together in silence listening to the wind move through the tall grass and the leaves rustling gently in the trees above",
"he climbed the small hill behind the house and looked out over the rooftops and fields watching the sky change color as the sun slowly dipped below the horizon",
"the soft sound of the stream filled the air as she dipped her fingers into the cool water and watched the ripples stretch outward across the surface",
"they wandered through the meadow picking wildflowers and talking about dreams they once had while the sun made their shadows dance across the open ground",
"she opened the book and read quietly to herself as the world outside faded away and only the soft voice in her mind and the turning of pages remained",
"he sat on the porch with a cup of tea in hand watching the clouds roll by while birds flew overhead and the world moved gently around him",
"they rode their bicycles down the country road with the wind in their hair and laughter trailing behind them like music through the open air",
"she leaned back on the grass looking up at the sky where clouds drifted slowly across the blue and time seemed to pause just for a little while",
"the old dog lay near the fire sleeping soundly while the house was filled with quiet warmth and the scent of bread baking in the oven",
"he walked through the empty field under the pale morning sky with dew on the grass and a calm silence that made him feel at peace",
"she placed a blanket on the hill and lay back to watch the stars as they appeared one by one in the dark sky like tiny glowing sparks",
"they walked along the dirt road passing fences and fields full of tall grass while birds called from the distance and the evening light grew soft",
"he looked out the window as the train moved through the countryside with rows of trees and quiet towns passing by in a steady peaceful rhythm",
"she lit a candle on the table and sat quietly thinking about the day while the small flame danced gently in the still air of the room",
"the sun rose slowly over the mountains casting long shadows across the valley and bringing warmth and light to the quiet village below",
];

const normalTexts = [
  "The sun dipped below the horizon, casting golden light across the field, while birds chirped their final songs of the day and a breeze rustled the trees gently.",
"She placed the photograph back in the drawer, whispering, 'Maybe some memories are best left untouched,' and closed it slowly with a sigh.",
"They walked along the shoreline, waves crashing at their feet, as the sky turned pink and orange, signaling the end of another summer day.",
"His favorite quote was, 'The journey of a thousand miles begins with a single step.' He kept it on a note taped to his laptop screen.",
"At exactly 6:45 PM, the streetlights flickered on, one by one, illuminating the quiet road that led to the small coffee shop on the corner.",
"She sipped her coffee, glanced out the window, and smiled as the first snowflakes began to fall — soft, silent, and full of promise.",
"The room was filled with books, scattered notes, and a sense of calm. A single candle burned on the desk, casting flickering shadows on the wall.",
"He pressed play on the old cassette player, and the sound of 80s rock filled the garage, bringing back memories of road trips and late-night adventures.",
"They spent Saturday mornings walking through the farmer's market, buying fresh bread, honey, and handmade soap from friendly local vendors.",
"She looked up at the stars and said, 'If I could bottle this moment, I’d carry it with me forever,' her voice barely louder than a whisper.",
"A sudden clap of thunder shook the windows, and the lights flickered twice before going out completely, plunging the room into silence.",
"He typed the final words of his novel, leaned back, and stared at the blinking cursor. After 93,000 words, it was finally done.",
"The cafe was busy, filled with the aroma of espresso, the sound of soft jazz, and the hum of quiet conversations from regulars and tourists alike.",
"Her watch read 3:27 PM when she arrived at the station, just in time to see the train pull away, leaving a swirl of dust and disappointment.",
"They had exactly three minutes to grab their bags, check out of the hotel, and run for the bus that was already honking outside the gate.",
"He handed her a note that simply read, 'You were right. I’m sorry.' It was short, but after all they’d been through, it was enough.",
"With every mile they drove, the city lights faded further behind them and the open road stretched ahead, wide and full of unknown possibilities.",
"She stood in the museum, staring at a painting titled 'The Quiet Storm,' wondering how something so still could feel so alive.",
"The forest trail was slick with rain, the air thick with fog, and yet there was something peaceful about being completely surrounded by trees.",
"At 7:03 AM, his alarm rang for the third time. He groaned, rolled over, and finally decided to face the day he had been dreading.",
"The message was clear: 'Do not return after dark.' But curiosity got the better of him, and by 9:15 PM, he was already deep in the woods.",
"She rewound the old VHS tape and smiled as childhood memories flickered across the TV screen — birthday parties, snow days, and silly dances in the living room.",
"He checked the map again. According to the GPS, they were still five miles away from the cabin, and the sun was already starting to set.",
"The door creaked open slowly, revealing a dusty room full of forgotten items, broken clocks, faded letters, and a thick silence that felt almost sacred.",
"At midnight, the clock chimed twelve times, echoing through the empty hallway as she stood there, holding her breath and waiting for something to happen.",
];

const TypingSpeedTest = () => {
  const [gameState, setGameState] = useState<GameState>('instructions');
  const [mode, setMode] = useState<Mode>('basic');
  const [testText, setTestText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [startTime, setStartTime] = useState<number>(0);
  const [endTime, setEndTime] = useState<number>(0);
  const [wpm, setWpm] = useState<number>(0);
  const [currentWpm, setCurrentWpm] = useState<number>(0);
  const [accuracy, setAccuracy] = useState<number>(0);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [totalErrors, setTotalErrors] = useState<number>(0);
  const [uncorrectedErrors, setUncorrectedErrors] = useState<number>(0);
  const [usedTexts, setUsedTexts] = useState<string[]>([]);
  const [typingData, setTypingData] = useState<TypingDataPoint[]>([]);
  const [currentSecond, setCurrentSecond] = useState<number>(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const getRandomTestSet = (selectedMode: Mode) => {
    const texts = selectedMode === 'basic' ? basicTexts : normalTexts;
    const availableTexts = texts.filter(text => !usedTexts.includes(text));
    
    // Reset used texts if all have been used
    const textsToChooseFrom = availableTexts.length > 0 ? availableTexts : texts;
    const randomIndex = Math.floor(Math.random() * textsToChooseFrom.length);
    const selectedText = textsToChooseFrom[randomIndex];
    
    // Update used texts
    if (availableTexts.length === 0) {
      setUsedTexts([selectedText]);
    } else {
      setUsedTexts(prev => [...prev, selectedText]);
    }
    
    return selectedText;
  };

  const calculateCurrentWpm = (inputLength: number, timeElapsed: number) => {
    if (timeElapsed === 0 || inputLength === 0) return 0;
    const timeInMinutes = timeElapsed / 60000;
    const wordsTyped = inputLength / 5; // Standard WPM calculation: 5 characters = 1 word
    return Math.round(wordsTyped / timeInMinutes) || 0;
  };

  const startTest = () => {
    const randomText = getRandomTestSet(mode);
    setTestText(randomText);
    setUserInput('');
    setCurrentIndex(0);
    setTotalErrors(0);
    setUncorrectedErrors(0);
    setCurrentWpm(0);
    setTypingData([]);
    setCurrentSecond(0);
    setGameState('ready');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const currentTime = Date.now();
    
    if (gameState === 'ready' && value.length === 1) {
      setStartTime(currentTime);
      setGameState('typing');
      
      // Start interval to record WPM every second
      intervalRef.current = setInterval(() => {
        const timeElapsed = Date.now() - startTime;
        const secondsElapsed = Math.floor(timeElapsed / 1000);
        
        if (secondsElapsed > currentSecond) {
          setCurrentSecond(secondsElapsed);
          const newWpm = calculateCurrentWpm(userInput.length, timeElapsed);
          
          setTypingData(prev => [...prev, {
            time: secondsElapsed,
            wpm: newWpm,
            hasError: false
          }]);
        }
      }, 100);
    }

    if (gameState === 'typing') {
      const prevLength = userInput.length;
      setUserInput(value);
      setCurrentIndex(value.length);

      // Count errors when user types a character
      if (value.length > prevLength) {
        const newCharIndex = value.length - 1;
        const hasError = newCharIndex < testText.length && value[newCharIndex] !== testText[newCharIndex];
        
        if (hasError) {
          setTotalErrors(prev => prev + 1);
          
          // Mark error in the most recent typing data point
          setTypingData(prev => {
            if (prev.length > 0) {
              const updated = [...prev];
              updated[updated.length - 1] = { ...updated[updated.length - 1], hasError: true };
              return updated;
            }
            return prev;
          });
        }
      }

      // Update current WPM display
      const timeElapsed = currentTime - startTime;
      const immediateWpm = calculateCurrentWpm(value.length, timeElapsed);
      setCurrentWpm(immediateWpm);

      if (value.length === testText.length) {
        finishTest(value);
      }
    }
  };

  const finishTest = (finalInput: string) => {
    const endTime = Date.now();
    setEndTime(endTime);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    const timeInMinutes = (endTime - startTime) / 60000;
    const wordsTyped = finalInput.length / 5; // Standard WPM calculation
    const calculatedWpm = Math.round(wordsTyped / timeInMinutes);
    
    let correctChars = 0;
    let finalUncorrectedErrors = 0;
    
    for (let i = 0; i < Math.min(finalInput.length, testText.length); i++) {
      if (finalInput[i] === testText[i]) {
        correctChars++;
      } else {
        finalUncorrectedErrors++;
      }
    }
    
    const calculatedAccuracy = Math.round((correctChars / testText.length) * 100);
    
    setWpm(calculatedWpm);
    setAccuracy(calculatedAccuracy);
    setUncorrectedErrors(finalUncorrectedErrors);
    setGameState('results');
    
    saveScore('typingSpeed', calculatedWpm);
    saveTestAttempt('typingSpeed', calculatedWpm);
  };

  const resetTest = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setGameState('instructions');
    setTestText('');
    setUserInput('');
    setCurrentIndex(0);
    setWpm(0);
    setCurrentWpm(0);
    setAccuracy(0);
    setTotalErrors(0);
    setUncorrectedErrors(0);
    setTypingData([]);
    setCurrentSecond(0);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const renderText = () => {
    return testText.split('').map((char, index) => {
      let className = 'text-gray-500 dark:text-gray-400';
      
      if (index < currentIndex) {
        if (userInput[index] === char) {
          className = 'text-green-600 bg-green-100 dark:bg-green-900/30';
        } else {
          className = 'text-red-600 bg-red-100 dark:bg-red-900/30';
        }
      } else if (index === currentIndex) {
        className = 'bg-blue-200 dark:bg-blue-800 border-l-2 border-blue-500';
      }
      
      return (
        <span key={index} className={className}>
          {char}
        </span>
      );
    });
  };

  if (gameState === 'instructions') {
    return (
      <Card className="max-w-3xl mx-auto bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-0 shadow-xl typing-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Keyboard className="h-6 w-6 text-amber-600" />
            Typing Speed Test
          </CardTitle>
          <CardDescription className="text-lg">
            Test your typing speed and accuracy
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Select Mode:</h3>
            <div className="flex gap-4">
              <Button
                variant={mode === 'basic' ? 'default' : 'outline'}
                onClick={() => setMode('basic')}
                className="flex-1"
              >
                Basic Mode
              </Button>
              <Button
                variant={mode === 'normal' ? 'default' : 'outline'}
                onClick={() => setMode('normal')}
                className="flex-1"
              >
                Normal Mode
              </Button>
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">
              {mode === 'basic' ? 'Simple sentences with lowercase letters only' : 'Advanced text with capital letters, punctuation, and numbers'}
            </div>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Instructions:</h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li>• A random text passage will be displayed</li>
              <li>• Type the text as accurately and quickly as possible</li>
              <li>• Green highlights indicate correct characters</li>
              <li>• Red highlights indicate mistakes</li>
              <li>• Your WPM will be calculated in real-time</li>
              <li>• You can complete the test even with errors</li>
            </ul>
          </div>
          <Button onClick={startTest} className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700" size="lg">
            Start Test
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (gameState === 'results') {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <Card className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-0 shadow-xl typing-card">
          <CardHeader>
            <CardTitle className="text-2xl">Test Complete!</CardTitle>
            <CardDescription className="text-lg">
              Your typing performance results
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                <div className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-2">{wpm}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">WPM</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-200 dark:border-green-800">
                <div className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">{accuracy}%</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Accuracy</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 rounded-xl border border-red-200 dark:border-red-800">
                <div className="text-3xl font-bold bg-gradient-to-r from-red-600 to-rose-600 bg-clip-text text-transparent mb-2">{totalErrors}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Total Errors</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 rounded-xl border border-purple-200 dark:border-purple-800">
                <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent mb-2">{uncorrectedErrors}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Uncorrected</div>
              </div>
            </div>
            
            <div className="flex gap-3">
              <Button onClick={resetTest} variant="outline" className="flex-1 border-2 hover:border-amber-400">
                Try Again
              </Button>
              <Button onClick={() => window.location.href = '/'} className="flex-1 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700">
                Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      
      </div>
    );
  }

  return (
    <Card className="max-w-5xl mx-auto bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-0 shadow-xl typing-card">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-2xl">Type the following text:</CardTitle>
            <CardDescription className="text-lg">
              {gameState === 'ready' ? 'Click in the text area and start typing!' : 'Keep typing...'}
            </CardDescription>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-amber-600">{currentWpm}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">WPM</div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="p-8 bg-gray-50 dark:bg-gray-800 rounded-xl border-2 border-gray-200 dark:border-gray-700">
          <div className="text-2xl leading-relaxed font-mono whitespace-pre-wrap">
            {renderText()}
          </div>
        </div>
        
        <textarea
          value={userInput}
          onChange={handleInputChange}
          className="w-full p-4 text-xl font-mono border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 resize-none focus:border-amber-500 focus:outline-none"
          rows={4}
          placeholder={gameState === 'ready' ? "Start typing here..." : "Continue typing..."}
          disabled={gameState !== 'ready' && gameState !== 'typing'}
          autoFocus
        />
      </CardContent>
    </Card>
  );
};

export default TypingSpeedTest;
