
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
import type { Topic, Revision } from './types';
import { addDays } from 'date-fns';
import { calculateRetrievability } from '@/lib/memory';
import { getAuth } from 'firebase/auth';

const addTopicSchema = z.object({
  title: z.string().min(3, { message: 'Topic title must be at least 3 characters long.' }),
});

export async function addTopic(prevState: any, formData: FormData) {
  // TODO: Add user scoping
  const validatedFields = addTopicSchema.safeParse({
    title: formData.get('title'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  const now = new Date().toISOString();
  const newTopic: Topic = {
    id: (mockTopics.length + 1).toString(),
    title: validatedFields.data.title,
    createdAt: now,
    stabilityScore: 5, // Initial stability is low
    difficultyScore: 1, // Initial difficulty is neutral
    lastReviewedAt: now,
    nextReviewAt: addDays(new Date(), 1).toISOString(),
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
  // TODO: Fetch based on current user
  return Promise.resolve(mockTopics);
}

export async function getTopicById(id: string): Promise<Topic | undefined> {
  // Simulate fetching from Firestore
  // TODO: Fetch based on current user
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
  retrievabilityBefore: number;
  retrievabilityAfter: number;
};

export async function submitQuizAnswerAction(
  topicId: string,
  wasCorrect: boolean,
  questionType: 'conceptual' | 'application' | 'scenario'
): Promise<QuizResult> {
  // TODO: Fetch based on current user
  const topicIndex = mockTopics.findIndex((t) => t.id === topicId);
  if (topicIndex === -1) {
    notFound();
  }

  const topicBefore = { ...mockTopics[topicIndex] };
  const now = new Date();

  // 1. Calculate current retrievability
  const retrievabilityBefore = calculateRetrievability(topicBefore);

  // 2. Update Stability
  const stabilityMultiplier = wasCorrect ? 1.25 : 0.8;
  const afterStability = topicBefore.stabilityScore * stabilityMultiplier;

  // 3. Update Difficulty
  // More complex logic could go here based on revision history
  const difficultyChange = wasCorrect ? -0.05 : 0.1;
  const afterDifficulty = Math.max(0.5, Math.min(2.5, topicBefore.difficultyScore + difficultyChange));

  // 4. Calculate next review interval
  const nextIntervalDays = Math.max(1, afterStability / afterDifficulty);
  const nextReviewAt = addDays(now, nextIntervalDays);

  // 5. Create new revision record
  const newRevision: Revision = {
    date: now.toISOString(),
    questionType: questionType,
    result: wasCorrect ? 'correct' : 'incorrect',
    beforeStability: topicBefore.stabilityScore,
    afterStability: afterStability,
  };

  const topicAfter: Topic = {
    ...topicBefore,
    stabilityScore: afterStability,
    difficultyScore: afterDifficulty,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextReviewAt.toISOString(),
    revisionHistory: [...topicBefore.revisionHistory, newRevision],
  };

  // Update mock data
  // TODO: Update user-specific data in Firestore
  mockTopics[topicIndex] = topicAfter;

  const retrievabilityAfter = calculateRetrievability(topicAfter);

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/all-topics');
  revalidatePath('/dashboard/weak-areas');
  revalidatePath('/');

  return { topicBefore, topicAfter, wasCorrect, retrievabilityBefore, retrievabilityAfter };
}
