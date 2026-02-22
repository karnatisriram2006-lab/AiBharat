'use client';

import { useState, useTransition } from 'react';
import type { AdaptiveLearningOutput } from '@/ai/flows/ai-powered-adaptive-learning';
import { runAdaptiveLearning } from '@/lib/actions';
import type { Topic } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { MemoryAnalyticsChart } from './memory-analytics-chart';

interface QuizFlowProps {
  topic: Topic;
  initialQuestion: string;
}

export function QuizFlow({ topic, initialQuestion }: QuizFlowProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const [quizState, setQuizState] = useState({
    currentQuestion: initialQuestion,
    userAnswer: '',
    feedback: '',
    explanation: '',
    additionalExamples: [] as string[],
    memoryStrength: topic.memoryStrength,
    revisionHistory: topic.revisionHistory,
    questionCount: 0,
    quizCompleted: false,
  });

  const handleAnswerSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!quizState.userAnswer.trim()) {
      toast({
        variant: 'destructive',
        title: 'Empty Answer',
        description: 'Please provide an answer to the question.',
      });
      return;
    }

    startTransition(async () => {
      try {
        const isCorrect = Math.random() > 0.3; // Simulate correctness for now
        const output: AdaptiveLearningOutput = await runAdaptiveLearning(
          {
            topic: topic.title,
            currentQuestion: quizState.currentQuestion,
            userAnswer: quizState.userAnswer,
            isCorrect,
            memoryStrength: quizState.memoryStrength,
            revisionHistory: quizState.revisionHistory.map((r) => r.question),
          },
          topic.id
        );

        const newRevision = {
          date: new Date().toISOString(),
          memoryStrength: output.updatedMemoryStrength,
          question: quizState.currentQuestion,
          answer: quizState.userAnswer,
          isCorrect,
        };

        setQuizState((prevState) => ({
          ...prevState,
          feedback: output.feedback,
          explanation: output.explanation,
          additionalExamples: output.additionalExamples,
          currentQuestion: output.nextQuestion,
          memoryStrength: output.updatedMemoryStrength,
          revisionHistory: [...prevState.revisionHistory, newRevision],
          questionCount: prevState.questionCount + 1,
          userAnswer: '',
          quizCompleted: prevState.questionCount + 1 >= 5, // Increased to 5 questions
        }));
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'AI Error',
          description: (error as Error).message,
        });
      }
    });
  };

  if (quizState.quizCompleted) {
    return <MemoryAnalyticsChart initialTopic={topic} finalState={quizState} />;
  }

  return (
    <Card className="w-full max-w-3xl animate-fade-in-up">
      <CardHeader>
        <CardTitle className="font-headline text-2xl text-primary">{topic.title} Revision</CardTitle>
        <CardDescription>Question {quizState.questionCount + 1} of 5</CardDescription>
      </CardHeader>
      <form onSubmit={handleAnswerSubmit}>
        <CardContent className="space-y-6">
          {quizState.feedback && (
            <div className="rounded-lg border border-glass-border p-4 bg-white/5">
              <p className="font-semibold text-foreground/90">Feedback</p>
              <p className="text-muted-foreground">{quizState.feedback}</p>
            </div>
          )}

          {quizState.explanation && quizState.explanation.length > 10 && (
             <div className="rounded-lg border border-glass-border p-4 bg-white/5">
              <p className="font-semibold text-foreground/90">Explanation</p>
              <p className="text-muted-foreground">{quizState.explanation}</p>
            </div>
          )}
          
          <div className="space-y-2">
            <label htmlFor="question" className="text-lg font-semibold text-foreground/90">
              {quizState.currentQuestion}
            </label>
            <Textarea
              id="question"
              rows={5}
              placeholder="Type your answer here..."
              value={quizState.userAnswer}
              onChange={(e) => setQuizState((s) => ({ ...s, userAnswer: e.target.value }))}
              disabled={isPending}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            Submit Answer
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
