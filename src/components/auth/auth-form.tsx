
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

const signupSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters.' }),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match.',
  path: ['confirmPassword'],
});

const forgotPasswordSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
});


type AuthFormProps = {
  type: 'login' | 'signup' | 'forgot';
  onSwitch: (type: 'login' | 'signup' | 'forgot') => void;
};

export function AuthForm({ type, onSwitch }: AuthFormProps) {
  const { signUp, signIn, sendPasswordReset, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentSchema = type === 'login' ? loginSchema : type === 'signup' ? signupSchema : forgotPasswordSchema;
  type FormData = z.infer<typeof currentSchema>;
  
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(currentSchema),
  });

  const onSubmit = async (data: any) => {
    setFormError(null);
    setIsSubmitting(true);
    try {
      if (type === 'signup') {
        await signUp(data.email, data.password, data.name);
        // The redirect will be handled by the page's auth effect.
        toast({ title: "Account Created", description: "Welcome to MedhaMind. Redirecting..." });
      } else if (type === 'login') {
        await signIn(data.email, data.password);
        // The layout will redirect on successful auth
      } else if (type === 'forgot') {
        await sendPasswordReset(data.email);
        toast({ title: "Password Reset Email Sent", description: "Check your inbox for instructions." });
        onSwitch('login');
      }
    } catch (error: any) {
        const errorMessage = error.code === 'auth/invalid-credential' 
            ? 'Invalid email or password. Please try again.'
            : error.message;
        setFormError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTitle = () => {
    switch(type) {
        case 'login': return 'Enter Cognitive Engine';
        case 'signup': return 'Build Your Memory Palace';
        case 'forgot': return 'Recover Access';
    }
  }

  const getDescription = () => {
     switch(type) {
        case 'login': return 'Welcome back, Architect.';
        case 'signup': return 'Join MedhaMind and start building a stronger memory.';
        case 'forgot': return "Enter your email and we'll send a recovery link.";
    }
  }


  return (
    <Card className="border-glass-border bg-surface backdrop-blur-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl text-primary">{getTitle()}</CardTitle>
        <CardDescription>{getDescription()}</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          {type === 'signup' && (
            <div>
                <Input {...register('name')} placeholder="Name" disabled={isSubmitting || authLoading}/>
                {errors.name && <p className="mt-1 text-xs text-secondary">{errors.name.message as string}</p>}
            </div>
          )}
          <div>
            <Input {...register('email')} placeholder="Email" type="email" disabled={isSubmitting || authLoading}/>
            {errors.email && <p className="mt-1 text-xs text-secondary">{errors.email.message as string}</p>}
          </div>
          {type !== 'forgot' && (
            <div>
              <Input {...register('password')} placeholder="Password" type="password" disabled={isSubmitting || authLoading}/>
              {errors.password && <p className="mt-1 text-xs text-secondary">{errors.password.message as string}</p>}
            </div>
          )}
          {type === 'signup' && (
            <div>
              <Input {...register('confirmPassword')} placeholder="Confirm Password" type="password" disabled={isSubmitting || authLoading}/>
              {errors.confirmPassword && <p className="mt-1 text-xs text-secondary">{errors.confirmPassword.message as string}</p>}
            </div>
          )}
          {formError && <p className="mt-1 text-xs text-secondary">{formError}</p>}
        </CardContent>
        <CardFooter className="flex flex-col items-stretch gap-4">
            <Button type="submit" disabled={isSubmitting || authLoading}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {type === 'login' ? 'Login' : type === 'signup' ? 'Create Account' : 'Send Reset Link'}
            </Button>
             {type === 'login' && (
                <div className="flex justify-between text-xs">
                    <button type="button" onClick={() => onSwitch('signup')} className="text-muted-foreground hover:text-primary" disabled={isSubmitting}>
                        No account? Sign up
                    </button>
                    <button type="button" onClick={() => onSwitch('forgot')} className="text-muted-foreground hover:text-primary" disabled={isSubmitting}>
                        Forgot password?
                    </button>
                </div>
            )}
            {type === 'signup' && (
                 <button type="button" onClick={() => onSwitch('login')} className="text-center text-xs text-muted-foreground hover:text-primary" disabled={isSubmitting}>
                    Already have an account? Log in
                </button>
            )}
             {type === 'forgot' && (
                 <button type="button" onClick={() => onSwitch('login')} className="text-center text-xs text-muted-foreground hover:text-primary" disabled={isSubmitting}>
                    Remembered your password? Log in
                </button>
            )}
        </CardFooter>
      </form>
    </Card>
  );
}
