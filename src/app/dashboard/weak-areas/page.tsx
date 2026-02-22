import { getTopics } from '@/lib/actions';
import { TopicList } from '@/components/dashboard/topic-list';
import { AlertTriangle } from 'lucide-react';

export default async function WeakAreasPage() {
  const topics = await getTopics();
  const weakTopics = topics
    .filter((t) => t.memoryStrength < 60)
    .sort((a, b) => a.memoryStrength - b.memoryStrength);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="flex items-center gap-3 text-4xl font-headline font-bold tracking-tight text-foreground sm:text-5xl">
          <AlertTriangle className="h-10 w-10 text-amber-400" />
          Weak Areas
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Focus your energy here. These are the topics with the lowest memory strength, sorted with the weakest first.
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
