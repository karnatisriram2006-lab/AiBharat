export type Revision = {
  date: string; // ISO string
  questionType: 'conceptual' | 'application' | 'scenario';
  result: 'correct' | 'incorrect';
  beforeStability: number;
  afterStability: number;
};

export type Topic = {
  id:string;
  userId: string;
  title: string;
  createdAt: string; // ISO string
  
  // Core memory model parameters
  stabilityScore: number; // How long a memory lasts. Higher is better.
  difficultyScore: number; // How inherently hard the topic is. Lower is better.

  // State trackers
  lastReviewedAt: string; // ISO string
  nextReviewAt: string; // ISO string
  
  revisionHistory: Revision[];
};
