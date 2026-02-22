'use client';

import { cn } from '@/lib/utils';

export function MemoryOrb({ stabilityIndex }: { stabilityIndex: number }) {
  const roundedStrength = Math.round(stabilityIndex);

  const strengthColor =
    roundedStrength < 20
      ? 'hsl(var(--secondary))'
      : roundedStrength < 50
      ? 'hsl(47, 60%, 65%)'
      : 'hsl(var(--primary))';

  return (
    <div
      className="relative flex h-48 w-48 items-center justify-center rounded-full transition-transform duration-300 ease-in-out group-hover:scale-105"
      aria-label="Overall cognitive stability"
      style={{ '--orb-color': strengthColor } as React.CSSProperties}
    >
      <div className={cn(
        "absolute inset-0 rounded-full bg-[var(--orb-color)] opacity-20 blur-2xl",
        "animate-orb-pulse"
      )}></div>
      <div className="absolute inset-0 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm"></div>
      <div className="relative flex flex-col items-center justify-center text-center">
        <span className="font-headline text-5xl font-semibold leading-none text-foreground drop-shadow-lg">
          {roundedStrength}
        </span>
        <span className="mt-2 text-sm font-medium uppercase text-foreground/60 tracking-widest">
          Stability
        </span>
      </div>
    </div>
  );
}
