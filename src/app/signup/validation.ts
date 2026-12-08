export function validateSignupInput(
  email: string,
  password: string,
  username: string
): string | null {
  if (!email || !password || !username) {
    return 'L’e-mail, le mot de passe et le nom d’utilisateur sont obligatoires.';
  }
  if (password.length < 8) {
    return 'Le mot de passe doit contenir au moins 8 caractères.';
  }
  return null;
}

// Supabase error codes: https://supabase.com/docs/guides/auth/debugging/error-codes
export function signupErrorMessage(code: string | undefined): string {
  if (code === 'user_already_exists') {
    return 'Un compte existe déjà avec cet e-mail.';
  }
  return 'Impossible de créer votre compte. Réessayez.';
}
