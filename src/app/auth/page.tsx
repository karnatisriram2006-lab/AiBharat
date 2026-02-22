'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthForm } from '@/components/auth/auth-form';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function AuthPage() {
  const [formType, setFormType] = useState<'login' | 'signup' | 'forgot'>('login');
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard');
    }
  }, [user, loading, router]);

  const handleSwitchForm = (type: 'login' | 'signup' | 'forgot') => {
    setFormType(type);
  };
  
  if (loading || (!loading && user)) {
    return (
       <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <div className="relative hidden lg:block">
         <div className="absolute inset-0 bg-background bg-[radial-gradient(hsl(var(--foreground)/0.05)_1px,transparent_1px)] bg-[size:16px_16px] animate-neural-activity" />
         <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent"></div>
         <div className="flex h-full flex-col items-center justify-center p-8 text-center">
            <div className="flex items-center gap-4">
                 <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-12 w-12 text-primary"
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
                <h1 className="font-headline text-5xl font-bold text-foreground">MedhaMind</h1>
            </div>
            <p className="mt-4 text-lg text-muted-foreground">A Memory Intelligence Engine.</p>
         </div>
      </div>
      <div className="flex items-center justify-center bg-background lg:bg-transparent p-4">
        <div className="relative w-full max-w-sm">
            <AnimatePresence mode="wait">
            <motion.div
                key={formType}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.25 }}
            >
                {formType === 'login' && <AuthForm type="login" onSwitch={handleSwitchForm} />}
                {formType === 'signup' && <AuthForm type="signup" onSwitch={handleSwitchForm} />}
                {formType === 'forgot' && <AuthForm type="forgot" onSwitch={handleSwitchForm} />}
            </motion.div>
            </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
