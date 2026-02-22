import type { Topic } from '@/lib/types';
import { TopicCard } from './topic-card';

interface TopicListProps {
  title: string;
  topics: (Topic & { retrievabilityScore: number })[];
  emptyMessage: string;
}

export function TopicList({ title, topics, emptyMessage }: TopicListProps) {
  return (
    <section>
      <h2 className="text-2xl font-headline font-semibold mb-4 tracking-display text-foreground/80">{title}</h2>
      {topics.length > 0 ? (
        <div className="space-y-2">
          {topics.map((topic) => (
            <TopicCard key={topic.id} topic={topic} />
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center h-24 rounded-lg border-2 border-dashed border-muted-foreground/20 bg-white/5">
            <p className="text-muted-foreground">{emptyMessage}</p>
        </div>
      )}
    </section>
  );
}
