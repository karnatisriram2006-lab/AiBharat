'use server';

import {
  generateQuizQuestion,
  type GenerateQuizQuestionInput,
  type QuizQuestion,
} from '@/ai/flows/generate-quiz-question';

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
