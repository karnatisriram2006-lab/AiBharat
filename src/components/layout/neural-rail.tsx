
'use client';

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Home, Target, BrainCircuit, Settings, LogOut } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';

const menuItems = [
  { href: '/dashboard', label: 'Workspace', icon: Home },
  { href: '/dashboard/weak-areas', label: 'Weak Areas', icon: Target },
  { href: '/dashboard/all-topics', label: 'All Topics', icon: BrainCircuit },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function NeuralRail() {
  const pathname = usePathname();
  const { signOut } = useAuth();

  return (
    <TooltipProvider delayDuration={0}>
      <aside className="fixed left-0 top-0 z-50 flex h-full w-14 flex-col items-center justify-between border-r border-glass-border bg-primary/10 py-4 backdrop-blur-xl">
        <div className="flex flex-col items-center gap-4">
            <Link href="/dashboard" aria-label="Home">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-7 w-7 text-primary"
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
            </Link>
            <nav className="flex flex-col items-center gap-2">
            {menuItems.map((item) => (
                <Tooltip key={item.label}>
                <TooltipTrigger asChild>
                    <Link
                    href={item.href}
                    className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-lg transition-colors',
                        pathname === item.href
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                    >
                    <item.icon className="h-5 w-5" />
                    </Link>
                </TooltipTrigger>
                <TooltipContent side="right" className="border-glass-border bg-surface backdrop-blur-lg">
                    {item.label}
                </TooltipContent>
                </Tooltip>
            ))}
            </nav>
        </div>

        <div className="flex flex-col items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={signOut}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="border-glass-border bg-surface backdrop-blur-lg">
              Logout
            </TooltipContent>
          </Tooltip>
        </div>
      </aside>
    </TooltipProvider>
  );
}
