'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';
import {
  generateQuizQuestion,
  type GenerateQuizQuestionInput,
  type QuizQuestion,
} from '@/ai/flows/generate-quiz-question';
import { mockTopics } from './data';
import type { Topic } from './types';
import { addDays, differenceInDays } from 'date-fns';

const addTopicSchema = z.object({
  title: z.string().min(3, { message: 'Topic title must be at least 3 characters long.' }),
});

export async function addTopic(prevState: any, formData: FormData) {
  const validatedFields = addTopicSchema.safeParse({
    title: formData.get('title'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  // In a real application, you would add the topic to Firestore here.
  const newTopic: Topic = {
    id: (mockTopics.length + 1).toString(),
    title: validatedFields.data.title,
    createdAt: new Date().toISOString(),
    memoryStrength: 25,
    nextRevisionDate: addDays(new Date(), 1).toISOString(),
    decayRate: 0.5, // Default decay rate
    revisionHistory: [],
  };
  mockTopics.push(newTopic);


  revalidatePath('/dashboard');
  revalidatePath('/dashboard/all-topics');
  return {
    message: `Topic "${validatedFields.data.title}" added successfully.`,
    errors: {},
  }
}

export async function getTopics(): Promise<Topic[]> {
  // Simulate fetching from Firestore
  return Promise.resolve(mockTopics);
}

export async function getTopicById(id: string): Promise<Topic | undefined> {
  // Simulate fetching from Firestore
  const topic = mockTopics.find((t) => t.id === id);
  return Promise.resolve(topic);
}

export async function generateQuizQuestionAction(
  input: GenerateQuizQuestionInput
): Promise<QuizQuestion> {
  try {
    const output = await generateQuizQuestion(input);
    return output;
  } catch (error) {
    console.error('Error in quiz generation flow:', error);
    throw new Error('Failed to get response from AI. Please try again.');
  }
}

export type QuizResult = {
  topicBefore: Topic;
  topicAfter: Topic;
  wasCorrect: boolean;
};

export async function submitQuizAnswerAction(
  topicId: string,
  wasCorrect: boolean
): Promise<QuizResult> {
  const topicIndex = mockTopics.findIndex((t) => t.id === topicId);
  if (topicIndex === -1) {
    notFound();
  }

  const topicBefore = { ...mockTopics[topicIndex] };

  const lastRevision =
    topicBefore.revisionHistory.length > 0
      ? topicBefore.revisionHistory[topicBefore.revisionHistory.length - 1]
      : null;

  const lastRevisionDate = lastRevision ? new Date(lastRevision.date) : new Date(topicBefore.createdAt);
  const previousStrength = lastRevision ? lastRevision.afterStrength : 25; // Start at 25 if no history

  const daysSinceLastRevision = differenceInDays(new Date(), lastRevisionDate);

  // Apply forgetting formula
  const naturalStrength = previousStrength * Math.exp(-topicBefore.decayRate * daysSinceLastRevision);

  const reinforcement = wasCorrect ? 25 : 8;
  
  const afterStrength = Math.min(100, Math.round(naturalStrength + reinforcement));
  
  // Calculate next interval
  const nextRevisionDays = wasCorrect ? Math.max(5, Math.round(afterStrength / 10)) : Math.max(2, Math.round(afterStrength / 20));
  const nextRevisionDate = addDays(new Date(), nextRevisionDays);

  const newRevision = {
    date: new Date().toISOString(),
    beforeStrength: Math.round(naturalStrength),
    afterStrength,
    result: wasCorrect ? 'correct' : ('incorrect' as const),
  };

  const topicAfter: Topic = {
    ...topicBefore,
    memoryStrength: afterStrength,
    nextRevisionDate: nextRevisionDate.toISOString(),
    revisionHistory: [...topicBefore.revisionHistory, newRevision],
  };

  // Update mock data
  mockTopics[topicIndex] = topicAfter;

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/all-topics');
  revalidatePath('/dashboard/weak-areas');
  revalidatePath('/');

  return { topicBefore, topicAfter, wasCorrect };
}
