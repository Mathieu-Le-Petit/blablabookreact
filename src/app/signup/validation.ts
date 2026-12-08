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
