
'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import {
  generateQuizQuestion,
  type GenerateQuizQuestionInput,
  type QuizQuestion,
} from '@/ai/flows/generate-quiz-question';
import type { Topic, Revision } from './types';
import { addDays } from 'date-fns';
import { calculateRetrievability } from '@/lib/memory';
import { db } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc, addDoc, updateDoc } from 'firebase/firestore';

export async function addTopic(uid: string, title: string): Promise<{ success: boolean; message: string; }> {
  if (!uid || !db) {
    return { success: false, message: 'User not authenticated or database not available.' };
  }
  const validatedFields = z.object({
    title: z.string().min(3, { message: 'Topic title must be at least 3 characters long.' }),
  }).safeParse({ title });

  if (!validatedFields.success) {
    return { success: false, message: validatedFields.error.flatten().fieldErrors.title?.[0] ?? 'Invalid title.' };
  }
  
  const now = new Date();
  const newTopicData = {
    title: validatedFields.data.title,
    createdAt: now.toISOString(),
    stabilityScore: 5,
    difficultyScore: 1,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: addDays(now, 1).toISOString(),
    revisionHistory: [],
    userId: uid,
  };

  try {
    const userTopicsCollection = collection(db, 'users', uid, 'topics');
    await addDoc(userTopicsCollection, newTopicData);
    
    revalidatePath('/dashboard');
    revalidatePath('/dashboard/all-topics');
    return { success: true, message: `Topic "${validatedFields.data.title}" added.` };
  } catch (error) {
    console.error("Error adding topic: ", error);
    return { success: false, message: 'Failed to add topic.' };
  }
}

export async function getTopics(uid: string): Promise<Topic[]> {
  if (!uid || !db) return [];
  const topicsCollection = collection(db, 'users', uid, 'topics');
  const topicSnapshot = await getDocs(topicsCollection);
  const topicsList = topicSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Topic));
  return topicsList;
}

export async function getTopicById(uid: string, id: string): Promise<Topic | undefined> {
  if (!uid || !db) return undefined;
  const topicDocRef = doc(db, 'users', uid, 'topics', id);
  const topicSnap = await getDoc(topicDocRef);
  if (topicSnap.exists()) {
    return { id: topicSnap.id, ...topicSnap.data() } as Topic;
  }
  return undefined;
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
  uid: string,
  topicId: string,
  wasCorrect: boolean,
  questionType: 'conceptual' | 'application' | 'scenario'
): Promise<QuizResult> {
  if (!uid || !db) {
    throw new Error("User not authenticated or database not available.");
  }

  const topicDocRef = doc(db, 'users', uid, 'topics', topicId);
  const topicSnap = await getDoc(topicDocRef);

  if (!topicSnap.exists()) {
    throw new Error("Topic not found.");
  }

  const topicBefore = { id: topicSnap.id, ...topicSnap.data() } as Topic;
  const now = new Date();

  // 1. Calculate current retrievability
  const retrievabilityBefore = calculateRetrievability(topicBefore);

  // 2. Update Stability
  const stabilityMultiplier = wasCorrect ? 1.25 : 0.8;
  const afterStability = topicBefore.stabilityScore * stabilityMultiplier;

  // 3. Update Difficulty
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

  const updatedTopicData = {
    stabilityScore: afterStability,
    difficultyScore: afterDifficulty,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextReviewAt.toISOString(),
    revisionHistory: [...topicBefore.revisionHistory, newRevision],
  };
  
  await updateDoc(topicDocRef, updatedTopicData);

  const topicAfter: Topic = {
    ...topicBefore,
    ...updatedTopicData,
  };

  const retrievabilityAfter = calculateRetrievability(topicAfter);

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/all-topics');
  revalidatePath('/dashboard/weak-areas');
  revalidatePath('/');

  return { topicBefore, topicAfter, wasCorrect, retrievabilityBefore, retrievabilityAfter };
}
