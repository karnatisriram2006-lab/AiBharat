import { notFound } from 'next/navigation';
import { getTopicById } from '@/lib/actions';
import { calculateRetrievability } from '@/lib/memory';
import { QuizContainer } from '@/components/quiz/quiz-container';

export default async function QuizPage({ params }: { params: { id: string } }) {
  const topic = await getTopicById(params.id);

  if (!topic) {
    notFound();
  }
  
  const retrievabilityScore = calculateRetrievability(topic);

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
      <QuizContainer topic={topic} retrievabilityScore={retrievabilityScore} />
    </div>
  );
}
