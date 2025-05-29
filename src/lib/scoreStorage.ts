
// Local storage utilities for managing test scores
export interface Scores extends Record<string, number> {
  reactionTime?: number;
  visualMemory?: number;
  sequenceMemory?: number;
  aimTrainer?: number;
  numberMemory?: number;
  verbalMemory?: number;
}

export const getScores = (): Scores => {
  try {
    const saved = localStorage.getItem('humanBenchmarkScores');
    return saved ? JSON.parse(saved) : {};
  } catch (error) {
    console.error('Error loading scores:', error);
    return {};
  }
};

export const saveScore = (testType: keyof Scores, score: number): void => {
  try {
    const scores = getScores();
    const currentBest = scores[testType];
    
    // Save only if it's a new record (lower is better for reaction time, higher for others)
    const isNewRecord = testType === 'reactionTime' 
      ? !currentBest || score < currentBest
      : !currentBest || score > currentBest;
    
    if (isNewRecord) {
      scores[testType] = score;
      localStorage.setItem('humanBenchmarkScores', JSON.stringify(scores));
    }
  } catch (error) {
    console.error('Error saving score:', error);
  }
};

export const resetScores = (): void => {
  try {
    localStorage.removeItem('humanBenchmarkScores');
  } catch (error) {
    console.error('Error resetting scores:', error);
  }
};

export const getTestHistory = (testType: keyof Scores): number[] => {
  try {
    const saved = localStorage.getItem(`${testType}History`);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error('Error loading test history:', error);
    return [];
  }
};

export const saveTestAttempt = (testType: keyof Scores, score: number): void => {
  try {
    const history = getTestHistory(testType);
    history.push(score);
    
    // Keep only last 50 attempts
    if (history.length > 50) {
      history.shift();
    }
    
    localStorage.setItem(`${testType}History`, JSON.stringify(history));
  } catch (error) {
    console.error('Error saving test attempt:', error);
  }
};
