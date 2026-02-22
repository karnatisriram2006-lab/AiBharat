import { Suspense } from 'react';
import { getTopics } from '@/lib/actions';
import { AddTopicForm } from '@/components/dashboard/add-topic-form';
import { CognitiveRiskZone } from '@/components/dashboard/cognitive-risk-zone';
import { DashboardHeader } from '@/components/dashboard/header';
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
    <div className="space-y-12">
      <DashboardHeader />

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-8">
        <aside className="lg:col-span-1">
          <div className="space-y-8 sticky top-8">
            <AddTopicForm />
            <CognitiveRiskZone topics={weakTopics} />
          </div>
        </aside>

        <div className="lg:col-span-2">
            <TopicList 
              title="Ready for Revision"
              topics={topicsDueForRevision}
              emptyMessage="No topics are due for revision. Great job!"
            />
            <div className="mt-12">
              <TopicList 
                title="All Topics"
                topics={otherTopics}
                emptyMessage="You haven't added any topics yet. Start by adding one!"
              />
            </div>
        </div>
      </div>
    </div>
  );
}
