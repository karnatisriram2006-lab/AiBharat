
'use client';

import { notFound, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getTopicById } from '@/lib/actions';
import { calculateRetrievability } from '@/lib/memory';
import { QuizContainer } from '@/components/quiz/quiz-container';
import { useAuth } from '@/hooks/use-auth';
import type { Topic } from '@/lib/types';
import QuizLoading from './loading';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

export default function QuizPage() {
  const params = useParams();
  const { user } = useAuth();
  const [topic, setTopic] = useState<Topic | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && params.id) {
      setTopic(undefined); // Set to loading state
      setError(null);
      getTopicById(user.uid, params.id as string)
        .then(result => {
          if (result.success && result.topic) {
            setTopic(result.topic);
          } else {
            setTopic(null); // Set to not found / error state
            setError(result.error || 'Failed to load the topic.');
          }
        })
        .catch(error => { // fallback catch
            console.error("Failed to load topic for quiz:", error);
            setTopic(null); // Set to not found state on error
            setError('An unexpected client-side error occurred.');
        });
    }
  }, [user, params.id]);

  if (topic === undefined) {
    return (
      <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
        <QuizLoading />
      </div>
    );
  }

  if (topic === null) {
    if (error && (error.includes('permissions') || error.includes('authenticated'))) {
      return (
         <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <Alert variant="destructive" className="max-w-lg">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Permission Error</AlertTitle>
            <AlertDescription>
              {error} <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="underline">Firebase Console</a>.
            </AlertDescription>
          </Alert>
        </div>
      );
    }
    notFound(); // For "Topic not found" or other errors.
  }
  
  const retrievabilityScore = calculateRetrievability(topic);

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
      <QuizContainer topic={topic} retrievabilityScore={retrievabilityScore} />
    </div>
  );
}
