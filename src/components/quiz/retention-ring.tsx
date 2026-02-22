'use client';
import { useState, useEffect } from 'react';

export function RetentionRing({ strength, isScore = false }: { strength: number, isScore?: boolean }) {
  const [offset, setOffset] = useState(283);
  const [displayStrength, setDisplayStrength] = useState(0);

  useEffect(() => {
    const finalOffset = 283 - (283 * (isScore ? strength / 100 : strength)) / 100;
    const timer = setTimeout(() => setOffset(finalOffset), 100);
    
    // Animate number
    let start = 0;
    const end = Math.round(strength);
    if (start === end) return;
    const duration = 1000;
    const increment = end > start ? 1 : -1;
    const stepTime = Math.abs(Math.floor(duration / (end - start)));

    const numberTimer = setInterval(() => {
        start += increment;
        setDisplayStrength(start);
        if (start === end) {
            clearInterval(numberTimer);
        }
    }, stepTime);


    return () => {
        clearTimeout(timer);
        clearInterval(numberTimer);
    };
  }, [strength, isScore]);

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
          style={{ filter: 'drop-shadow(0 0 3px hsl(var(--primary)))' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center font-headline text-2xl text-foreground">
        {displayStrength}{isScore ? '' : '%'}
      </div>
    </div>
  );
}
