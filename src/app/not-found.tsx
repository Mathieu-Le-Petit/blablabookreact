import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-5 py-16">
      <h1 className="font-serif text-3xl font-semibold">This page isn’t on any shelf</h1>
      <p className="mt-3 text-muted">The book may have been removed, or the link is wrong.</p>
      <Link href="/library" className="mt-6 inline-block text-library underline underline-offset-2">
        Back to my library
      </Link>
    </main>
  );
}
