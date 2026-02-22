import { notFound } from 'next/navigation';
import { getTopicById } from '@/lib/actions';
import { QuizFlow } from '@/components/quiz/quiz-flow';

export default async function QuizPage({ params }: { params: { id: string } }) {
  const topic = await getTopicById(params.id);

  if (!topic) {
    notFound();
  }

  const initialQuestion =
    topic.revisionHistory.length > 0
      ? `Let's review ${topic.title}. What is the key concept you last struggled with?`
      : `Let's begin with ${topic.title}. What is the most important concept to remember?`;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background">
      <QuizFlow topic={topic} initialQuestion={initialQuestion} />
    </div>
  );
}
