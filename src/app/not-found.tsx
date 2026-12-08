import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-5 py-16">
      <h1 className="font-serif text-3xl font-semibold">Cette page n’est sur aucune étagère</h1>
      <p className="mt-3 text-muted">Le livre a peut-être été retiré, ou le lien est erroné.</p>
      <Link href="/library" className="mt-6 inline-block text-library underline underline-offset-2">
        Retour à ma bibliothèque
      </Link>
    </main>
  );
}
