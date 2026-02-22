export type Revision = {
  date: string; // ISO string
  beforeStrength: number;
  afterStrength: number;
  result: 'correct' | 'incorrect';
};

export type Topic = {
  id: string;
  title: string;
  createdAt: string; // ISO string
  memoryStrength: number; // 0-100
  nextRevisionDate: string; // ISO string
  decayRate: number; // 0-1
  revisionHistory: Revision[];
  revisionDue?: boolean;
};
