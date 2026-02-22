'use client';

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export function MemoryOrb({ averageStrength }: { averageStrength: number }) {
  const roundedStrength = Math.round(averageStrength);

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className="fixed bottom-6 right-6 z-50 flex h-24 w-24 cursor-default animate-orb-glow items-center justify-center"
            aria-hidden="true"
          >
            <div className="absolute inset-0 rounded-full bg-primary/30 blur-2xl"></div>
            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-primary/50 via-accent/50 to-primary/50"></div>
            <div className="relative flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-bold text-primary-foreground drop-shadow-lg">
                {roundedStrength}%
              </span>
              <span className="text-xs font-medium text-primary-foreground/80">
                Avg. Strength
              </span>
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent side="left" className="mb-2">
          <p>Your overall average memory strength across all topics.</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
