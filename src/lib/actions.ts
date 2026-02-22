'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  adaptiveLearning,
  type AdaptiveLearningInput,
  type AdaptiveLearningOutput,
} from '@/ai/flows/ai-powered-adaptive-learning';
import { mockTopics } from './data';
import type { Topic } from './types';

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
  // For this demo, we'll just log it and revalidate the path.
  console.log('Adding new topic:', validatedFields.data.title);

  revalidatePath('/dashboard');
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

export async function runAdaptiveLearning(
  input: AdaptiveLearningInput,
  topicId: string
): Promise<AdaptiveLearningOutput> {
  try {
    const output = await adaptiveLearning(input);
    
    // Here you would update the topic in Firestore with the new memory strength,
    // revision history, and next revision date.
    console.log(`Updating topic ${topicId} with new memory strength: ${output.updatedMemoryStrength}`);

    return output;
  } catch (error) {
    console.error('Error in adaptive learning flow:', error);
    throw new Error('Failed to get response from AI. Please try again.');
  }
}
