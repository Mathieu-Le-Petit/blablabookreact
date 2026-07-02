import { describe, expect, it } from 'vitest';
import { isProtectedPath } from './middleware';

describe('isProtectedPath', () => {
  it('protects exact and nested library, search, and book paths', () => {
    expect(isProtectedPath('/library')).toBe(true);
    expect(isProtectedPath('/search')).toBe(true);
    expect(isProtectedPath('/books/123')).toBe(true);
  });

  it('does not protect login, signup, or the home page', () => {
    expect(isProtectedPath('/login')).toBe(false);
    expect(isProtectedPath('/signup')).toBe(false);
    expect(isProtectedPath('/')).toBe(false);
  });
});
