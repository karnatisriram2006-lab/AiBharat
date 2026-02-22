
'use client';

import { useState, useEffect } from 'react';
import { getTopics } from '@/lib/actions';
import { calculateRetrievability } from '@/lib/memory';
import { TopicList } from '@/components/dashboard/topic-list';
import { AlertTriangle } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import type { Topic } from '@/lib/types';
import DashboardLoading from '../loading';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function WeakAreasPage() {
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
            setTopics(result.topics);
          } else {
            setError(result.error || 'An unknown error occurred.');
          }
          setIsLoading(false);
        })
        .catch(error => {
          console.error("Failed to load topics for weak areas:", error);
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
    retrievabilityScore: calculateRetrievability(topic),
  }));

  const weakTopics = topicsWithRetrievability
    .filter((t) => t.retrievabilityScore < 0.6)
    .sort((a, b) => a.retrievabilityScore - b.retrievabilityScore);

  return (
    <div className="space-y-8 animate-fade-in-up">
      <header>
        <h1 className="flex items-center gap-3 text-4xl font-headline font-semibold tracking-display text-secondary">
          <AlertTriangle className="h-8 w-8" />
          Weak Areas
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Focus your energy here. These topics have the lowest recall probability.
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
        title="Topics to Prioritize"
        topics={weakTopics}
        emptyMessage="No weak areas found. Keep up the great work!"
      />
    </div>
  );
}
