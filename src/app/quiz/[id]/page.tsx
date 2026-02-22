'use client';

import { notFound, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getTopicById } from '@/lib/actions';
import { calculateRetrievability } from '@/lib/memory';
import { QuizContainer } from '@/components/quiz/quiz-container';
import { useAuth } from '@/hooks/use-auth';
import type { Topic } from '@/lib/types';
import QuizLoading from './loading';

export default function QuizPage() {
  const params = useParams();
  const { user } = useAuth();
  const [topic, setTopic] = useState<Topic | null | undefined>(undefined);

  useEffect(() => {
    if (user && params.id) {
      setTopic(undefined); // Set to loading state
      getTopicById(user.uid, params.id as string)
        .then(setTopic)
        .catch(error => {
            console.error("Failed to load topic for quiz:", error);
            setTopic(null); // Set to not found state on error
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
    notFound();
  }
  
  const retrievabilityScore = calculateRetrievability(topic);

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
      <QuizContainer topic={topic} retrievabilityScore={retrievabilityScore} />
    </div>
  );
}
