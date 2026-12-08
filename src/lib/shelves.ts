import type { Shelf, UserBookWithBook } from '@/lib/types';

export const SHELVES: Shelf[] = ['want_to_read', 'reading', 'read'];

export const SHELF_LABELS: Record<Shelf, string> = {
  want_to_read: 'À lire',
  reading: 'En cours',
  read: 'Lu',
};

// French uses the singular for 0 and 1.
export function formatBookCount(count: number): string {
  return count <= 1 ? `${count} livre` : `${count} livres`;
}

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
