export function validateSignupInput(
  email: string,
  password: string,
  username: string
): string | null {
  if (!email || !password || !username) {
    return 'Email, password, and username are required.';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  return null;
}
