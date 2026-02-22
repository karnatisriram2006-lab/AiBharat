
'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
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
    if (!user) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    console.log("Reading from:", `users/${user?.uid}/topics`);
    const topicsCollection = collection(db, 'users', user.uid, 'topics');
    
    const unsubscribe = onSnapshot(topicsCollection, 
      (snapshot) => {
        console.log(`AllTopicsPage: Received snapshot with ${snapshot.docs.length} docs.`);
        const topicsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Topic));
        const allTopicsSorted = [...topicsData].sort((a, b) => a.title.localeCompare(b.title));
        setTopics(allTopicsSorted);
        setIsLoading(false);
        setError(null);
      }, 
      (err) => {
        console.error("Firestore onSnapshot error in all-topics:", err.code, err.message);
        if (err.code === 'permission-denied') {
          setError("Permission Denied. Check Firestore rules and authentication state.");
        } else {
          setError("An unexpected error occurred while fetching your topics.");
        }
        setIsLoading(false);
      }
    );

    return () => {
      console.log("Cleaning up all-topics listener.");
      unsubscribe();
    };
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
            {error}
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
