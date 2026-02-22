'use client';

export function MemoryOrb() {
  return (
    <div
      className="pointer-events-none fixed bottom-6 right-6 z-50 h-24 w-24 animate-orb-glow"
      aria-hidden="true"
    >
      <div className="absolute inset-0 rounded-full bg-primary/30 blur-2xl"></div>
      <div className="absolute inset-2 rounded-full bg-gradient-to-br from-primary/50 via-accent/50 to-primary/50"></div>
    </div>
  );
}
