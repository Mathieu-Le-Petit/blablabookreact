'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { searchGoogleBooks } from '@/lib/google-books';
import { toBookRow } from '@/app/search/book-row';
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
    return { error: 'La recherche est indisponible pour le moment. Réessayez.' };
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
    return { error: 'Connectez-vous pour ajouter un livre.' };
  }

  const { row, onConflict } = toBookRow(book);
  const { data: bookRow, error: upsertError } = await supabase
    .from('books')
    .upsert(row, { onConflict })
    .select('id')
    .single();

  if (upsertError || !bookRow) {
    return { error: 'Impossible d’enregistrer ce livre. Réessayez.' };
  }

  const { error: insertError } = await supabase.from('user_books').insert({
    user_id: user.id,
    book_id: bookRow.id,
    shelf: 'want_to_read',
  });

  if (insertError) {
    if (insertError.code === '23505') {
      return { error: 'Ce livre est déjà dans votre bibliothèque.' };
    }
    return { error: 'Impossible d’ajouter ce livre à votre bibliothèque.' };
  }

  revalidatePath('/library');
  return {};
}
