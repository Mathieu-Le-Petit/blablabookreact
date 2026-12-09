'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { validateUpdateUserBookInput, type UpdateUserBookInput } from './validation';

export async function updateUserBookAction(
  input: UpdateUserBookInput
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Connectez-vous pour modifier ce livre.' };
  }

  const validationError = validateUpdateUserBookInput(input);
  if (validationError) {
    return { error: validationError };
  }

  const { data, error } = await supabase
    .from('user_books')
    .update({
      shelf: input.shelf,
      rating: input.rating,
      review: input.review,
      progress_pages: input.progressPages,
      progress_percent: input.progressPercent,
    })
    .eq('id', input.userBookId)
    .eq('user_id', user.id)
    .select('id');

  if (error || !data || data.length === 0) {
    return { error: 'Impossible d’enregistrer vos modifications.' };
  }

  revalidatePath(`/books/${input.userBookId}`);
  revalidatePath('/library');
  return {};
}

export async function removeUserBookAction(
  userBookId: string
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Connectez-vous pour retirer ce livre.' };
  }

  // Only the reader's own row goes; the shared `books` cache stays.
  const { data, error } = await supabase
    .from('user_books')
    .delete()
    .eq('id', userBookId)
    .eq('user_id', user.id)
    .select('id');

  if (error || !data || data.length === 0) {
    return { error: 'Impossible de retirer ce livre.' };
  }

  revalidatePath('/library');
  redirect('/library');
}
