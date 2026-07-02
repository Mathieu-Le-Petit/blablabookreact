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
      'Rating must be between 1 and 5.'
    );
    expect(validateUpdateUserBookInput({ ...baseInput(), rating: 6 })).toBe(
      'Rating must be between 1 and 5.'
    );
  });

  it('rejects a progress percent outside 0-100', () => {
    expect(
      validateUpdateUserBookInput({ ...baseInput(), progressPercent: 101 })
    ).toBe('Progress percent must be between 0 and 100.');
    expect(
      validateUpdateUserBookInput({ ...baseInput(), progressPercent: -1 })
    ).toBe('Progress percent must be between 0 and 100.');
  });

  it('rejects negative progress pages', () => {
    expect(validateUpdateUserBookInput({ ...baseInput(), progressPages: -5 })).toBe(
      'Progress pages cannot be negative.'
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
