'use server';
/**
 * @fileOverview A Genkit flow for generating a single adaptive quiz question.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Output Schema
const QuizQuestionSchema = z.object({
  question: z.string().describe('A single, clear, conceptual quiz question about the topic.'),
  options: z.array(z.string()).length(4).describe('An array of 4 possible answers. One must be correct.'),
  correctIndex: z.number().min(0).max(3).describe('The index of the correct answer in the options array.'),
  explanation: z.string().describe('A brief and clear explanation for why the correct answer is right.'),
});
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;

// Input Schema
const GenerateQuizQuestionInputSchema = z.object({
  topic: z.string().describe('The topic for which to generate a quiz question.'),
  difficultyContext: z.enum(['low', 'medium', 'high']).describe('The conceptual difficulty for the question based on user memory.'),
});
export type GenerateQuizQuestionInput = z.infer<typeof GenerateQuizQuestionInputSchema>;

// Wrapper function to call the flow
export async function generateQuizQuestion(input: GenerateQuizQuestionInput): Promise<QuizQuestion> {
  return generateQuizQuestionFlow(input);
}

// Define the Genkit prompt
const generateQuizQuestionPrompt = ai.definePrompt({
  name: 'generateQuizQuestionPrompt',
  input: { schema: GenerateQuizQuestionInputSchema },
  output: { schema: QuizQuestionSchema },
  prompt: `You are a scientific learning assistant. Your task is to generate a single, high-quality multiple-choice question to test a user's conceptual understanding of a given topic, adapted to a specific difficulty level.

The question should not be a simple factual recall but should require understanding or application of a concept, tailored to the user's current memory state.

Topic: "{{{topic}}}"
Difficulty Context: "{{{difficultyContext}}}"

Based on the difficulty context, generate an appropriate question:
- low: A conceptual recall question to check for foundational knowledge.
- medium: An application-level question that requires using the concept in a simple scenario.
- high: A complex, scenario-based, or edge-case question that tests a deep and nuanced understanding.


Generate one question with four options. Ensure one option is clearly correct. The other three options should be plausible but incorrect distractors.

Provide the output in the specified JSON format, including the question, a 4-element array of options, the 0-based index of the correct answer, and a concise explanation.
`,
});

// Define the Genkit flow
const generateQuizQuestionFlow = ai.defineFlow(
  {
    name: 'generateQuizQuestionFlow',
    inputSchema: GenerateQuizQuestionInputSchema,
    outputSchema: QuizQuestionSchema,
  },
  async (input) => {
    const { output } = await generateQuizQuestionPrompt(input);
    if (!output) {
      throw new Error('Failed to generate a quiz question from the AI.');
    }
    return output;
  }
);
