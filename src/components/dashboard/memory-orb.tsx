'use client';

import Link from 'next/link';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export function MemoryOrb({ averageStrength }: { averageStrength: number }) {
  const roundedStrength = Math.round(averageStrength);

  // Dynamic classes based on strength
  const strengthColor =
    roundedStrength < 50
      ? 'from-amber-500/50 via-red-500/50 to-amber-500/50'
      : roundedStrength < 75
      ? 'from-sky-500/50 via-cyan-500/50 to-sky-500/50'
      : 'from-primary/50 via-accent/50 to-primary/50';
  
  const glowColor =
    roundedStrength < 50
      ? 'bg-red-500/30'
      : roundedStrength < 75
      ? 'bg-sky-500/30'
      : 'bg-primary/30';


  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link href="/dashboard/weak-areas" className="fixed bottom-6 right-6 z-50">
            <div
              className="group flex h-24 w-24 cursor-pointer items-center justify-center transition-transform duration-300 ease-in-out hover:scale-110"
              aria-label="View weak areas"
            >
              <div className={`absolute inset-0 rounded-full blur-2xl transition-colors ${glowColor} animate-orb-glow`}></div>
              <div className={`absolute inset-2 rounded-full bg-gradient-to-br transition-colors ${strengthColor}`}></div>
              <div className="relative flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold leading-none text-primary-foreground drop-shadow-lg transition-all group-hover:scale-105">
                  {roundedStrength}%
                </span>
                <span className="mt-1 text-[11px] font-medium text-primary-foreground/80">
                  Avg. Strength
                </span>
              </div>
            </div>
          </Link>
        </TooltipTrigger>
        <TooltipContent side="left" className="mb-2">
          <p className="font-semibold">Overall Memory Strength</p>
          <p className="text-sm text-muted-foreground">Click to review your weakest topics.</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
