
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ReactionTimeTest from '@/components/tests/ReactionTimeTest';
import VisualMemoryTest from '@/components/tests/VisualMemoryTest';
import SequenceMemoryTest from '@/components/tests/SequenceMemoryTest';
import AimTrainerTest from '@/components/tests/AimTrainerTest';
import NumberMemoryTest from '@/components/tests/NumberMemoryTest';
import VerbalMemoryTest from '@/components/tests/VerbalMemoryTest';
import TypingSpeedTest from '@/components/tests/TypingSpeedTest';
import ChimpTest from '@/components/tests/ChimpTest';

const TestPage = () => {
  const { testId } = useParams();
  const navigate = useNavigate();

  const getTestComponent = () => {
    switch (testId) {
      case 'reaction-time':
        return <ReactionTimeTest />;
      case 'visual-memory':
        return <VisualMemoryTest />;
      case 'sequence-memory':
        return <SequenceMemoryTest />;
      case 'aim-trainer':
        return <AimTrainerTest />;
      case 'number-memory':
        return <NumberMemoryTest />;
      case 'verbal-memory':
        return <VerbalMemoryTest />;
      case 'typing-speed':
        return <TypingSpeedTest />;
      case 'chimp-test':
        return <ChimpTest />;
      default:
        return <div>Test not found</div>;
    }
  };

  const getTestTitle = () => {
    switch (testId) {
      case 'reaction-time':
        return 'Reaction Time Test';
      case 'visual-memory':
        return 'Visual Memory Test';
      case 'sequence-memory':
        return 'Sequence Memory Test';
      case 'aim-trainer':
        return 'Aim Trainer';
      case 'number-memory':
        return 'Number Memory Test';
      case 'verbal-memory':
        return 'Verbal Memory Test';
      case 'typing-speed':
        return 'Typing Speed Test';
      case 'chimp-test':
        return 'Chimp Test';
      default:
        return 'Unknown Test';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={() => navigate('/')}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl border-2 hover:border-blue-400 transition-all duration-300 text-sm sm:text-base"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Back to Dashboard</span>
              <span className="sm:hidden">Back</span>
            </Button>
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-gray-200 dark:to-gray-400 bg-clip-text text-transparent">
              {getTestTitle()}
            </h1>
          </div>
          <Button
            variant="outline"
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl border-2 hover:border-blue-400 transition-all duration-300 text-sm sm:text-base w-full sm:w-auto justify-center"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </div>

        {/* Test Component */}
        <div className="w-full max-w-4xl mx-auto">
          {getTestComponent()}
        </div>
      </div>
    </div>
  );
};

export default TestPage;
