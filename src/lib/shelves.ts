import type { Shelf, UserBookWithBook } from '@/lib/types';

export const SHELVES: Shelf[] = ['want_to_read', 'reading', 'read'];

export const SHELF_LABELS: Record<Shelf, string> = {
  want_to_read: 'Want to Read',
  reading: 'Reading',
  read: 'Read',
};

export function groupByShelf(
  userBooks: UserBookWithBook[]
): Record<Shelf, UserBookWithBook[]> {
  const grouped: Record<Shelf, UserBookWithBook[]> = {
    want_to_read: [],
    reading: [],
    read: [],
  };

  for (const userBook of userBooks) {
    grouped[userBook.shelf].push(userBook);
  }

  return grouped;
}
