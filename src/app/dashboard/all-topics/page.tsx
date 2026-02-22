import { getTopics } from '@/lib/actions';
import { calculateRetrievability } from '@/lib/memory';
import { TopicList } from '@/components/dashboard/topic-list';

export default async function AllTopicsPage() {
  const topics = await getTopics();
  const allTopicsSorted = [...topics].sort((a, b) => a.title.localeCompare(b.title));

  const topicsWithRetrievability = allTopicsSorted.map(topic => ({
    ...topic,
    retrievabilityScore: calculateRetrievability(topic)
  }));


  return (
    <div className="space-y-8 animate-fade-in-up">
      <header>
        <h1 className="text-4xl font-headline font-semibold tracking-display text-foreground/90">
          All Topics
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          A complete list of all your study topics.
        </p>
      </header>

      <TopicList 
        title="All Topics"
        topics={topicsWithRetrievability}
        emptyMessage="You haven't added any topics yet. Add one from the dashboard!"
      />
    </div>
  );
}
