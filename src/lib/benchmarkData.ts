
// Generate random benchmark data for comparison
export interface BenchmarkData {
  reactionTime: number[];
  visualMemory: number[];
  sequenceMemory: number[];
  aimTrainer: number[];
  numberMemory: number[];
  verbalMemory: number[];
  typingSpeed: number[];
  chimpTest: number[];
}

// Seeded pseudo-random data keeps the illustrative benchmark stable between visits.
const createRandom = (seed: number) => () => {
  let value = seed += 0x6D2B79F5;
  value = Math.imul(value ^ value >>> 15, value | 1);
  value ^= value + Math.imul(value ^ value >>> 7, value | 61);
  return ((value ^ value >>> 14) >>> 0) / 4294967296;
};

const generateNormalData = (mean: number, stdDev: number, count: number, seed: number): number[] => {
  const data: number[] = [];
  const random = createRandom(seed);
  for (let i = 0; i < count; i++) {
    const u1 = random() || Number.EPSILON;
    const u2 = random();
    const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    const value = Math.max(0, Math.round(mean + z0 * stdDev));
    data.push(value);
  }
  return data.sort((a, b) => a - b);
};

export const generateBenchmarkData = (): BenchmarkData => {
  return {
    reactionTime: generateNormalData(250, 50, 1000, 101),
    visualMemory: generateNormalData(10, 2, 1000, 202),
    sequenceMemory: generateNormalData(15, 3, 1000, 303),
    aimTrainer: generateNormalData(85, 25, 1000, 404),
    numberMemory: generateNormalData(8, 3, 1000, 505),
    verbalMemory: generateNormalData(48, 12, 1000, 606),
    typingSpeed: generateNormalData(65, 20, 1000, 707),
    chimpTest: generateNormalData(11, 2, 1000, 808),
  };
};

export const getUserPercentile = (userScore: number, benchmarkData: number[], isLowerBetter = false): number => {
  if (benchmarkData.length === 0) return 50;
  
  let betterCount = 0;
  
  if (isLowerBetter) {
    // For reaction time, lower is better
    betterCount = benchmarkData.filter(score => userScore < score).length;
  } else {
    // For other tests, higher is better
    betterCount = benchmarkData.filter(score => userScore > score).length;
  }
  
  return Math.round((betterCount / benchmarkData.length) * 100);
};

export const getBenchmarkStats = (data: number[]) => {
  if (data.length === 0) return { min: 0, max: 0, median: 0, p25: 0, p75: 0 };
  
  const sorted = [...data].sort((a, b) => a - b);
  const len = sorted.length;
  
  return {
    min: sorted[0],
    max: sorted[len - 1],
    median: len % 2 === 0 ? (sorted[len / 2 - 1] + sorted[len / 2]) / 2 : sorted[Math.floor(len / 2)],
    p25: sorted[Math.floor(len * 0.25)],
    p75: sorted[Math.floor(len * 0.75)]
  };
};
