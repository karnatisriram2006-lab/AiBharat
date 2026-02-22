import { getTopics } from '@/lib/actions';
import { TopicList } from '@/components/dashboard/topic-list';
import { AlertTriangle } from 'lucide-react';

export default async function WeakAreasPage() {
  const topics = await getTopics();
  const weakTopics = topics
    .filter((t) => t.memoryStrength < 60)
    .sort((a, b) => a.memoryStrength - b.memoryStrength);

  return (
    <div className="space-y-8 animate-fade-in-up">
      <header>
        <h1 className="flex items-center gap-3 text-4xl font-headline font-semibold tracking-display text-secondary">
          <AlertTriangle className="h-8 w-8" />
          Weak Areas
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Focus your energy here. These topics have the lowest memory strength.
        </p>
      </header>

      <TopicList 
        title="Topics to Prioritize"
        topics={weakTopics}
        emptyMessage="No topics with low memory strength. Keep it up!"
      />
    </div>
  );
}
