'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { Topic, Revision } from '@/lib/types';
import { addDays, differenceInDays, format } from 'date-fns';
import { Button } from '../ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface MemoryAnalyticsChartProps {
  initialTopic: Topic;
  finalState: {
    memoryStrength: number;
    revisionHistory: Revision[];
  };
}

const generateChartData = (initialTopic: Topic, finalHistory: Revision[]) => {
  const allRevisions = [
    { date: initialTopic.createdAt, memoryStrength: 25 }, // Assume initial strength
    ...finalHistory,
  ];

  const reinforcedData = allRevisions.map(rev => ({
    date: new Date(rev.date),
    reinforced: rev.memoryStrength,
  }));

  if (reinforcedData.length === 0) return [];
  
  const firstDate = reinforcedData[0].date;
  const lastDate = reinforcedData[reinforcedData.length - 1].date;
  const totalDays = differenceInDays(lastDate, firstDate);
  const chartDays = Math.max(totalDays + 7, 30); // Show at least 30 days or 7 past last revision

  const data = [];
  let forgettingStrength = reinforcedData[0].reinforced;
  let lastReinforcementPoint = reinforcedData[0];
  let reinforcementIndex = 1;

  for (let i = 0; i <= chartDays; i++) {
    const currentDate = addDays(firstDate, i);
    let dayData: any = {
      name: format(currentDate, 'MMM d'),
      date: currentDate,
    };

    // Check for reinforcement on this day
    if (reinforcementIndex < reinforcedData.length && differenceInDays(currentDate, reinforcedData[reinforcementIndex].date) >= 0) {
      lastReinforcementPoint = reinforcedData[reinforcementIndex];
      forgettingStrength = lastReinforcementPoint.reinforced;
      reinforcementIndex++;
    }

    // Set reinforced value
    if (differenceInDays(currentDate, lastReinforcementPoint.date) >= 0) {
        dayData.reinforced = lastReinforcementPoint.reinforced;
    }
    
    // Calculate forgetting curve
    const daysSinceReinforcement = differenceInDays(currentDate, lastReinforcementPoint.date);
    const decayFactor = initialTopic.decayRate * 5; // Simplified stability factor
    const currentForgettingStrength = lastReinforcementPoint.reinforced * Math.exp(-daysSinceReinforcement / (1 / decayFactor));
    dayData.natural = Math.max(0, currentForgettingStrength);

    data.push(dayData);
  }

  // Add the last reinforced point explicitly
  const lastPoint = data.find(d => differenceInDays(d.date, lastDate) === 0);
  if(lastPoint) {
      lastPoint.reinforced = finalHistory[finalHistory.length -1].memoryStrength;
  }


  return data;
};

export function MemoryAnalyticsChart({ initialTopic, finalState }: MemoryAnalyticsChartProps) {
  const chartData = generateChartData(initialTopic, finalState.revisionHistory);

  return (
    <div className="w-full max-w-4xl animate-fade-in-up p-6 rounded-lg bg-surface backdrop-blur-lg border border-glass-border">
        <header className="mb-8">
            <h2 className="font-headline text-2xl text-primary">Revision Complete: {initialTopic.title}</h2>
            <p className="text-muted-foreground">Your memory strength has been updated from {initialTopic.memoryStrength}% to {finalState.memoryStrength}%. Here's your learning curve.</p>
        </header>
        <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
            <LineChart
            data={chartData}
            margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
            >
            <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis domain={[0, 100]} stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip
                contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: 'var(--radius)',
                }}
                labelStyle={{
                    color: 'hsl(var(--foreground))'
                }}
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
                name="Natural Forgetting Curve"
                stroke="hsl(var(--muted-foreground))"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
            />
            <Line
                type="monotone"
                dataKey="reinforced"
                name="Reinforced Memory"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ r: 4, fill: 'hsl(var(--primary))', stroke: 'hsl(var(--background))', strokeWidth: 2 }}
                activeDot={{ r: 6 }}
                style={{ filter: 'url(#glow)' }}
            />
            </LineChart>
        </ResponsiveContainer>
        </div>
        <footer className="mt-8">
            <Link href="/dashboard">
                <Button>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Workspace
                </Button>
            </Link>
        </footer>
    </div>
  );
}
