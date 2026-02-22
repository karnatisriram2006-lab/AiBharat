'use client';

import type { Topic } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RetentionRing } from '../quiz/retention-ring';
import { ArrowUpRight } from 'lucide-react';

interface CognitiveStabilityIndexProps {
  topics: Topic[];
}

export function CognitiveStabilityIndex({ topics }: CognitiveStabilityIndexProps) {
    const globalStabilityIndex =
    topics.length > 0
      ? topics.reduce((acc, topic) => acc + topic.stabilityScore, 0) / topics.length
      : 0;

  // This is a mock calculation for momentum. In a real app, you'd compare against historical data.
  const momentum = 3.5;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-lg">Cognitive Stability</CardTitle>
        <CardDescription>Your global memory durability index.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-4">
        <RetentionRing strength={globalStabilityIndex} isScore={true}/>
        <div className="text-center">
            <p className="text-sm text-muted-foreground">Retention Momentum</p>
            <p className="flex items-center justify-center gap-1 font-medium text-primary">
                <ArrowUpRight className="h-4 w-4" />
                <span>+{momentum.toFixed(1)}% this week</span>
            </p>
        </div>
      </CardContent>
    </Card>
  );
}
