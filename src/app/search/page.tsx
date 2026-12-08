import { SearchForm } from './search-form';

export default function SearchPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Search books</h1>
      <p className="mb-8 mt-2 text-muted">
        Results come from Google Books. Added books go to your Want to Read shelf.
      </p>
      <SearchForm />
    </main>
  );
}
