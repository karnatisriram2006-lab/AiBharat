'use client';

import { useState, useTransition, useEffect } from 'react';
import type { QuizQuestion } from '@/ai/flows/generate-quiz-question';
import { generateQuizQuestionAction } from '@/lib/actions';
import { submitQuizAnswerClient, type QuizResult } from '@/lib/firestore-client';
import type { Topic } from '@/lib/types';
import { QuizDisplay } from './quiz-display';
import { MemoryAnalyticsChart } from './memory-analytics-chart';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

interface QuizContainerProps {
  topic: Topic;
  retrievabilityScore: number;
}

export function QuizContainer({ topic, retrievabilityScore }: QuizContainerProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const { user } = useAuth();

  const [quizData, setQuizData] = useState<QuizQuestion | null>(null);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [questionType, setQuestionType] = useState<'conceptual' | 'application' | 'scenario'>('conceptual');

  useEffect(() => {
    setIsLoading(true);
    startTransition(async () => {
      let difficultyContext: 'low' | 'medium' | 'high';
      if (retrievabilityScore < 0.4) {
        difficultyContext = 'low';
        setQuestionType('conceptual');
      } else if (retrievabilityScore < 0.7) {
        difficultyContext = 'medium';
        setQuestionType('application');
      } else {
        difficultyContext = 'high';
        setQuestionType('scenario');
      }

      try {
        const question = await generateQuizQuestionAction({ topic: topic.title, difficultyContext });
        setQuizData(question);
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'AI Error',
          description: 'Could not generate a quiz question. Please try again later.',
        });
      } finally {
        setIsLoading(false);
      }
    });
  }, [topic.title, toast, retrievabilityScore]);

  const handleAnswerSubmit = (selectedIndex: number) => {
    if (quizData === null || !user) return;
    
    startTransition(async () => {
      try {
        const wasCorrect = selectedIndex === quizData.correctIndex;
        const result = await submitQuizAnswerClient(user.uid, topic.id, wasCorrect, questionType);
        setQuizResult(result);
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Submission Error',
          description: error.message || 'Could not save your quiz result. Please try again.',
        });
      }
    });
  };

  if (quizResult) {
    return <MemoryAnalyticsChart result={quizResult} />;
  }

  return (
    <div className="flex h-full w-full items-center justify-center animate-fade-in-up">
      {isLoading || isPending || !quizData ? (
        <div className="flex flex-col items-center gap-4 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p>Generating cognitive assessment...</p>
        </div>
      ) : (
        <QuizDisplay 
            topicTitle={topic.title}
            quizData={quizData} 
            onSubmit={handleAnswerSubmit}
            isSubmitting={isPending}
        />
      )}
    </div>
  );
}
