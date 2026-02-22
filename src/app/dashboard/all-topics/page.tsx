import { getTopics } from '@/lib/actions';
import { TopicList } from '@/components/dashboard/topic-list';
import { BrainCircuit } from 'lucide-react';

export default async function AllTopicsPage() {
  const topics = await getTopics();
  const allTopicsSorted = [...topics].sort((a, b) => a.title.localeCompare(b.title));

  return (
    <div className="space-y-8">
      <header>
        <h1 className="flex items-center gap-3 text-4xl font-headline font-bold tracking-tight text-foreground sm:text-5xl">
          <BrainCircuit className="h-10 w-10 text-primary" />
          All Topics
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Here is a complete list of all your study topics, sorted alphabetically.
        </p>
      </header>

      <TopicList 
        title="All Topics"
        topics={allTopicsSorted}
        emptyMessage="You haven't added any topics yet. Add one from the dashboard!"
      />
    </div>
  );
}
