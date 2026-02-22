import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Topic } from '@/lib/types';
import { ArrowRight, BrainCircuit } from 'lucide-react';

interface TopicCardProps {
  topic: Topic;
}

export function TopicCard({ topic }: TopicCardProps) {
  const memoryStrengthColor =
    topic.memoryStrength < 50 ? 'bg-amber-500' : 
    topic.memoryStrength < 75 ? 'bg-sky-500' : 
    'bg-green-500';

  return (
    <Card className="transition-all duration-300 hover:border-primary/80 hover:shadow-lg hover:shadow-primary/10">
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle className="font-headline text-lg">{topic.title}</CardTitle>
                <CardDescription>
                Last revised: {topic.revisionHistory.length > 0 ? `${formatDistanceToNow(new Date(topic.revisionHistory.slice(-1)[0].date))} ago` : 'Never'}
                </CardDescription>
            </div>
            <Link href={`/quiz/${topic.id}`}>
                <Button variant="ghost" size="icon">
                    <BrainCircuit className="h-5 w-5 text-primary drop-shadow-[0_0_2px_hsl(var(--primary))]" />
                    <span className="sr-only">Revise topic</span>
                </Button>
            </Link>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
            <div className="flex justify-between text-sm font-medium text-muted-foreground">
                <span>Memory Strength</span>
                <span>{topic.memoryStrength}%</span>
            </div>
            <Progress value={topic.memoryStrength} indicatorClassName={memoryStrengthColor} />
            <div className="text-xs text-muted-foreground pt-1">
                Next revision due: {formatDistanceToNow(new Date(topic.nextRevisionDate), { addSuffix: true })}
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
