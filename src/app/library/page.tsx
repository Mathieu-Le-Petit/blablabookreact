import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { groupByShelf, SHELVES, SHELF_LABELS } from '@/lib/shelves';
import type { UserBookWithBook } from '@/lib/types';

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
      google_books_id: string;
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
       book:books ( id, google_books_id, title, authors, cover_url, description, page_count )`
    )
    .eq('user_id', user.id)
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
      title: row.book.title,
      authors: row.book.authors,
      coverUrl: row.book.cover_url,
      description: row.book.description,
      pageCount: row.book.page_count,
    },
  }));

  const grouped = groupByShelf(userBooks);

  return (
    <main className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Library</h1>
        <Link href="/search" className="text-blue-600">
          Search books
        </Link>
      </div>
      {SHELVES.map((shelf) => (
        <section key={shelf} className="mb-8">
          <h2 className="text-lg font-medium mb-3">{SHELF_LABELS[shelf]}</h2>
          {grouped[shelf].length === 0 ? (
            <p className="text-sm text-gray-500">No books yet.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {grouped[shelf].map((userBook) => (
                <li key={userBook.id}>
                  <Link href={`/books/${userBook.id}`} className="block">
                    {userBook.book.coverUrl && (
                      <img
                        src={userBook.book.coverUrl}
                        alt={userBook.book.title}
                        className="mb-2 h-40 w-full object-cover"
                      />
                    )}
                    <p className="text-sm font-medium">{userBook.book.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </main>
  );
}
