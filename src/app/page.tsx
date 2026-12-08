import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { BookCover } from '@/components/book-cover';
import { FEATURED_BOOKS, pickRandomBooks } from '@/lib/featured-books';
import { createClient } from '@/lib/supabase/server';

// Rendered on every request: signed-in users are redirected, and visitors
// get a new set of books each time.
export const dynamic = 'force-dynamic';

const PHOTO_PAGE =
  'https://commons.wikimedia.org/wiki/File:Long_Room_Interior,_Trinity_College_Dublin,_Ireland_-_Diliff.jpg';
const PHOTO_LICENSE = 'https://creativecommons.org/licenses/by-sa/4.0/deed.fr';

const FEATURES = [
  {
    title: 'Trois étagères',
    text: '« À lire », « En cours » et « Lu » : chaque livre trouve sa place.',
  },
  {
    title: 'Votre progression',
    text: 'Notez où vous en êtes, en pages ou en pourcentage.',
  },
  {
    title: 'Vos notes et vos avis',
    text: 'Donnez une note sur 5 et gardez une trace de ce que vous en avez pensé.',
  },
];

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    redirect('/library');
  }

  const books = pickRandomBooks(FEATURED_BOOKS, 4);

  return (
    <main>
      <div className="relative h-56 overflow-hidden bg-library-dark sm:h-80">
        <Image
          src="/images/long-room-trinity-college.jpg"
          alt="La Long Room de la bibliothèque du Trinity College de Dublin, bordée de rayonnages de livres anciens"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/35 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-5xl px-5 pb-8">
          <h1 className="max-w-2xl font-serif text-3xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
            Votre bibliothèque, toujours à portée de main.
          </h1>
        </div>
      </div>
      <p className="mx-auto max-w-5xl px-5 pt-2 text-right text-xs text-muted">
        <a href={PHOTO_PAGE} className="hover:underline">
          Photo&nbsp;: Diliff, Long Room, Trinity College Dublin
        </a>
        ,{' '}
        <a href={PHOTO_LICENSE} className="hover:underline">
          CC BY-SA 4.0
        </a>
      </p>

      <section className="mx-auto max-w-5xl px-5 py-10">
        <p className="max-w-2xl text-lg">
          BlaBlaBook est votre bibliothèque personnelle en ligne. Gardez la liste des livres qui vous
          font envie, suivez ceux que vous lisez et souvenez-vous de ce que vous avez pensé de
          chacun.
        </p>
        <ul className="mt-8 grid gap-6 sm:grid-cols-3">
          {FEATURES.map((feature) => (
            <li key={feature.title} className="border-l-4 border-oak pl-4">
              <h2 className="font-serif text-lg font-semibold">{feature.title}</h2>
              <p className="mt-1 text-muted">{feature.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            href="/signup"
            className="rounded bg-library px-5 py-2.5 font-medium text-white hover:bg-library-dark"
          >
            Créer mon compte
          </Link>
          <p className="text-sm text-muted">
            Déjà un compte&nbsp;?{' '}
            <Link href="/login" className="font-medium text-library underline underline-offset-2">
              Se connecter
            </Link>
          </p>
        </div>
      </section>

      <section aria-labelledby="featured-heading" className="border-t border-line bg-library-soft/40">
        <div className="mx-auto max-w-5xl px-5 py-10">
          <h2 id="featured-heading" className="font-serif text-2xl font-semibold tracking-tight">
            À découvrir
          </h2>
          <p className="mt-1 text-muted">Des classiques et des incontournables pour commencer votre bibliothèque.</p>
          <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-4">
            {books.map((book) => (
              <li key={book.googleBooksId}>
                <Link href="/signup" className="group flex flex-col items-center text-center">
                  <BookCover title={book.title} authors={[book.author]} coverUrl={book.coverUrl} width={140} />
                  <span className="mt-3 font-serif font-semibold leading-snug group-hover:underline">
                    {book.title}
                  </span>
                  <span className="text-sm text-muted">{book.author}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
