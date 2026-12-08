import { describe, expect, it } from 'vitest';
import { validateUpdateUserBookInput } from './actions';

function baseInput() {
  return {
    userBookId: '1',
    shelf: 'reading' as const,
    rating: null,
    review: null,
    progressPages: null,
    progressPercent: null,
  };
}

describe('validateUpdateUserBookInput', () => {
  it('rejects a rating outside 1-5', () => {
    expect(validateUpdateUserBookInput({ ...baseInput(), rating: 0 })).toBe(
      'La note doit être comprise entre 1 et 5.'
    );
    expect(validateUpdateUserBookInput({ ...baseInput(), rating: 6 })).toBe(
      'La note doit être comprise entre 1 et 5.'
    );
  });

  it('rejects a progress percent outside 0-100', () => {
    expect(
      validateUpdateUserBookInput({ ...baseInput(), progressPercent: 101 })
    ).toBe('Le pourcentage doit être compris entre 0 et 100.');
    expect(
      validateUpdateUserBookInput({ ...baseInput(), progressPercent: -1 })
    ).toBe('Le pourcentage doit être compris entre 0 et 100.');
  });

  it('rejects negative progress pages', () => {
    expect(validateUpdateUserBookInput({ ...baseInput(), progressPages: -5 })).toBe(
      'Le nombre de pages lues ne peut pas être négatif.'
    );
  });

  it('returns null for valid input', () => {
    expect(
      validateUpdateUserBookInput({
        ...baseInput(),
        rating: 4,
        progressPercent: 50,
        progressPages: 200,
      })
    ).toBeNull();
  });
});
