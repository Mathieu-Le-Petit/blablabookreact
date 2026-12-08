import { describe, expect, it } from 'vitest';
import { signupErrorMessage, validateSignupInput } from './actions';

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

describe('signupErrorMessage', () => {
  it('tells the user when the email already has an account', () => {
    expect(signupErrorMessage('user_already_exists')).toBe('Un compte existe déjà avec cet e-mail.');
  });

  it('falls back to a generic message for other errors', () => {
    expect(signupErrorMessage('over_email_send_rate_limit')).toBe(
      'Impossible de créer votre compte. Réessayez.'
    );
    expect(signupErrorMessage(undefined)).toBe('Impossible de créer votre compte. Réessayez.');
  });
});
