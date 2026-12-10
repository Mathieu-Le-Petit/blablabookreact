import type { BookMetadata } from '@/lib/types';
import { toSecureCoverUrl } from '@/lib/covers';

interface OpenLibraryEdition {
  key?: string;
  title?: string;
  authors?: { name?: string }[];
  number_of_pages?: number;
  cover?: { medium?: string };
  identifiers?: { openlibrary?: string[] };
}

export function mapOpenLibraryEdition(edition: unknown, isbn13: string): BookMetadata {
  const data = (edition ?? {}) as OpenLibraryEdition;
  const fromKey = data.key?.match(/^\/books\/(OL\w+M)$/)?.[1];
  return {
    googleBooksId: null,
    openLibraryId: fromKey ?? data.identifiers?.openlibrary?.[0] ?? null,
    isbn: isbn13,
    title: data.title ?? 'Sans titre',
    authors: (data.authors ?? []).flatMap((author) => (author.name ? [author.name] : [])),
    coverUrl: toSecureCoverUrl(data.cover?.medium ?? null),
    description: null,
    pageCount:
      data.number_of_pages && data.number_of_pages > 0 ? data.number_of_pages : null,
  };
}

// Finds the edition for an ISBN-13, or null. Throws when Open Library is unreachable.
export async function findOpenLibraryBookByIsbn(isbn13: string): Promise<BookMetadata | null> {
  const response = await fetch(
    `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn13}&format=json&jscmd=data`,
    { headers: { 'User-Agent': 'BlaBlaBook (book tracker)' } }
  );

  if (!response.ok) {
    throw new Error(`Open Library API error: ${response.status}`);
  }

  const data: Record<string, unknown> = await response.json();
  const edition = data[`ISBN:${isbn13}`];
  if (!edition) return null;
  const book = mapOpenLibraryEdition(edition, isbn13);
  // Without an Open Library id the book could not be stored: count it as not found.
  return book.openLibraryId ? book : null;
}
