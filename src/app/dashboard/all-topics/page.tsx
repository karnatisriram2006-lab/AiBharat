
'use client';

import { useState, useEffect } from 'react';
import { getTopics } from '@/lib/actions';
import { calculateRetrievability } from '@/lib/memory';
import { TopicList } from '@/components/dashboard/topic-list';
import { useAuth } from '@/hooks/use-auth';
import type { Topic } from '@/lib/types';
import DashboardLoading from '../loading';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

export default function AllTopicsPage() {
  const { user } = useAuth();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setIsLoading(true);
      setError(null);
      getTopics(user.uid)
        .then(result => {
          if (result.success) {
            const allTopicsSorted = [...result.topics].sort((a, b) => a.title.localeCompare(b.title));
            setTopics(allTopicsSorted);
          } else {
            setError(result.error || 'An unknown error occurred.');
          }
          setIsLoading(false);
        })
        .catch(error => {
          console.error("Failed to load topics:", error);
          setError('An unexpected client-side error occurred while fetching topics.');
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

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error Fetching Data</AlertTitle>
          <AlertDescription>
            {error} <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="underline">Firebase Console</a>.
          </AlertDescription>
        </Alert>
      )}

      <TopicList 
        title="All Topics"
        topics={topicsWithRetrievability}
        emptyMessage="You haven't added any topics yet. Add one from the dashboard!"
      />
    </div>
  );
}
