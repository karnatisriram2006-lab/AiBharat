import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, BrainCircuit, Zap, BarChart3 } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background font-body text-foreground">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 group">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-8 w-8 text-primary drop-shadow-[0_0_3px_hsl(var(--primary))]"
          >
            <path d="M12 2a10 10 0 1 0 10 10" />
            <path d="M12 2a10 10 0 0 1 10 10" />
            <path d="M2 12a10 10 0 0 1 10-10" />
            <path d="M2 12a10 10 0 1 0 10 10" />
            <path d="M12 8.5v7" />
            <path d="M12 2v2.5" />
            <path d="m4.93 4.93 1.77 1.77" />
            <path d="m17.3 6.7 1.77-1.77" />
          </svg>
          <h1 className="text-2xl font-headline font-bold text-primary-foreground">
            MedhaMind
          </h1>
        </Link>
        <Link href="/dashboard">
          <Button>
            Get Started <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </header>

      <main className="flex-1">
        <section className="py-20 md:py-32">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl md:text-6xl font-headline font-bold tracking-tight text-foreground">
              Supercharge Your Learning with AI
            </h2>
            <p className="mt-6 max-w-3xl mx-auto text-lg md:text-xl text-muted-foreground">
              MedhaMind is your personal AI tutor. Master any subject with intelligent study logging, adaptive quizzes, and powerful memory analytics.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Link href="/dashboard">
                <Button size="lg">
                  Enter Cognitive Workspace
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="py-20 md:py-24 bg-card/50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h3 className="text-3xl md:text-4xl font-headline font-bold">How MedhaMind Works</h3>
              <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
                Our platform uses cutting-edge AI and learning science to create a personalized study experience just for you.
              </p>
            </div>
            <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="p-8 bg-card rounded-lg border border-border/30 text-center flex flex-col items-center shadow-lg hover:shadow-primary/10 transition-shadow">
                <div className="flex justify-center items-center h-12 w-12 rounded-full bg-primary/10 text-primary mb-6">
                  <BrainCircuit className="h-6 w-6" />
                </div>
                <h4 className="font-headline text-xl font-semibold">Adaptive Quizzes</h4>
                <p className="mt-2 text-muted-foreground">Dynamically adjusted questions to target your weak spots and reinforce learning.</p>
              </div>
              <div className="p-8 bg-card rounded-lg border border-border/30 text-center flex flex-col items-center shadow-lg hover:shadow-primary/10 transition-shadow">
                <div className="flex justify-center items-center h-12 w-12 rounded-full bg-primary/10 text-primary mb-6">
                  <BarChart3 className="h-6 w-6" />
                </div>
                <h4 className="font-headline text-xl font-semibold">Memory Analytics</h4>
                <p className="mt-2 text-muted-foreground">Visualize your forgetting curve and see how revisions strengthen your memory over time.</p>
              </div>
              <div className="p-8 bg-card rounded-lg border border-border/30 text-center flex flex-col items-center shadow-lg hover:shadow-primary/10 transition-shadow">
                <div className="flex justify-center items-center h-12 w-12 rounded-full bg-primary/10 text-primary mb-6">
                  <Zap className="h-6 w-6" />
                </div>
                <h4 className="font-headline text-xl font-semibold">AI-Powered Insights</h4>
                <p className="mt-2 text-muted-foreground">Get intelligent feedback and explanations to deepen your understanding of complex topics.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 md:py-32">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-5xl font-headline font-bold tracking-tight text-foreground">
              Ready to Master Your Mind?
            </h2>
            <p className="mt-6 max-w-3xl mx-auto text-lg md:text-xl text-muted-foreground">
              Stop forgetting and start retaining. Your journey to academic excellence begins now.
            </p>
            <div className="mt-8">
              <Link href="/dashboard">
                <Button size="lg" variant="default">
                  Start Learning for Free
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-6 border-t border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2024 MedhaMind. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
