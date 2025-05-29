
import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { generateBenchmarkData, getUserPercentile, getBenchmarkStats } from '@/lib/benchmarkData';

interface BenchmarkChartProps {
  testType: 'reactionTime' | 'visualMemory' | 'sequenceMemory' | 'aimTrainer' | 'numberMemory' | 'verbalMemory' | 'typingSpeed' | 'chimpTest';
  userScore?: number;
  title: string;
}

const BenchmarkChart = ({ testType, userScore, title }: BenchmarkChartProps) => {
  const { benchmarkData, chartData, userPercentile, stats } = useMemo(() => {
    const allBenchmarkData = generateBenchmarkData();
    const data = allBenchmarkData[testType] || [];
    const isLowerBetter = testType === 'reactionTime';
    
    // Create smooth curve data points with extended range for user scores
    const sortedData = [...data].sort((a, b) => a - b);
    let min = Math.min(...sortedData);
    let max = Math.max(...sortedData);
    
    // Extend range if user score is outside the benchmark data range
    if (userScore !== undefined) {
      min = Math.min(min, userScore - 1);
      max = Math.max(max, userScore + 1);
      
      // Add some padding around the range
      const padding = (max - min) * 0.15;
      min = Math.max(0, min - padding);
      max = max + padding;
    }
    
    const step = (max - min) / 50; // 50 points for smooth curve
    
    const curveData = [];
    for (let i = 0; i <= 50; i++) {
      const value = min + i * step;
      const count = sortedData.filter(score => 
        score >= value - step/2 && score < value + step/2
      ).length;
      
      // Smooth the curve using simple moving average
      const smoothingWindow = 3;
      let smoothedCount = count;
      if (i >= smoothingWindow && i <= 50 - smoothingWindow) {
        let sum = 0;
        for (let j = -smoothingWindow; j <= smoothingWindow; j++) {
          const neighborValue = min + (i + j) * step;
          sum += sortedData.filter(score => 
            score >= neighborValue - step/2 && score < neighborValue + step/2
          ).length;
        }
        smoothedCount = sum / (smoothingWindow * 2 + 1);
      }
      
      curveData.push({
        value: Math.round(value * 10) / 10, // Round to 1 decimal place for better precision
        count: Math.round(smoothedCount * 2), // Multiply for better visibility
        density: smoothedCount / data.length * 100
      });
    }
    
    const percentile = userScore !== undefined ? getUserPercentile(userScore, data, isLowerBetter) : 0;
    const benchmarkStats = getBenchmarkStats(data);
    
    return {
      benchmarkData: data,
      chartData: curveData,
      userPercentile: percentile,
      stats: benchmarkStats
    };
  }, [testType, userScore]);

  const getScoreUnit = () => {
    switch (testType) {
      case 'reactionTime':
        return 'ms';
      case 'aimTrainer':
        return ' targets/min';
      case 'typingSpeed':
        return ' WPM';
      default:
        return '';
    }
  };

  const getChartTitle = () => {
    const unit = getScoreUnit();
    return `${title} Distribution${unit ? ` (${unit.trim()})` : ''}`;
  };

  const formatUserScore = (score: number) => {
    return `${score}${getScoreUnit()}`;
  };

  const getGradientColors = () => {
    switch (testType) {
      case 'reactionTime':
        return { from: '#3b82f6', to: '#1d4ed8' };
      case 'visualMemory':
        return { from: '#8b5cf6', to: '#7c3aed' };
      case 'sequenceMemory':
        return { from: '#10b981', to: '#059669' };
      case 'aimTrainer':
        return { from: '#ef4444', to: '#dc2626' };
      case 'numberMemory':
        return { from: '#6366f1', to: '#4f46e5' };
      case 'verbalMemory':
        return { from: '#14b8a6', to: '#0d9488' };
      case 'typingSpeed':
        return { from: '#f59e0b', to: '#d97706' };
      case 'chimpTest':
        return { from: '#f97316', to: '#dc2626' };
      default:
        return { from: '#6b7280', to: '#4b5563' };
    }
  };

  const colors = getGradientColors();

  // Show message if no user score is available
  if (userScore === undefined) {
    return (
      <Card className="w-full bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-0 shadow-lg">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
            {getChartTitle()}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full flex items-center justify-center">
            <div className="text-center p-8 bg-gray-50 dark:bg-gray-800 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600">
              <div className="text-lg text-gray-600 dark:text-gray-400 mb-2">📊</div>
              <div className="text-gray-700 dark:text-gray-300 font-medium">
                Please complete the test to see your benchmark
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                Your performance will be compared to other users
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-0 shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
          {getChartTitle()}
        </CardTitle>
        <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">
          Your score: <span className="font-bold" style={{ color: colors.from }}>{formatUserScore(userScore)}</span> 
          <span className="ml-1">(Better than {userPercentile}% of users)</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`gradient-${testType}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={colors.from} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={colors.to} stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="value" 
                fontSize={12}
                axisLine={false}
                tickLine={false}
                className="text-gray-500"
                interval="preserveStartEnd"
                tickFormatter={(value) => value.toString()}
                type="number"
                scale="linear"
                domain={['dataMin', 'dataMax']}
              />
              <YAxis 
                fontSize={12}
                axisLine={false}
                tickLine={false}
                className="text-gray-500"
                width={40}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                  backdropFilter: 'blur(10px)'
                }}
                formatter={(value: any) => [`${Math.round(value)} users`, 'Count']}
                labelFormatter={(label) => `Score: ${label}${getScoreUnit()}`}
              />
              <Area 
                type="monotone" 
                dataKey="count" 
                stroke={colors.from}
                strokeWidth={3}
                fill={`url(#gradient-${testType})`}
                fillOpacity={1}
              />
              <ReferenceLine 
                x={userScore} 
                stroke={colors.from}
                strokeWidth={4}
                strokeDasharray="8 4"
                opacity={0.9}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: 'Min', value: stats.min },
            { label: '25th %', value: stats.p25 },
            { label: 'Median', value: stats.median },
            { label: '75th %', value: stats.p75 },
            { label: 'Max', value: stats.max }
          ].map((stat, index) => (
            <div key={stat.label} className="text-center p-3 bg-white/50 dark:bg-gray-800/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50">
              <div className="font-bold text-gray-900 dark:text-gray-100 text-lg">
                {Math.round(stat.value)}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-1">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default BenchmarkChart;
