'use server';
/**
 * @fileOverview A Genkit flow for AI-Powered Adaptive Learning during revision quizzes.
 *
 * - adaptiveLearning - A function that dynamically adjusts quiz content and difficulty,
 *   provides personalized explanations, and additional examples based on user performance.
 * - AdaptiveLearningInput - The input type for the adaptiveLearning function.
 * - AdaptiveLearningOutput - The return type for the adaptiveLearning function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const AdaptiveLearningInputSchema = z.object({
  topic: z.string().describe('The main topic of the current quiz question.'),
  currentQuestion: z.string().describe('The question just answered by the user.'),
  userAnswer: z.string().describe('The user\'s answer to the current question.'),
  isCorrect: z.boolean().describe('Whether the user\'s answer was correct.'),
  memoryStrength: z.number().min(0).max(100).describe('Current memory strength for the topic (0-100).'),
  revisionHistory: z.array(z.string()).describe('A summary of past performance and learning gaps for this topic.'),
  decayRate: z.number().min(0).max(1).optional().describe('The memory decay rate for the topic, if available.'),
});
export type AdaptiveLearningInput = z.infer<typeof AdaptiveLearningInputSchema>;

// Output Schema
const AdaptiveLearningOutputSchema = z.object({
  feedback: z.string().describe('Constructive feedback on the user\'s last answer.'),
  explanation: z.string().describe('A personalized explanation of the concept, especially if the user struggled or answered incorrectly. Provide a comprehensive explanation if incorrect.'),
  additionalExamples: z.array(z.string()).describe('A list of additional examples related to the concept to reinforce understanding.'),
  nextQuestion: z.string().describe('A new quiz question for the user, potentially adjusted in difficulty or focus.'),
  suggestedDifficultyAdjustment: z.union([z.literal(-1), z.literal(0), z.literal(1)])
    .describe('Suggested adjustment to quiz difficulty: -1 for easier, 0 for same, +1 for harder. Default to 0.'),
  updatedMemoryStrength: z.number().min(0).max(100).describe('The AI\'s suggested updated memory strength (0-100) for the topic based on the current performance.'),
});
export type AdaptiveLearningOutput = z.infer<typeof AdaptiveLearningOutputSchema>;

// Wrapper function to call the flow
export async function adaptiveLearning(input: AdaptiveLearningInput): Promise<AdaptiveLearningOutput> {
  return adaptiveLearningFlow(input);
}

// Define the Genkit prompt
const adaptiveLearningPrompt = ai.definePrompt({
  name: 'adaptiveLearningPrompt',
  input: { schema: AdaptiveLearningInputSchema },
  output: { schema: AdaptiveLearningOutputSchema },
  prompt: `You are an AI-powered adaptive learning assistant for students. Your goal is to help students reinforce their weak areas and improve their understanding during a revision quiz.

The student just answered a question on the topic: "{{{topic}}}"

Current Question: {{{currentQuestion}}}
User's Answer: {{{userAnswer}}}
Was the answer correct? {{{isCorrect}}}

Current memory strength for this topic (0-100, where 100 is perfect memory): {{{memoryStrength}}}
Revision history and learning gaps: {{{revisionHistory}}}
{{#if decayRate}}
Memory decay rate: {{{decayRate}}}
{{/if}}

Based on the user's performance:
1. Provide constructive 'feedback' on their last answer.
2. If the user answered incorrectly, or if their memory strength for the topic is low (below 70), provide a 'personalized explanation' of the concept. Make it clear and concise. If the answer was correct and memory strength is high, simply congratulate them and keep the explanation brief or state it's not needed.
3. Provide one or more 'additionalExamples' to help reinforce understanding, especially if they struggled.
4. Generate a 'nextQuestion'.
   - If the user answered incorrectly or memory strength is low, the next question should be slightly easier or focus on the specific sub-concept they struggled with.
   - If the user answered correctly and memory strength is high, the next question can be slightly harder or cover a related advanced concept within the same topic.
   - If memory strength is moderate (70-85) and they answered correctly, keep the difficulty similar.
5. Determine a 'suggestedDifficultyAdjustment': -1 for easier, 0 for same difficulty, +1 for harder.
6. Calculate an 'updatedMemoryStrength' (0-100) for the topic, reflecting their performance on this question.
   - If correct, increase memory strength (more if they struggled before, less if already high).
   - If incorrect, decrease memory strength (more if it was an easy question, less if it was hard).

Remember to be encouraging and supportive in your feedback and explanations. Ensure all output fields are populated according to the provided schema.
`,
});

// Define the Genkit flow
const adaptiveLearningFlow = ai.defineFlow(
  {
    name: 'adaptiveLearningFlow',
    inputSchema: AdaptiveLearningInputSchema,
    outputSchema: AdaptiveLearningOutputSchema,
  },
  async (input) => {
    const { output } = await adaptiveLearningPrompt(input);
    if (!output) {
      throw new Error('Failed to get output from adaptive learning prompt.');
    }
    return output;
  }
);
