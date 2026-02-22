
'use server';

import { z } from 'zod';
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
  if (!uid) {
    const errorMsg = 'User not authenticated. Blocking write.';
    console.error(`addTopic Error: ${errorMsg}`);
    return { success: false, message: errorMsg };
  }
  if (!db) {
    const errorMsg = 'Database not available. Blocking write.';
    console.error(`addTopic Error: ${errorMsg}`);
    return { success: false, message: errorMsg };
  }

  const validatedFields = z.object({
    title: z.string().min(3, { message: 'Topic title must be at least 3 characters long.' }),
  }).safeParse({ title });

  if (!validatedFields.success) {
    const errorMsg = validatedFields.error.flatten().fieldErrors.title?.[0] ?? 'Invalid title.';
    return { success: false, message: errorMsg };
  }
  
  const now = new Date();
  const newTopicData = {
    title: validatedFields.data.title,
    createdAt: now.toISOString(),
    stabilityScore: 2,
    difficultyScore: 1,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: addDays(now, 1).toISOString(),
    revisionHistory: [],
  };

  try {
    const path = `users/${uid}/topics`;
    console.log("Writing to:", path);
    const userTopicsCollection = collection(db, path);
    await addDoc(userTopicsCollection, newTopicData);
    console.log("Topic successfully created in Firestore.");
    
    return { success: true, message: `Topic "${validatedFields.data.title}" added.` };
  } catch (error: any) {
    console.error("Firestore write failed:", error.code, error.message);
    if (error.code === 'permission-denied') {
        return { success: false, message: 'Permission Denied. Please ensure your Firestore security rules are published correctly and you are logged in.' };
    }
    return { success: false, message: 'Failed to save topic to the database.' };
  }
}

export async function getTopics(uid: string): Promise<{ success: boolean; topics: Topic[]; error?: string; }> {
  if (!uid || !db) {
    const errorMsg = "Firestore Error: User not authenticated or database not available.";
    console.error(errorMsg);
    return { success: false, topics: [], error: errorMsg };
  }
  try {
    const path = `users/${uid}/topics`;
    console.log("Reading from:", path);
    const topicsCollection = collection(db, path);
    const topicSnapshot = await getDocs(topicsCollection);
    const topicsList = topicSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Topic));
    return { success: true, topics: topicsList };
  } catch (error: any) {
    console.error("Firestore getTopics failed:", error.code, error.message);
    const userMessage = error.code === 'permission-denied' 
        ? 'Permission Denied. Your request to fetch topics was blocked by Firestore security rules.'
        : `An error occurred while fetching topics: ${error.message}`;
    return { success: false, topics: [], error: userMessage };
  }
}

export async function getTopicById(uid: string, id: string): Promise<{ success: boolean; topic?: Topic; error?: string; }> {
  if (!uid || !db) {
    const errorMsg = "Firestore Error: User not authenticated or database not available.";
    console.error(errorMsg);
    return { success: false, error: errorMsg };
  }
  try {
    const path = `users/${uid}/topics/${id}`;
    console.log("Reading from:", path);
    const topicDocRef = doc(db, path);
    const topicSnap = await getDoc(topicDocRef);
    if (topicSnap.exists()) {
      return { success: true, topic: { id: topicSnap.id, ...topicSnap.data() } as Topic };
    }
    return { success: false, error: "Topic not found." };
  } catch (error: any)
  {
    console.error("Firestore getTopicById failed:", error.code, error.message);
    const userMessage = error.code === 'permission-denied'
        ? 'Permission Denied. Your request to fetch this topic was blocked by security rules.'
        : `An error occurred while fetching the topic: ${error.message}`;
    return { success: false, error: userMessage };
  }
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

  try {
    const path = `users/${uid}/topics/${topicId}`;
    console.log("Updating document at:", path);
    const topicDocRef = doc(db, path);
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

    return { topicBefore, topicAfter, wasCorrect, retrievabilityBefore, retrievabilityAfter };
  } catch (error: any) {
    console.error("Firestore Error on submitQuizAnswerAction:", error.code, error.message);
    throw new Error('Failed to submit answer. Please check your permissions.');
  }
}
