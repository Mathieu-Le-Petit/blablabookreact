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
    return 'La note doit être comprise entre 1 et 5.';
  }
  if (
    input.progressPercent !== null &&
    (input.progressPercent < 0 || input.progressPercent > 100)
  ) {
    return 'Le pourcentage doit être compris entre 0 et 100.';
  }
  if (input.progressPages !== null && input.progressPages < 0) {
    return 'Le nombre de pages lues ne peut pas être négatif.';
  }
  return null;
}
