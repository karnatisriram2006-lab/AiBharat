import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { Topic } from '@/lib/types';
import { BrainCircuit } from 'lucide-react';

interface TopicCardProps {
  topic: Topic;
}

export function TopicCard({ topic }: TopicCardProps) {
  const memoryStrengthColor =
    topic.memoryStrength < 50 ? 'bg-secondary' : 'bg-primary';

  return (
    <div className="group relative flex items-center justify-between p-4 rounded-md transition-colors hover:bg-white/5">
        <div className="flex-1">
            <h3 className="font-headline font-semibold text-lg text-foreground/90">{topic.title}</h3>
            <p className="text-sm text-muted-foreground">
                Next revision: {formatDistanceToNow(new Date(topic.nextRevisionDate), { addSuffix: true })}
            </p>
            <div className="mt-3 flex items-center gap-4">
                <Progress value={topic.memoryStrength} className="h-2" indicatorClassName={memoryStrengthColor} />
                <span className="text-sm font-semibold text-muted-foreground">{topic.memoryStrength}%</span>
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
