'use client';

import { useState, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { addTopic } from '@/lib/actions';
import { PlusCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

export function AddTopicForm() {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [pending, setPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
      toast({
        variant: "destructive",
        title: 'Authentication Error',
        description: 'You must be logged in to add a topic.',
      });
      return;
    }
    setPending(true);

    console.log("Current UID:", user.uid);
    console.log("Preparing to write to path:", `users/${user.uid}/topics`);
    
    const result = await addTopic(user.uid, title);
    setPending(false);

    if (result.success) {
      toast({
        title: 'Success',
        description: result.message,
      });
      formRef.current?.reset();
      setTitle('');
    } else {
      toast({
        variant: "destructive",
        title: 'Error Adding Topic',
        description: result.message,
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-lg">New Study Topic</CardTitle>
        <CardDescription>What new knowledge will you conquer?</CardDescription>
      </CardHeader>
      <form ref={formRef} onSubmit={handleSubmit}>
        <CardContent>
          <Input 
            name="title"
            placeholder="e.g., Photosynthesis, React Hooks"
            aria-label="New study topic title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={pending}
          />
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={pending || !title.trim()} className="w-full">
            {pending ? <Loader2 className="animate-spin" /> : <PlusCircle />}
            {pending ? 'Adding...' : 'Add Topic'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
