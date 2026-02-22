'use client';

import { useState, useTransition, useEffect } from 'react';
import type { QuizQuestion } from '@/ai/flows/generate-quiz-question';
import { generateQuizQuestionAction, submitQuizAnswerAction, type QuizResult } from '@/lib/actions';
import type { Topic } from '@/lib/types';
import { QuizDisplay } from './quiz-display';
import { MemoryAnalyticsChart } from './memory-analytics-chart';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function QuizContainer({ topic }: { topic: Topic }) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const [quizData, setQuizData] = useState<QuizQuestion | null>(null);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    startTransition(async () => {
      try {
        const question = await generateQuizQuestionAction({ topic: topic.title });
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
  }, [topic.title, toast]);

  const handleAnswerSubmit = (selectedIndex: number) => {
    if (quizData === null) return;
    
    startTransition(async () => {
      try {
        const wasCorrect = selectedIndex === quizData.correctIndex;
        const result = await submitQuizAnswerAction(topic.id, wasCorrect);
        setQuizResult(result);
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Submission Error',
          description: 'Could not save your quiz result. Please try again.',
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
