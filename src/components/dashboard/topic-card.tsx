import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { Topic } from '@/lib/types';
import { BrainCircuit } from 'lucide-react';

interface TopicCardProps {
  topic: Topic & { retrievabilityScore: number };
}

export function TopicCard({ topic }: TopicCardProps) {
  const retrievabilityPercent = Math.round(topic.retrievabilityScore * 100);
  const memoryStrengthColor =
    retrievabilityPercent < 50 ? 'bg-secondary' : 'bg-primary';
  
  const isDue = new Date(topic.nextReviewAt) <= new Date();

  return (
    <div className="group relative flex items-center justify-between p-4 rounded-md transition-colors hover:bg-white/5">
        <div className="flex-1">
            <h3 className="font-headline font-semibold text-lg text-foreground/90">{topic.title}</h3>
            <p className={`text-sm ${isDue ? 'text-secondary' : 'text-muted-foreground'}`}>
                Next revision: {formatDistanceToNow(new Date(topic.nextReviewAt), { addSuffix: true })}
            </p>
            <div className="mt-3 flex items-center gap-4">
                <Progress value={retrievabilityPercent} className="h-2" indicatorClassName={memoryStrengthColor} />
                <span className="text-sm font-semibold text-muted-foreground">{retrievabilityPercent}%</span>
            </div>
        </div>
        <Link href={`/quiz/${topic.id}`} className="ml-4">
            <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground group-hover:text-primary group-hover:bg-primary/10">
                <BrainCircuit className="h-5 w-5" />
                <span className="sr-only">Revise topic</span>
            </Button>
        </Link>
    </div>
  );
}
