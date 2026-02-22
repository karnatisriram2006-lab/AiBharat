import type { Topic } from '@/lib/types';
import { AlertTriangle } from 'lucide-react';
import { TopicCard } from './topic-card';

interface CognitiveRiskZoneProps {
  topics: Topic[];
}

export function CognitiveRiskZone({ topics }: CognitiveRiskZoneProps) {
  if (topics.length === 0) {
    return null;
  }

  return (
    <div className="p-6 rounded-lg bg-gradient-to-br from-amber-600/20 to-background border border-amber-600/30">
      <h3 className="flex items-center gap-2 font-headline text-xl font-semibold text-amber-400">
        <AlertTriangle className="h-6 w-6" />
        Cognitive Risk Zone
      </h3>
      <p className="mt-2 text-sm text-amber-400/80">
        These topics have low memory strength. Focus your revision here to build a stronger foundation.
      </p>
      <div className="mt-6 space-y-4">
        {topics.map((topic) => (
          <TopicCard key={topic.id} topic={topic} />
        ))}
      </div>
    </div>
  );
}
