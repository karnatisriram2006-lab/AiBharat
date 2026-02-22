import Link from 'next/link';
import { getTopics } from '@/lib/actions';
import { MemoryOrb } from '@/components/dashboard/memory-orb';

export default async function LandingPage() {
  const topics = await getTopics();
  const averageStrength =
    topics.length > 0
      ? topics.reduce((acc, topic) => acc + topic.memoryStrength, 0) /
        topics.length
      : 0;

  return (
    <div className="flex flex-col min-h-screen items-center justify-center p-4">
      <Link href="/dashboard" className="group flex flex-col items-center justify-center text-center relative animate-fade-in-up">
        <MemoryOrb averageStrength={averageStrength} />
        <p
          className="mt-12 font-headline text-xl tracking-display text-foreground/60 transition-colors group-hover:text-foreground"
        >
          Enter Cognitive Workspace
        </p>
      </Link>
    </div>
  );
}
