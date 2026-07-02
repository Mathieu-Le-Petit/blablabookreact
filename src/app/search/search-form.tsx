'use client';

import { useState, useTransition } from 'react';
import { searchBooksAction, importBookAction } from './actions';
import type { BookMetadata } from '@/lib/types';

export function SearchForm() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<BookMetadata[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const [isPending, startTransition] = useTransition();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const { results: found, error: searchError } = await searchBooksAction(query);
      if (searchError) {
        setError(searchError);
        setResults([]);
        return;
      }
      setResults(found ?? []);
    });
  }

  function handleAdd(book: BookMetadata) {
    startTransition(async () => {
      const { error: addError } = await importBookAction(book);
      if (addError) {
        setError(addError);
        return;
      }
      setAddedIds((prev) => new Set(prev).add(book.googleBooksId));
    });
  }

  return (
    <div>
      <form onSubmit={handleSearch} className="mb-6 flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title or author"
          className="flex-1 rounded border border-gray-300 px-3 py-2"
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          Search
        </button>
      </form>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      <ul className="space-y-4">
        {results.map((book) => (
          <li key={book.googleBooksId} className="flex gap-4 border-b pb-4">
            {book.coverUrl && (
              <img src={book.coverUrl} alt={book.title} className="h-24 w-16 object-cover" />
            )}
            <div className="flex-1">
              <p className="font-medium">{book.title}</p>
              <p className="text-sm text-gray-600">{book.authors.join(', ')}</p>
            </div>
            <button
              onClick={() => handleAdd(book)}
              disabled={isPending || addedIds.has(book.googleBooksId)}
              className="self-start rounded bg-green-600 px-3 py-1 text-sm text-white disabled:opacity-50"
            >
              {addedIds.has(book.googleBooksId) ? 'Added' : 'Add to Want to Read'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
