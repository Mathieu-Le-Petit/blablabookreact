import type { BookMetadata } from '@/lib/types';

/** The books row to upsert for a book, and the unique column it conflicts on. */
export function toBookRow(book: BookMetadata): {
  row: Record<string, unknown>;
  onConflict: 'google_books_id' | 'open_library_id';
} {
  const row: Record<string, unknown> = {
    title: book.title,
    authors: book.authors,
    cover_url: book.coverUrl,
    description: book.description,
    page_count: book.pageCount,
  };
  // An unknown ISBN is left out, so the upsert keeps one already stored.
  if (book.isbn) row.isbn = book.isbn;

  if (book.googleBooksId) {
    row.google_books_id = book.googleBooksId;
    return { row, onConflict: 'google_books_id' };
  }
  row.open_library_id = book.openLibraryId;
  return { row, onConflict: 'open_library_id' };
}
