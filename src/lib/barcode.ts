import { parseIsbn } from '@/lib/isbn';

// The first scanned value that is a valid ISBN, as an ISBN-13.
export function firstIsbn(rawValues: string[]): string | null {
  for (const value of rawValues) {
    const isbn = parseIsbn(value);
    if (isbn) return isbn;
  }
  return null;
}
