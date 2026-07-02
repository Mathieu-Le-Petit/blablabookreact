import { describe, expect, it } from 'vitest';
import { validateSignupInput } from './actions';

describe('validateSignupInput', () => {
  it('requires email, password, and username', () => {
    expect(validateSignupInput('', 'password123', 'alice')).toBe(
      'Email, password, and username are required.'
    );
    expect(validateSignupInput('a@example.com', '', 'alice')).toBe(
      'Email, password, and username are required.'
    );
    expect(validateSignupInput('a@example.com', 'password123', '')).toBe(
      'Email, password, and username are required.'
    );
  });

  it('requires a password of at least 8 characters', () => {
    expect(validateSignupInput('a@example.com', 'short', 'alice')).toBe(
      'Password must be at least 8 characters.'
    );
  });

  it('returns null when input is valid', () => {
    expect(validateSignupInput('a@example.com', 'password123', 'alice')).toBeNull();
  });
});
