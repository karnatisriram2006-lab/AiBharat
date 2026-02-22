import { differenceInDays } from 'date-fns';
import type { Topic } from './types';

export function calculateRetrievability(topic: Topic): number {
    const daysSinceReview = differenceInDays(new Date(), new Date(topic.lastReviewedAt));
    return Math.exp(-daysSinceReview / topic.stabilityScore);
}
