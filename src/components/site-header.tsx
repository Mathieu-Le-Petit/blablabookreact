import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { UserNav } from './user-nav';

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="bg-library text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-8 gap-y-2 px-5 py-4">
        <Link
          href={user ? '/library' : '/'}
          className="font-serif text-2xl font-semibold tracking-tight"
        >
          BlaBlaBook
        </Link>
        {!user && (
          <nav aria-label="Compte" className="ml-auto flex items-center gap-4">
            <Link href="/login" className="text-white/85 hover:text-white hover:underline">
              Se connecter
            </Link>
            <Link
              href="/signup"
              className="rounded bg-white px-3 py-1.5 font-medium text-library hover:bg-library-soft"
            >
              S’inscrire
            </Link>
          </nav>
        )}
        {user && <UserNav />}
      </div>
    </header>
  );
}
