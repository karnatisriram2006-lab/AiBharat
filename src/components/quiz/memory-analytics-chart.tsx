'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { QuizResult } from '@/lib/actions';
import { differenceInDays, parseISO, formatDistanceToNowStrict } from 'date-fns';
import { Button } from '../ui/button';
import Link from 'next/link';
import { ArrowLeft, BrainCircuit } from 'lucide-react';
import { RetentionRing } from './retention-ring';

const generateChartData = (result: QuizResult) => {
  const { topicBefore, topicAfter, wasCorrect } = result;
  const data = [];
  const chartDays = 30;
  
  const beforeStability = topicBefore.stabilityScore;
  const afterStability = topicAfter.stabilityScore;

  for (let i = 0; i <= chartDays; i++) {
    const dayData: any = {
      name: `Day ${i}`,
      day: i,
    };
    
    // Natural forgetting from before state
    const naturalStrength = Math.exp(-i / beforeStability);
    dayData.natural = Math.max(0, naturalStrength);

    // Reinforced curve, applying the new stability score
    const reinforcedStrength = Math.exp(-i / afterStability);
    dayData.reinforced = Math.max(0, reinforcedStrength);

    data.push(dayData);
  }

  return data;
};

export function MemoryAnalyticsChart({ result }: { result: QuizResult }) {
  const { topicBefore, topicAfter, wasCorrect, retrievabilityBefore, retrievabilityAfter } = result;
  const chartData = generateChartData(result);
  
  const nextRevisionDistance = formatDistanceToNowStrict(parseISO(topicAfter.nextReviewAt));
  
  const stabilityShift = topicAfter.stabilityScore - topicBefore.stabilityScore;
  
  let insightText = '';
  let insightSubText = '';
  if (wasCorrect) {
    insightText = "Reinforcement Successful";
    insightSubText = `Stability increased by ${stabilityShift.toFixed(1)} points.`;
  } else {
    insightText = "Decay Counteracted";
    insightSubText = "This concept needs more frequent review to build stability.";
  }


  return (
    <div className="h-full w-full overflow-y-auto p-4 flex justify-center">
        <div className="w-full max-w-4xl animate-fade-in-up p-6 rounded-lg bg-surface backdrop-blur-lg border border-glass-border my-auto">
            <header className="mb-8 text-center">
                <h2 className="font-headline text-2xl text-primary">Cognitive Reinforcement Complete</h2>
                <p className="text-muted-foreground">Analysis for: {topicAfter.title}</p>
            </header>
            <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart
                data={chartData}
                margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
                >
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 1]} stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} unit="" tickFormatter={(val) => `${val * 100}%`} />
                <Tooltip
                    contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        borderColor: 'hsl(var(--border))',
                        borderRadius: 'var(--radius)',
                    }}
                    labelStyle={{
                        color: 'hsl(var(--foreground))'
                    }}
                    formatter={(value: number) => `${(value * 100).toFixed(0)}%`}
                />
                <defs>
                  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <Line
                    type="monotone"
                    dataKey="natural"
                    name="Projected Forgetting"
                    stroke="hsl(var(--muted-foreground))"
                    strokeWidth={2}
                    strokeDasharray="3 3"
                    dot={false}
                />
                 <Line
                    type="monotone"
                    dataKey="reinforced"
                    name="Reinforced Memory"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 6 }}
                    style={{ filter: 'url(#glow)' }}
                />
                </LineChart>
            </ResponsiveContainer>
            </div>
            <footer className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8 items-center text-center">
                <div className="space-y-2 flex flex-col items-center">
                    <p className="text-muted-foreground text-sm">Recall Probability</p>
                    <RetentionRing strength={retrievabilityAfter * 100} />
                     <p className="text-primary text-sm font-semibold">
                        {retrievabilityAfter >= retrievabilityBefore ? `+${((retrievabilityAfter - retrievabilityBefore) * 100).toFixed(0)}` : `${((retrievabilityAfter - retrievabilityBefore) * 100).toFixed(0)}`} pts
                     </p>
                </div>

                <div className="space-y-2">
                     <p className="text-muted-foreground text-sm">Cognitive Insight</p>
                     <p className="text-foreground/90 font-semibold text-lg">{insightText}</p>
                     <p className="text-muted-foreground text-sm">{insightSubText}</p>
                </div>
                 <div className="space-y-2">
                     <p className="text-muted-foreground text-sm">Next Assessment</p>
                     <div className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-primary/10 text-primary font-semibold">
                         <BrainCircuit className="h-4 w-4"/>
                         <span>in {nextRevisionDistance}</span>
                     </div>
                </div>
            </footer>
            <div className="mt-12 text-center">
                <Link href="/dashboard">
                    <Button>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Return to Workspace
                    </Button>
                </Link>
            </div>
        </div>
    </div>
  );
}
