'use client';

import { useEffect, useState } from 'react';
import { getTopics } from '@/lib/actions';
import { calculateRetrievability } from '@/lib/memory';
import { AddTopicForm } from '@/components/dashboard/add-topic-form';
import { CognitiveRiskZone } from '@/components/dashboard/cognitive-risk-zone';
import { TopicList } from '@/components/dashboard/topic-list';
import DashboardLoading from './loading';
import { CognitiveStabilityIndex } from '@/components/dashboard/cognitive-stability-index';
import { CognitiveHeatmap } from '@/components/dashboard/cognitive-heatmap';
import { useAuth } from '@/hooks/use-auth';
import type { Topic } from '@/lib/types';

export default function DashboardPage() {
  const { user } = useAuth();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTopics = async () => {
    if (user) {
      setIsLoading(true);
      try {
        const userTopics = await getTopics(user.uid);
        setTopics(userTopics);
      } catch (error) {
        console.error("Failed to fetch dashboard topics:", error);
        // You could show a toast notification here
      } finally {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    if (user) {
      fetchTopics();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  if (isLoading) {
    return <DashboardLoading />;
  }
  
  const topicsWithRetrievability = topics.map(topic => ({
    ...topic,
    retrievabilityScore: calculateRetrievability(topic),
  }));

  const weakTopics = topicsWithRetrievability
    .filter((t) => t.retrievabilityScore < 0.6)
    .sort((a, b) => a.retrievabilityScore - b.retrievabilityScore);

  const topicsDueForRevision = topicsWithRetrievability
    .filter((t) => new Date(t.nextReviewAt) <= new Date())
    .sort((a, b) => new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime());
    
  const otherTopics = topicsWithRetrievability.filter(t => !topicsDueForRevision.find(due => due.id === t.id));

  return (
    <div className="space-y-12 animate-fade-in-up">
       <header>
        <h1 className="text-4xl font-headline font-semibold tracking-display text-foreground/90">
          Cognitive Workspace
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
            Welcome back, {user?.name || 'learner'}. Ready to strengthen your mind?
        </p>
      </header>
      
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-14">
        <div className="lg:col-span-2 space-y-12">
           <AddTopicForm onTopicAdded={fetchTopics} />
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
            <CognitiveStabilityIndex topics={topics} />
            <CognitiveHeatmap topics={topics} />
            <CognitiveRiskZone topics={weakTopics} />
          </div>
        </aside>
      </div>
    </div>
  );
}
