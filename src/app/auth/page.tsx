
'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthForm } from '@/components/auth/auth-form';

export default function AuthPage() {
  const [formType, setFormType] = useState<'login' | 'signup' | 'forgot'>('login');

  const handleSwitchForm = (type: 'login' | 'signup' | 'forgot') => {
    setFormType(type);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="relative w-full max-w-md">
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
  );
}
