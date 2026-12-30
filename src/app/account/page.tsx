import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { DeleteAccount } from './delete-account';

export const metadata: Metadata = { title: 'Mon compte – BlaBlaBook' };

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login');
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('username')
    .eq('id', user.id)
    .maybeSingle<{ username: string }>();
  if (error) {
    throw new Error('Could not load your account.');
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Mon compte</h1>
      <dl className="mt-8 space-y-4 break-words">
        <div>
          <dt className="text-sm text-muted">Nom d’utilisateur</dt>
          <dd>{profile?.username ?? '–'}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">E-mail</dt>
          <dd>{user.email}</dd>
        </div>
      </dl>

      <section aria-labelledby="delete-account" className="mt-12 space-y-4 border-t border-line pt-8">
        <h2 id="delete-account" className="font-serif text-2xl font-semibold">
          Supprimer le compte
        </h2>
        {user.app_metadata.demo === true ? (
          <p className="text-muted">Le compte de démonstration ne peut pas être supprimé.</p>
        ) : (
          <>
            <p className="max-w-prose text-muted">
              Votre compte, votre bibliothèque, vos notes, vos avis et votre historique de lecture
              seront effacés.
            </p>
            <DeleteAccount />
          </>
        )}
      </section>
    </main>
  );
}
