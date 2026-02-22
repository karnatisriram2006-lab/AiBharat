'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Topic } from '@/lib/types';
import { calculateRetrievability } from '@/lib/memory';
import { eachDayOfInterval, subDays, format, isSameDay, startOfWeek, endOfWeek, eachWeekOfInterval, addDays } from 'date-fns';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface CognitiveHeatmapProps {
  topics: Topic[];
}

const getDailyAverageRetrievability = (topics: Topic[], days: Date[]): Map<string, number> => {
  const dailyAverages = new Map<string, number>();

  days.forEach(day => {
    const dailyScores = topics.map(topic => {
      const daysSinceReview = Math.max(0, (day.getTime() - new Date(topic.lastReviewedAt).getTime()) / (1000 * 3600 * 24));
      return Math.exp(-daysSinceReview / topic.stabilityScore);
    });

    const average = dailyScores.reduce((a, b) => a + b, 0) / (dailyScores.length || 1);
    dailyAverages.set(format(day, 'yyyy-MM-dd'), average);
  });

  return dailyAverages;
};

export function CognitiveHeatmap({ topics }: CognitiveHeatmapProps) {
  const today = new Date();
  const days = eachDayOfInterval({ start: subDays(today, 59), end: today });
  const dailyAverages = getDailyAverageRetrievability(topics, days);

  const weeks = eachWeekOfInterval({ start: subDays(today, 59), end: today }, { weekStartsOn: 1 });

  const getColor = (retrievability: number) => {
    if (retrievability < 0.4) return 'bg-secondary/20 text-secondary';
    if (retrievability < 0.7) return 'bg-primary/20 text-primary';
    return 'bg-primary/40 text-primary';
  };
  
  const getIntensityStyle = (retrievability: number | undefined): React.CSSProperties => {
    if (retrievability === undefined) return { opacity: 0.1 };
    
    if (retrievability < 0.4) return { opacity: Math.max(0.2, retrievability / 0.4) };
    if (retrievability < 0.7) return { opacity: Math.max(0.2, (retrievability - 0.4) / 0.3 * 0.8 + 0.2) };
    return { opacity: Math.max(0.4, (retrievability - 0.7) / 0.3 * 0.6 + 0.4) };
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-lg">Cognitive Consistency</CardTitle>
        <CardDescription>Recall probability over the last 60 days.</CardDescription>
      </CardHeader>
      <CardContent>
        <TooltipProvider>
          <div className="grid grid-cols-7 gap-1 md:grid-cols-10 md:gap-1.5">
            {days.map(day => {
              const dayStr = format(day, 'yyyy-MM-dd');
              const average = dailyAverages.get(dayStr);
              return (
                <Tooltip key={dayStr}>
                  <TooltipTrigger asChild>
                    <div
                      className={`aspect-square rounded-[3px] ${average !== undefined ? getColor(average) : 'bg-muted/20'}`}
                      style={getIntensityStyle(average)}
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{format(day, 'MMMM d, yyyy')}</p>
                    {average !== undefined && <p>Recall Probability: {(average * 100).toFixed(0)}%</p>}
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
