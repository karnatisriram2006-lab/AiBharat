import { addDays, subDays } from 'date-fns';
import type { Topic } from './types';

const now = new Date();

export const mockTopics: Topic[] = [
  {
    id: '1',
    title: 'Quantum Mechanics',
    createdAt: subDays(now, 20).toISOString(),
    stabilityScore: 40,
    difficultyScore: 1.5,
    lastReviewedAt: subDays(now, 5).toISOString(),
    nextReviewAt: addDays(now, 10).toISOString(),
    revisionHistory: [
      {
        date: subDays(now, 15).toISOString(),
        beforeStability: 25,
        afterStability: 32,
        result: 'correct',
        questionType: 'conceptual',
      },
      {
        date: subDays(now, 5).toISOString(),
        beforeStability: 32,
        afterStability: 40,
        result: 'correct',
        questionType: 'application',
      },
    ],
  },
  {
    id: '2',
    title: 'General Relativity',
    createdAt: subDays(now, 30).toISOString(),
    stabilityScore: 15,
    difficultyScore: 1.8,
    lastReviewedAt: subDays(now, 10).toISOString(),
    nextReviewAt: subDays(now, 1).toISOString(),
    revisionHistory: [
       {
        date: subDays(now, 20).toISOString(),
        beforeStability: 18,
        afterStability: 22,
        result: 'correct',
        questionType: 'conceptual',
      },
      {
        date: subDays(now, 10).toISOString(),
        beforeStability: 20, // Assumes some decay
        afterStability: 15,
        result: 'incorrect',
        questionType: 'application',
      },
    ],
  },
  {
    id: '3',
    title: 'Machine Learning Basics',
    createdAt: subDays(now, 5).toISOString(),
    stabilityScore: 25,
    difficultyScore: 1.0,
    lastReviewedAt: subDays(now, 2).toISOString(),
    nextReviewAt: addDays(now, 2).toISOString(),
    revisionHistory: [
       {
        date: subDays(now, 2).toISOString(),
        beforeStability: 20,
        afterStability: 25,
        result: 'correct',
        questionType: 'conceptual',
      },
    ],
  },
  {
    id: '4',
    title: 'Cellular Biology',
    createdAt: subDays(now, 45).toISOString(),
    stabilityScore: 8,
    difficultyScore: 1.2,
    lastReviewedAt: subDays(now, 20).toISOString(),
    nextReviewAt: addDays(now, 1).toISOString(),
    revisionHistory: [],
  },
    {
    id: '5',
    title: 'Stoichiometry',
    createdAt: subDays(now, 10).toISOString(),
    stabilityScore: 60,
    difficultyScore: 0.8,
    lastReviewedAt: subDays(now, 5).toISOString(),
    nextReviewAt: addDays(now, 25).toISOString(),
    revisionHistory: [
      {
        date: subDays(now, 5).toISOString(),
        beforeStability: 50,
        afterStability: 60,
        result: 'correct',
        questionType: 'application',
      },
    ],
    },
];
