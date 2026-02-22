import { Suspense } from 'react';
import { getTopics } from '@/lib/actions';
import { AddTopicForm } from '@/components/dashboard/add-topic-form';
import { CognitiveRiskZone } from '@/components/dashboard/cognitive-risk-zone';
import { TopicList } from '@/components/dashboard/topic-list';
import DashboardLoading from './loading';

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const topics = await getTopics();
  const weakTopics = topics.filter((t) => t.memoryStrength < 50);
  const otherTopics = topics.filter((t) => t.memoryStrength >= 50);
  const topicsDueForRevision = topics.filter((t) => new Date(t.nextRevisionDate) <= new Date());

  return (
    <div className="space-y-12 animate-fade-in-up">
      <header>
        <h1 className="text-4xl font-headline font-semibold tracking-display text-foreground/90">
          Cognitive Workspace
        </h1>
      </header>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-14">
        <div className="lg:col-span-2 space-y-12">
            <TopicList 
              title="Ready for Revision"
              topics={topicsDueForRevision}
              emptyMessage="No topics are due for revision. Great job!"
            />
            <TopicList 
              title="All Topics"
              topics={otherTopics}
              emptyMessage="You haven't added any topics yet. Start by adding one!"
            />
        </div>
        
        <aside className="lg:col-span-1">
          <div className="space-y-14 sticky top-14">
            <AddTopicForm />
            <CognitiveRiskZone topics={weakTopics} />
          </div>
        </aside>
      </div>
    </div>
  );
}
