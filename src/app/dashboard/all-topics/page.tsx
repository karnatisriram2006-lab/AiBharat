'use client';

import { useState, useEffect } from 'react';
import { getTopics } from '@/lib/actions';
import { calculateRetrievability } from '@/lib/memory';
import { TopicList } from '@/components/dashboard/topic-list';
import { useAuth } from '@/hooks/use-auth';
import type { Topic } from '@/lib/types';
import DashboardLoading from '../loading';

export default function AllTopicsPage() {
  const { user } = useAuth();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      setIsLoading(true);
      getTopics(user.uid)
        .then(userTopics => {
          const allTopicsSorted = [...userTopics].sort((a, b) => a.title.localeCompare(b.title));
          setTopics(allTopicsSorted);
          setIsLoading(false);
        })
        .catch(error => {
          console.error("Failed to load topics:", error);
          // You could show a toast or error message to the user here
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, [user]);

  if (isLoading) {
    return <DashboardLoading />;
  }

  const topicsWithRetrievability = topics.map(topic => ({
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
