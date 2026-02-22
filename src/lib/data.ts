import { addDays, subDays } from 'date-fns';
import type { Topic } from './types';

const now = new Date();

export const mockTopics: Topic[] = [
  {
    id: '1',
    title: 'Quantum Mechanics',
    createdAt: subDays(now, 20).toISOString(),
    memoryStrength: 85,
    nextRevisionDate: addDays(now, 10).toISOString(),
    decayRate: 0.4,
    revisionHistory: [
      {
        date: subDays(now, 15).toISOString(),
        beforeStrength: 50,
        afterStrength: 60,
        result: 'correct',
      },
      {
        date: subDays(now, 5).toISOString(),
        beforeStrength: 75,
        afterStrength: 85,
        result: 'correct',
      },
    ],
  },
  {
    id: '2',
    title: 'General Relativity',
    createdAt: subDays(now, 30).toISOString(),
    memoryStrength: 45,
    nextRevisionDate: subDays(now, 1).toISOString(),
    decayRate: 0.6,
    revisionHistory: [
      {
        date: subDays(now, 20).toISOString(),
        beforeStrength: 45,
        afterStrength: 55,
        result: 'correct',
      },
      {
        date: subDays(now, 10).toISOString(),
        beforeStrength: 50,
        afterStrength: 45,
        result: 'incorrect',
      },
    ],
    revisionDue: true,
  },
  {
    id: '3',
    title: 'Machine Learning Basics',
    createdAt: subDays(now, 5).toISOString(),
    memoryStrength: 70,
    nextRevisionDate: addDays(now, 2).toISOString(),
    decayRate: 0.5,
    revisionHistory: [
       {
        date: subDays(now, 2).toISOString(),
        beforeStrength: 60,
        afterStrength: 70,
        result: 'correct',
      },
    ],
  },
  {
    id: '4',
    title: 'Cellular Biology',
    createdAt: subDays(now, 45).toISOString(),
    memoryStrength: 30,
    nextRevisionDate: addDays(now, 1).toISOString(),
    decayRate: 0.7,
    revisionHistory: [],
  },
    {
    id: '5',
    title: 'Stoichiometry',
    createdAt: subDays(now, 10).toISOString(),
    memoryStrength: 95,
    nextRevisionDate: addDays(now, 25).toISOString(),
    decayRate: 0.3,
    revisionHistory: [
      {
        date: subDays(now, 5).toISOString(),
        beforeStrength: 90,
        afterStrength: 95,
        result: 'correct',
      },
    ],
    },
];
