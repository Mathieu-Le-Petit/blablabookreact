import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { BookDetailForm } from './book-detail-form';
import { RemoveBookButton } from './remove-book-button';
import { BookCover } from '@/components/book-cover';
import type { Shelf } from '@/lib/types';

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  type BookDetailRow = {
    id: string;
    shelf: Shelf;
    rating: number | null;
    review: string | null;
    progress_pages: number | null;
    progress_percent: number | null;
    book: {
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
      `id, shelf, rating, review, progress_pages, progress_percent,
       book:books ( title, authors, cover_url, description, page_count )`
    )
    .eq('id', id)
    .eq('user_id', user.id)
    .single()
    .returns<BookDetailRow>();

  if (error || !data) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <Link href="/library" className="text-sm text-library underline underline-offset-2">
        Retour à ma bibliothèque
      </Link>

      <div className="mt-6 grid gap-10 md:grid-cols-[200px_1fr]">
        <BookCover
          title={data.book.title}
          authors={data.book.authors}
          coverUrl={data.book.cover_url}
          width={200}
          priority
          className="max-md:mx-auto"
        />

        <div className="min-w-0">
          <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight">
            {data.book.title}
          </h1>
          {data.book.authors.length > 0 && (
            <p className="mt-2 text-lg text-muted">{data.book.authors.join(', ')}</p>
          )}
          {data.book.page_count ? (
            <p className="mt-1 text-sm text-muted">{data.book.page_count} pages</p>
          ) : null}
          {data.book.description && (
            <p className="mt-5 max-w-prose text-muted line-clamp-6">{data.book.description}</p>
          )}

          <BookDetailForm
            userBookId={data.id}
            pageCount={data.book.page_count}
            initialShelf={data.shelf}
            initialRating={data.rating}
            initialReview={data.review}
            initialProgressPages={data.progress_pages}
            initialProgressPercent={data.progress_percent}
          />

          <RemoveBookButton userBookId={data.id} />
        </div>
      </div>
    </main>
  );
}
