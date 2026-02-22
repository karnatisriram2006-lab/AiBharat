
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
    console.log(`Setting up listener for UID: ${user.uid} on path: users/${user.uid}/topics`);
    const topicsCollection = collection(db, 'users', user.uid, 'topics');
    
    const unsubscribe = onSnapshot(topicsCollection, 
      (snapshot) => {
        console.log(`Received snapshot with ${snapshot.docs.length} docs.`);
        const topicsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Topic));
        const allTopicsSorted = [...topicsData].sort((a, b) => a.title.localeCompare(b.title));
        setTopics(allTopicsSorted);
        setIsLoading(false);
        setError(null);
      }, 
      (err) => {
        console.error("Firestore onSnapshot error in all-topics:", err);
        if (err.code === 'permission-denied') {
          setError("ACTION REQUIRED: Your Firestore Security Rules are blocking your app. The rules you published are not correct. You must copy the rules from `firestore.rules` and publish them in your Firebase Console to fix this.");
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
          <AlertTitle>Action Required: Security Rules Mismatch</AlertTitle>
          <AlertDescription>
            <div className="space-y-2">
                <p>Your app is being blocked by your database security rules. This indicates that the rules published in your Firebase project are incorrect.</p>
                <p className="font-semibold">To fix this, you must manually publish the correct rules:</p>
                <ol className="list-decimal list-inside space-y-1 text-sm">
                    <li>Open the <code className="bg-muted px-1 py-0.5 rounded text-foreground">firestore.rules</code> file from the file explorer.</li>
                    <li>Copy its entire contents.</li>
                    <li>
                        <a 
                            href={`https://console.firebase.google.com/project/${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}/firestore/rules`} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="underline font-medium hover:text-destructive-foreground"
                        >
                            Click here to open the Firestore Rules editor
                        </a>
                        , then delete the current rules and paste the new ones.
                    </li>
                    <li>Click **Publish**. The app will work immediately after.</li>
                </ol>
            </div>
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
