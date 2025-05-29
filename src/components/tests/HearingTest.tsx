
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { saveScore, saveTestAttempt } from '@/lib/scoreStorage';
import { Volume2, VolumeX } from 'lucide-react';

type GameState = 'instructions' | 'playing' | 'input' | 'results';

const HearingTest = () => {
  const [gameState, setGameState] = useState<GameState>('instructions');
  const [currentFrequency, setCurrentFrequency] = useState<number>(8000);
  const [highestFrequency, setHighestFrequency] = useState<number>(20000);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [oscillator, setOscillator] = useState<OscillatorNode | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    return () => {
      if (oscillator) {
        oscillator.stop();
        oscillator.disconnect();
      }
      if (audioContext) {
        audioContext.close();
      }
    };
  }, [oscillator, audioContext]);

  const initAudio = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      setAudioContext(ctx);
      return ctx;
    } catch (error) {
      console.error('Audio not supported:', error);
      return null;
    }
  };

  const playFrequency = (frequency: number) => {
    if (!audioContext) return;

    // Stop previous oscillator
    if (oscillator) {
      oscillator.stop();
      oscillator.disconnect();
    }

    const osc = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    osc.frequency.setValueAtTime(frequency, audioContext.currentTime);
    osc.type = 'sine';
    
    // Set volume to 30% to prevent ear damage
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    
    osc.start();
    setOscillator(osc);
    setIsPlaying(true);
    
    // Stop after 2 seconds
    setTimeout(() => {
      osc.stop();
      osc.disconnect();
      setIsPlaying(false);
      setOscillator(null);
    }, 2000);
  };

  const startTest = () => {
    const ctx = initAudio();
    if (!ctx) {
      alert('Audio is not supported in your browser');
      return;
    }
    
    setGameState('playing');
    setCurrentFrequency(8000);
    setTimeout(() => {
      playFrequency(8000);
    }, 500);
  };

  const handleCanHear = () => {
    if (gameState !== 'playing') return;
    
    const nextFreq = currentFrequency + 1000;
    if (nextFreq > 20000) {
      setHighestFrequency(currentFrequency);
      finishTest();
    } else {
      setCurrentFrequency(nextFreq);
      setTimeout(() => {
        playFrequency(nextFreq);
      }, 1000);
    }
  };

  const handleCannotHear = () => {
    setHighestFrequency(currentFrequency - 1000);
    finishTest();
  };

  const finishTest = () => {
    if (oscillator) {
      oscillator.stop();
      oscillator.disconnect();
    }
    setGameState('results');
    saveScore('hearingTest', highestFrequency);
    saveTestAttempt('hearingTest', highestFrequency);
  };

  const resetTest = () => {
    if (oscillator) {
      oscillator.stop();
      oscillator.disconnect();
    }
    if (audioContext) {
      audioContext.close();
    }
    setGameState('instructions');
    setCurrentFrequency(8000);
    setHighestFrequency(20000);
    setAudioContext(null);
    setOscillator(null);
    setIsPlaying(false);
  };

  const getAgeRange = (frequency: number) => {
    if (frequency >= 17000) return "< 18 years";
    if (frequency >= 15000) return "18-24 years";
    if (frequency >= 12000) return "25-40 years";
    if (frequency >= 10000) return "40-50 years";
    if (frequency >= 8000) return "50+ years";
    return "Check your speakers";
  };

  if (gameState === 'instructions') {
    return (
      <Card className="max-w-2xl mx-auto bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Volume2 className="h-6 w-6 text-blue-600" />
            Hearing Test
          </CardTitle>
          <CardDescription className="text-lg">
            Test your high frequency hearing range
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Instructions:</h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li>• Make sure your volume is at a comfortable level</li>
              <li>• Use headphones for best results</li>
              <li>• You'll hear high-pitched tones starting from 8kHz</li>
              <li>• Click "I can hear it" if you hear the tone</li>
              <li>• Click "I can't hear it" when you can no longer hear anything</li>
              <li>• ⚠️ Stop if you experience any discomfort</li>
            </ul>
          </div>
          
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <div className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
              <VolumeX className="h-5 w-5" />
              <span className="font-medium">Important: Start with low volume!</span>
            </div>
          </div>
          
          <Button onClick={startTest} className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700" size="lg">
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
            Your hearing range results
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center p-8 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
            <div className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
              {highestFrequency >= 1000 ? `${highestFrequency/1000}kHz` : `${highestFrequency}Hz`}
            </div>
            <div className="text-xl text-gray-600 dark:text-gray-400 mb-2">Highest Frequency</div>
            <div className="text-lg text-blue-600 dark:text-blue-400 font-medium">
              Typical for: {getAgeRange(highestFrequency)}
            </div>
          </div>
          
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            <p>Note: This is a basic test. For medical concerns, consult an audiologist.</p>
          </div>
          
          <div className="flex gap-3">
            <Button onClick={resetTest} variant="outline" className="flex-1 border-2 hover:border-blue-400">
              Try Again
            </Button>
            <Button onClick={() => window.location.href = '/'} className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700">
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
        <CardTitle className="text-2xl flex items-center gap-2">
          <Volume2 className="h-6 w-6" />
          Testing {currentFrequency >= 1000 ? `${currentFrequency/1000}kHz` : `${currentFrequency}Hz`}
        </CardTitle>
        <CardDescription className="text-lg">
          {isPlaying ? 'Listen carefully...' : 'Click your response below'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center p-8 bg-gray-100 dark:bg-gray-800 rounded-xl">
          <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center ${isPlaying ? 'animate-pulse bg-blue-500' : 'bg-gray-400'}`}>
            <Volume2 className="h-8 w-8 text-white" />
          </div>
          <div className="mt-4 text-lg font-medium">
            {isPlaying ? 'Playing tone...' : 'Ready for your response'}
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <Button 
            onClick={handleCanHear}
            disabled={isPlaying}
            className="h-16 bg-green-500 hover:bg-green-600 text-lg font-medium"
          >
            I Can Hear It
          </Button>
          <Button 
            onClick={handleCannotHear}
            disabled={isPlaying}
            variant="destructive"
            className="h-16 text-lg font-medium"
          >
            I Can't Hear It
          </Button>
        </div>
        
        <div className="text-center text-sm text-gray-600 dark:text-gray-400">
          <p>Be honest - only click "I can hear it" if you clearly hear the tone</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default HearingTest;
