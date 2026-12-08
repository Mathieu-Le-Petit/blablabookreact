'use server';

import { revalidatePath } from 'next/cache';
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
    return { error: 'Vous devez être connecté pour modifier ce livre.' };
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
