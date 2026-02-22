'use client';
import { useState, useEffect } from 'react';

export function RetentionRing({ strength }: { strength: number }) {
  const [offset, setOffset] = useState(283);

  useEffect(() => {
    const finalOffset = 283 - (283 * strength) / 100;
    const timer = setTimeout(() => setOffset(finalOffset), 100);
    return () => clearTimeout(timer);
  }, [strength]);

  return (
    <div className="relative h-24 w-24">
      <svg className="h-full w-full" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="45" stroke="hsl(var(--border))" strokeWidth="5" fill="none" />
        <circle
          cx="50"
          cy="50"
          r="45"
          stroke="hsl(var(--primary))"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
          strokeDasharray="283"
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center font-headline text-2xl text-foreground">
        {strength}%
      </div>
    </div>
  );
}
