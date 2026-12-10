'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { searchGoogleBooks } from '@/lib/google-books';
import { findBookByIsbn, IsbnLookupUnavailableError } from '@/lib/isbn-lookup';
import { parseIsbn } from '@/lib/isbn';
import { toBookRow } from '@/app/search/book-row';
import {
  parisMidnight,
  todayInParis,
  validateImportOptions,
  type ImportOptions,
} from '@/app/search/import-options';
import type { BookMetadata } from '@/lib/types';

const ALREADY_OWNED = 'Ce livre est déjà dans votre bibliothèque.';
const UNAVAILABLE = 'La recherche est indisponible pour le moment. Réessayez.';

export async function searchBooksAction(
  query: string
): Promise<{ results?: BookMetadata[]; isbn?: string; error?: string }> {
  if (!query.trim()) {
    return { results: [] };
  }

  const isbn = parseIsbn(query);
  if (isbn) {
    try {
      const book = await findBookByIsbn(isbn);
      return { results: book ? [book] : [], isbn };
    } catch (error) {
      if (error instanceof IsbnLookupUnavailableError) {
        return { error: UNAVAILABLE };
      }
      throw error;
    }
  }

  try {
    const results = await searchGoogleBooks(query);
    return { results };
  } catch {
    return { error: UNAVAILABLE };
  }
}

export async function importBookAction(
  book: BookMetadata,
  options: ImportOptions = { shelf: 'want_to_read' }
): Promise<{ error?: string }> {
  const invalid = validateImportOptions(options, todayInParis(new Date()));
  if (invalid) {
    return { error: invalid };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Connectez-vous pour ajouter un livre.' };
  }

  // The same edition can be stored under another source (a title search keeps a
  // Google volume, a scan may find an Open Library row): match on the ISBN.
  if (book.isbn) {
    const { data: owned, error: ownedError } = await supabase
      .from('user_books')
      .select('id, books!inner(isbn)')
      .eq('user_id', user.id)
      .eq('books.isbn', book.isbn)
      .limit(1);
    // Without the check, a duplicate could slip in: better ask to retry.
    if (ownedError) {
      return { error: 'Impossible d’ajouter ce livre à votre bibliothèque.' };
    }
    if (owned && owned.length > 0) {
      return { error: ALREADY_OWNED };
    }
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
    shelf: options.shelf,
    ...(options.shelf === 'read'
      ? {
          finished_at:
            options.readDate === 'unknown' || options.readDate === undefined
              ? null
              : parisMidnight(options.readDate),
        }
      : {}),
  });

  if (insertError) {
    if (insertError.code === '23505') {
      return { error: ALREADY_OWNED };
    }
    return { error: 'Impossible d’ajouter ce livre à votre bibliothèque.' };
  }

  revalidatePath('/library');
  return {};
}
