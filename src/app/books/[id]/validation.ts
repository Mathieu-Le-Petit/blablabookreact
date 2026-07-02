import type { Shelf } from '@/lib/types';

export interface UpdateUserBookInput {
  userBookId: string;
  shelf: Shelf;
  rating: number | null;
  review: string | null;
  progressPages: number | null;
  progressPercent: number | null;
}

export function validateUpdateUserBookInput(
  input: UpdateUserBookInput
): string | null {
  if (input.rating !== null && (input.rating < 1 || input.rating > 5)) {
    return 'Rating must be between 1 and 5.';
  }
  if (
    input.progressPercent !== null &&
    (input.progressPercent < 0 || input.progressPercent > 100)
  ) {
    return 'Progress percent must be between 0 and 100.';
  }
  if (input.progressPages !== null && input.progressPages < 0) {
    return 'Progress pages cannot be negative.';
  }
  return null;
}
