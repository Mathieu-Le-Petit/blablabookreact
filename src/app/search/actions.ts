'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { searchGoogleBooks } from '@/lib/google-books';
import type { BookMetadata } from '@/lib/types';

export async function searchBooksAction(
  query: string
): Promise<{ results?: BookMetadata[]; error?: string }> {
  if (!query.trim()) {
    return { results: [] };
  }

  try {
    const results = await searchGoogleBooks(query);
    return { results };
  } catch {
    return { error: 'Search is unavailable right now. Please try again.' };
  }
}

export async function importBookAction(
  book: BookMetadata
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'You must be signed in to add a book.' };
  }

  const { data: bookRow, error: upsertError } = await supabase
    .from('books')
    .upsert(
      {
        google_books_id: book.googleBooksId,
        title: book.title,
        authors: book.authors,
        cover_url: book.coverUrl,
        description: book.description,
        page_count: book.pageCount,
      },
      { onConflict: 'google_books_id' }
    )
    .select('id')
    .single();

  if (upsertError || !bookRow) {
    return { error: 'Could not save this book. Please try again.' };
  }

  const { error: insertError } = await supabase.from('user_books').insert({
    user_id: user.id,
    book_id: bookRow.id,
    shelf: 'want_to_read',
  });

  if (insertError) {
    if (insertError.code === '23505') {
      return { error: 'This book is already in your library.' };
    }
    return { error: 'Could not add this book to your library.' };
  }

  revalidatePath('/library');
  return {};
}
