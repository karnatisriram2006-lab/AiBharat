import type { Topic } from '@/lib/types';
import { AlertTriangle } from 'lucide-react';
import Link from 'next/link';

interface CognitiveRiskZoneProps {
  topics: (Topic & { retrievabilityScore: number })[];
}

export function CognitiveRiskZone({ topics }: CognitiveRiskZoneProps) {
  if (topics.length === 0) {
    return null;
  }

  return (
    <div className="p-6 rounded-lg bg-secondary/5 backdrop-blur-lg border border-secondary/20">
      <h3 className="flex items-center gap-3 font-headline text-xl font-semibold text-secondary">
        <AlertTriangle className="h-5 w-5" />
        Cognitive Risk Zone
      </h3>
      <p className="mt-2 text-sm text-secondary/80">
        Low recall probability. Focus revision here to build a stronger foundation.
      </p>
      <div className="mt-4 space-y-2">
        {topics.map((topic) => (
          <Link 
            key={topic.id} 
            href={`/quiz/${topic.id}`}
            className="group flex justify-between items-center rounded p-2 transition-colors hover:bg-secondary/10"
          >
            <span className="text-foreground/80 group-hover:text-foreground">{topic.title}</span>
            <span className="font-semibold text-secondary">{Math.round(topic.retrievabilityScore * 100)}%</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
