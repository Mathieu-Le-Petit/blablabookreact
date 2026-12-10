import type { BookMetadata } from '@/lib/types';

/** A stable key for a book, whichever source it comes from. */
export function bookKey(book: Pick<BookMetadata, 'googleBooksId' | 'openLibraryId'>): string {
  return book.googleBooksId ? `google:${book.googleBooksId}` : `openlibrary:${book.openLibraryId}`;
}
