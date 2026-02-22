'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { Topic, Revision } from '@/lib/types';
import { addDays, differenceInDays, format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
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
    <Card className="w-full max-w-4xl animate-in fade-in-50 duration-500">
        <CardHeader>
            <CardTitle className="font-headline text-2xl text-primary">Revision Complete: {initialTopic.title}</CardTitle>
            <CardDescription>Your memory strength has been updated from {initialTopic.memoryStrength}% to {finalState.memoryStrength}%. Here's your learning curve.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart
                data={chartData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
                <YAxis domain={[0, 100]} stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                    contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    borderColor: 'hsl(var(--border))',
                    }}
                />
                <Legend />
                <Line
                    type="monotone"
                    dataKey="natural"
                    name="Natural Forgetting Curve"
                    stroke="hsl(var(--muted-foreground))"
                    strokeDasharray="5 5"
                    dot={false}
                />
                <Line
                    type="monotone"
                    dataKey="reinforced"
                    name="Reinforced Memory"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))', r: 4 }}
                    activeDot={{ r: 6 }}
                />
                </LineChart>
            </ResponsiveContainer>
            </div>
        </CardContent>
        <CardFooter>
            <Link href="/dashboard">
                <Button>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                </Button>
            </Link>
        </CardFooter>
    </Card>
  );
}
