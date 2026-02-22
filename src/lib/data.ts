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
        memoryStrength: 60,
        question: 'What is wave-particle duality?',
        answer: 'It is the concept that every particle may be partly described in terms not only of particles, but also of waves.',
        isCorrect: true,
      },
      {
        date: subDays(now, 5).toISOString(),
        memoryStrength: 85,
        question: 'Explain Heisenberg\'s Uncertainty Principle.',
        answer: 'The principle states that there is a fundamental limit to the precision with which certain pairs of physical properties of a particle can be known.',
        isCorrect: true,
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
        memoryStrength: 55,
        question: 'What is the equivalence principle?',
        answer: 'It states that gravitational and inertial mass are equivalent.',
        isCorrect: true,
      },
      {
        date: subDays(now, 10).toISOString(),
        memoryStrength: 45,
        question: 'What is a black hole?',
        answer: 'A star.',
        isCorrect: false,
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
        memoryStrength: 70,
        question: 'What is supervised learning?',
        answer: 'A type of machine learning where the model learns from labeled data.',
        isCorrect: true,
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
        memoryStrength: 95,
        question: 'What is Avogadro\'s number?',
        answer: '6.022 x 10^23',
        isCorrect: true,
        },
    ],
    },
];
