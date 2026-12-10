import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { groupByShelf } from '@/lib/shelves';
import { Shelf } from '@/components/shelf';
import type { Shelf as ShelfId, UserBookWithBook } from '@/lib/types';

// What you're reading now matters most, so it comes first.
const LIBRARY_ORDER: ShelfId[] = ['reading', 'want_to_read', 'read'];

export default async function LibraryPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  type UserBookRow = {
    id: string;
    user_id: string;
    book_id: string;
    shelf: UserBookWithBook['shelf'];
    rating: number | null;
    review: string | null;
    progress_pages: number | null;
    progress_percent: number | null;
    started_at: string | null;
    finished_at: string | null;
    created_at: string;
    updated_at: string;
    book: {
      id: string;
      google_books_id: string | null;
      open_library_id: string | null;
      isbn: string | null;
      title: string;
      authors: string[];
      cover_url: string | null;
      description: string | null;
      page_count: number | null;
    };
  };

  const { data, error } = await supabase
    .from('user_books')
    .select(
      `id, user_id, book_id, shelf, rating, review, progress_pages, progress_percent, started_at, finished_at, created_at, updated_at,
       book:books ( id, google_books_id, open_library_id, isbn, title, authors, cover_url, description, page_count )`
    )
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
    .returns<UserBookRow[]>();

  if (error) {
    throw new Error('Could not load your library.');
  }

  const userBooks: UserBookWithBook[] = (data ?? []).map((row) => ({
    id: row.id,
    userId: row.user_id,
    bookId: row.book_id,
    shelf: row.shelf,
    rating: row.rating,
    review: row.review,
    progressPages: row.progress_pages,
    progressPercent: row.progress_percent,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    book: {
      id: row.book.id,
      googleBooksId: row.book.google_books_id,
      openLibraryId: row.book.open_library_id,
      isbn: row.book.isbn,
      title: row.book.title,
      authors: row.book.authors,
      coverUrl: row.book.cover_url,
      description: row.book.description,
      pageCount: row.book.page_count,
    },
  }));

  const grouped = groupByShelf(userBooks);

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-4xl font-semibold tracking-tight">Ma bibliothèque</h1>
        {userBooks.length === 0 && (
          <Link
            href="/search"
            className="rounded bg-library px-4 py-2 font-medium text-white hover:bg-library-dark"
          >
            Trouver votre premier livre
          </Link>
        )}
      </div>
      {LIBRARY_ORDER.map((shelf, index) => (
        <Shelf key={shelf} shelf={shelf} userBooks={grouped[shelf]} isFirst={index === 0} />
      ))}
    </main>
  );
}
