import { SearchForm } from './search-form';

export default function SearchPage() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Search Books</h1>
      <SearchForm />
    </main>
  );
}
