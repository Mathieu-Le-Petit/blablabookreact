import { describe, expect, it } from 'vitest';
import { signupErrorMessage, validateSignupInput } from './actions';

describe('validateSignupInput', () => {
  it('requires email, password, and username', () => {
    expect(validateSignupInput('', 'livres-et-thé!', 'alice')).toBe(
      'L’e-mail, le mot de passe et le nom d’utilisateur sont obligatoires.'
    );
    expect(validateSignupInput('a@example.com', '', 'alice')).toBe(
      'L’e-mail, le mot de passe et le nom d’utilisateur sont obligatoires.'
    );
    expect(validateSignupInput('a@example.com', 'livres-et-thé!', '')).toBe(
      'L’e-mail, le mot de passe et le nom d’utilisateur sont obligatoires.'
    );
  });

  it('requires a password of at least 12 characters', () => {
    expect(validateSignupInput('a@example.com', 'court!', 'alice')).toBe(
      'Le mot de passe doit contenir au moins 12 caractères.'
    );
    expect(validateSignupInput('a@example.com', 'onze-signes', 'alice')).toBe(
      'Le mot de passe doit contenir au moins 12 caractères.'
    );
  });

  it('requires at least one special character, among those Supabase counts as symbols', () => {
    expect(validateSignupInput('a@example.com', 'motdepasse2026', 'alice')).toBe(
      'Le mot de passe doit contenir au moins un caractère spécial, par exemple ! ? @ # $ % & * - _'
    );
    // Accented letters are letters, not symbols.
    expect(validateSignupInput('a@example.com', 'éléphantéléphant', 'alice')).toBe(
      'Le mot de passe doit contenir au moins un caractère spécial, par exemple ! ? @ # $ % & * - _'
    );
    for (const symbol of '!@#$%^&*()_+-=[]{};\'\\:"|<>?,./`~') {
      expect(validateSignupInput('a@example.com', `motdepasse12${symbol}`, 'alice')).toBeNull();
    }
  });

  it('returns null when input is valid', () => {
    expect(validateSignupInput('a@example.com', 'livres-et-thé!', 'alice')).toBeNull();
  });
});

describe('signupErrorMessage', () => {
  it('tells the user when the email already has an account', () => {
    expect(signupErrorMessage('user_already_exists')).toBe('Un compte existe déjà avec cet e-mail.');
  });

  it('explains when Supabase finds the password too weak', () => {
    expect(signupErrorMessage('weak_password')).toBe(
      'Ce mot de passe est trop faible. Choisissez-en un plus long ou plus varié.'
    );
  });

  it('falls back to a generic message for other errors', () => {
    expect(signupErrorMessage('over_email_send_rate_limit')).toBe(
      'Impossible de créer votre compte. Réessayez.'
    );
    expect(signupErrorMessage(undefined)).toBe('Impossible de créer votre compte. Réessayez.');
  });
});
