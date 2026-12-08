import { describe, expect, it } from 'vitest';
import { validateSignupInput } from './actions';

describe('validateSignupInput', () => {
  it('requires email, password, and username', () => {
    expect(validateSignupInput('', 'password123', 'alice')).toBe(
      'L’e-mail, le mot de passe et le nom d’utilisateur sont obligatoires.'
    );
    expect(validateSignupInput('a@example.com', '', 'alice')).toBe(
      'L’e-mail, le mot de passe et le nom d’utilisateur sont obligatoires.'
    );
    expect(validateSignupInput('a@example.com', 'password123', '')).toBe(
      'L’e-mail, le mot de passe et le nom d’utilisateur sont obligatoires.'
    );
  });

  it('requires a password of at least 8 characters', () => {
    expect(validateSignupInput('a@example.com', 'short', 'alice')).toBe(
      'Le mot de passe doit contenir au moins 8 caractères.'
    );
  });

  it('returns null when input is valid', () => {
    expect(validateSignupInput('a@example.com', 'password123', 'alice')).toBeNull();
  });
});
