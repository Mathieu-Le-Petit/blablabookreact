import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { BookDetailForm } from './book-detail-form';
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
    };
  };

  const { data, error } = await supabase
    .from('user_books')
    .select(
      `id, shelf, rating, review, progress_pages, progress_percent,
       book:books ( title, authors, cover_url, description )`
    )
    .eq('id', id)
    .eq('user_id', user.id)
    .single()
    .returns<BookDetailRow>();

  if (error || !data) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-1 text-2xl font-semibold">{data.book.title}</h1>
      <p className="mb-6 text-gray-600">{data.book.authors.join(', ')}</p>
      <BookDetailForm
        userBookId={data.id}
        initialShelf={data.shelf}
        initialRating={data.rating}
        initialReview={data.review}
        initialProgressPages={data.progress_pages}
        initialProgressPercent={data.progress_percent}
      />
    </main>
  );
}
