import type { ReviewItem } from '../types';

/**
 * Static reviews data (replace dummy entries with real student/alumni testimonials).
 * How to add a review: append a new ReviewItem object with a unique `id`, `author`, `role`, and `text`.
 */
export const REVIEWS_DATA: ReviewItem[] = [
  {
    id: 'dummy-review-1',
    author: '[Dummy] Ananya Kulkarni',
    role: 'SY Comp, CCEW',
    text: 'The Azure workshop helped me deploy my very first full-stack project with confidence.',
  },
  {
    id: 'dummy-review-2',
    author: '[Dummy] Sneha Deshmukh',
    role: 'TY IT, CCEW',
    text: 'MLSC sessions strike a great balance between fundamentals and practical engineering.',
  },
  {
    id: 'dummy-review-3',
    author: '[Dummy] Riya Joshi',
    role: 'Alumni & Former Lead',
    text: 'Being part of MLSC CCEW gave me a supportive peer community and mentorship opportunities.',
  },
];
