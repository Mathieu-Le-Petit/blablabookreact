export type Shelf = 'want_to_read' | 'reading' | 'read';

export interface BookMetadata {
  googleBooksId: string | null;
  openLibraryId: string | null;
  isbn: string | null;
  title: string;
  authors: string[];
  coverUrl: string | null;
  description: string | null;
  pageCount: number | null;
}

export interface Book extends BookMetadata {
  id: string;
}

export interface UserBook {
  id: string;
  userId: string;
  bookId: string;
  shelf: Shelf;
  rating: number | null;
  review: string | null;
  progressPages: number | null;
  progressPercent: number | null;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserBookWithBook extends UserBook {
  book: Book;
}
