
'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { calculateRetrievability } from '@/lib/memory';
import { AddTopicForm } from '@/components/dashboard/add-topic-form';
import { CognitiveRiskZone } from '@/components/dashboard/cognitive-risk-zone';
import { TopicList } from '@/components/dashboard/topic-list';
import DashboardLoading from './loading';
import { CognitiveStabilityIndex } from '@/components/dashboard/cognitive-stability-index';
import { CognitiveHeatmap } from '@/components/dashboard/cognitive-heatmap';
import { useAuth } from '@/hooks/use-auth';
import type { Topic } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return; // Wait for user to be authenticated
    }

    setIsLoading(true);
    console.log(`Setting up real-time listener for UID: ${user.uid}`);
    const topicsCollection = collection(db, 'users', user.uid, 'topics');
    
    const unsubscribe = onSnapshot(topicsCollection, 
      (snapshot) => {
        console.log(`Live data received: ${snapshot.docs.length} topics.`);
        const topicsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Topic));
        setTopics(topicsData);
        setIsLoading(false);
        setError(null);
      }, 
      (err) => {
        console.error("Firestore onSnapshot error:", err);
        if (err.code === 'permission-denied') {
          setError("ACTION REQUIRED: Your Firestore Security Rules are blocking your app. The rules you published are not correct. You must copy the rules from `firestore.rules` and publish them in your Firebase Console to fix this.");
        } else {
          setError("An unexpected error occurred while fetching your topics.");
        }
        setIsLoading(false);
      }
    );

    // Cleanup subscription on component unmount
    return () => {
      console.log("Cleaning up dashboard listener.");
      unsubscribe();
    };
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
      
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-14">
        <div className="lg:col-span-2 space-y-12">
           <AddTopicForm />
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
