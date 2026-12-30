'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

const GENERIC_ERROR = 'Impossible de supprimer votre compte. Réessayez.';

export async function deleteAccountAction(
  _prevState: { error?: string } | undefined,
  formData: FormData
): Promise<{ error?: string }> {
  const password = String(formData.get('password') ?? '');
  if (!password) {
    return { error: 'Saisissez votre mot de passe pour confirmer.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) {
    return { error: 'Vous devez être connecté.' };
  }

  const { error: passwordError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password,
  });
  if (passwordError) {
    return {
      error: passwordError.code === 'invalid_credentials' ? 'Mot de passe incorrect.' : GENERIC_ERROR,
    };
  }

  // The function deletes the caller, and refuses the demo account.
  const { error } = await supabase.rpc('delete_own_account');
  if (error) {
    return {
      error:
        error.message === 'demo_account'
          ? 'Le compte de démonstration ne peut pas être supprimé.'
          : GENERIC_ERROR,
    };
  }

  // The account is gone: this only clears the session cookies.
  await supabase.auth.signOut({ scope: 'local' });
  redirect('/?compte=supprime');
}
