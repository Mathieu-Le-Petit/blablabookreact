export const PASSWORD_MIN_LENGTH = 12;

// The characters Supabase Auth counts as symbols in its password
// requirements, so the site and Supabase agree on what "special" means.
const PASSWORD_SYMBOLS = '!@#$%^&*()_+-=[]{};\'\\:"|<>?,./`~';

export function validateSignupInput(
  email: string,
  password: string,
  username: string
): string | null {
  if (!email || !password || !username) {
    return 'L’e-mail, le mot de passe et le nom d’utilisateur sont obligatoires.';
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`;
  }
  if (![...password].some((char) => PASSWORD_SYMBOLS.includes(char))) {
    return 'Le mot de passe doit contenir au moins un caractère spécial, par exemple ! ? @ # $ % & * - _';
  }
  return null;
}

// Supabase error codes: https://supabase.com/docs/guides/auth/debugging/error-codes
export function signupErrorMessage(code: string | undefined): string {
  if (code === 'user_already_exists') {
    return 'Un compte existe déjà avec cet e-mail.';
  }
  if (code === 'weak_password') {
    return 'Ce mot de passe est trop faible. Choisissez-en un plus long ou plus varié.';
  }
  return 'Impossible de créer votre compte. Réessayez.';
}
