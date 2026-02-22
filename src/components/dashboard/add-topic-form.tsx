'use client';

import { useFormStatus } from 'react-dom';
import { useActionState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { addTopic } from '@/lib/actions';
import { PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? 'Adding...' : 'Add Topic'}
      {!pending && <PlusCircle className="ml-2" />}
    </Button>
  );
}

export function AddTopicForm() {
  const initialState = { message: null, errors: {} };
  const [state, dispatch] = useActionState(addTopic, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (state.message) {
      toast({
        title: 'Success',
        description: state.message,
      });
      formRef.current?.reset();
    } else if (state.errors?.title) {
        toast({
            variant: "destructive",
            title: 'Error',
            description: state.errors.title[0],
        });
    }
  }, [state, toast]);

  return (
    <Card className="bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="font-headline">New Study Topic</CardTitle>
        <CardDescription>What new knowledge will you conquer today?</CardDescription>
      </CardHeader>
      <form ref={formRef} action={dispatch}>
        <CardContent>
          <Input 
            name="title"
            placeholder="e.g., Photosynthesis, React Hooks"
            aria-label="New study topic title"
          />
        </CardContent>
        <CardFooter>
          <SubmitButton />
        </CardFooter>
      </form>
    </Card>
  );
}
