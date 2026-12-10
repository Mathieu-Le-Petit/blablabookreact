'use client';

import { bookKey } from '@/lib/book-key';
import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { searchBooksAction, importBookAction } from './actions';
import type { BookMetadata } from '@/lib/types';
import { formatResultCount } from '@/lib/result-count';
import { BookCover } from '@/components/book-cover';
import { inputClassName } from '@/components/form-field';
import { BarcodeScanner } from './barcode-scanner';
import { ScannedBookCard } from './scanned-book-card';

export function SearchForm() {
  const [query, setQuery] = useState('');
  const [searchedFor, setSearchedFor] = useState<string | null>(null);
  const [searchedIsbn, setSearchedIsbn] = useState<string | null>(null);
  const [results, setResults] = useState<BookMetadata[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [addErrors, setAddErrors] = useState<Record<string, string>>({});
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const [addingId, setAddingId] = useState<string | null>(null);
  const [isSearching, startSearch] = useTransition();
  const [, startAdd] = useTransition();
  const [canScan, setCanScan] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanLookup, setScanLookup] = useState(false);
  const [scanned, setScanned] = useState<BookMetadata | null>(null);
  const [scanMissing, setScanMissing] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  useEffect(() => {
    setCanScan(Boolean(navigator.mediaDevices?.getUserMedia));
  }, []);

  function openScanner() {
    setScanned(null);
    setScanMissing(null);
    setScanError(null);
    setScanning(true);
  }

  async function handleIsbn(isbn: string) {
    setScanning(false);
    setScanLookup(true);
    let found: BookMetadata[] | undefined;
    let lookupError: string | undefined;
    try {
      ({ results: found, error: lookupError } = await searchBooksAction(isbn));
    } catch {
      lookupError = 'La recherche est indisponible pour le moment. Réessayez.';
    }
    setScanLookup(false);
    if (lookupError) {
      setScanError(lookupError);
    } else if (found && found.length > 0) {
      setScanned(found[0]);
    } else {
      setScanMissing(isbn);
      setQuery(isbn);
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startSearch(async () => {
      const { results: found, isbn, error: searchError } = await searchBooksAction(query);
      setSearchedFor(query.trim() || null);
      setSearchedIsbn(isbn ?? null);
      if (searchError) {
        setError(searchError);
        setResults([]);
        return;
      }
      setResults(found ?? []);
    });
  }

  function handleAdd(book: BookMetadata) {
    setAddingId(bookKey(book));
    startAdd(async () => {
      const { error: addError } = await importBookAction(book);
      setAddingId(null);
      if (addError) {
        setAddErrors((prev) => ({ ...prev, [bookKey(book)]: addError }));
        return;
      }
      setAddedIds((prev) => new Set(prev).add(bookKey(book)));
    });
  }

  return (
    <div>
      <form onSubmit={handleSearch} role="search" className="mb-8 flex flex-wrap gap-2">
        <label htmlFor="search-query" className="sr-only">
          Titre, auteur ou ISBN
        </label>
        <input
          id="search-query"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Titre, auteur ou ISBN"
          className={`${inputClassName} min-w-0 flex-1 basis-0 text-lg`}
        />
        <button
          type="submit"
          disabled={isSearching}
          className="rounded bg-library px-5 py-2 font-medium text-white hover:bg-library-dark disabled:opacity-60"
        >
          Rechercher
        </button>
        {canScan && (
          <button
            type="button"
            onClick={openScanner}
            disabled={scanLookup}
            className="w-full rounded border border-library px-4 py-2 font-medium text-library hover:bg-library-soft disabled:opacity-60 sm:w-auto"
          >
            Scanner un code-barres
          </button>
        )}
      </form>

      {scanning && <BarcodeScanner onIsbn={handleIsbn} onClose={() => setScanning(false)} />}

      <div aria-live="polite">
        {scanLookup && <p className="mb-4 text-muted">Recherche du livre…</p>}
      </div>
      {scanError && (
        <div role="alert" className="mb-8 text-danger">
          <p>{scanError}</p>
          <button type="button" onClick={openScanner} className="mt-1 text-library underline underline-offset-2">
            Scanner le suivant
          </button>
        </div>
      )}
      {scanMissing && (
        <div role="status" className="mb-8">
          <p className="text-muted">Aucun livre trouvé pour l’ISBN {scanMissing}.</p>
          <button type="button" onClick={openScanner} className="mt-1 text-library underline underline-offset-2">
            Scanner le suivant
          </button>
        </div>
      )}
      {scanned && (
        <ScannedBookCard
          key={bookKey(scanned)}
          book={scanned}
          onScanNext={openScanner}
          onCancel={() => setScanned(null)}
        />
      )}

      <div aria-live="polite">
        {isSearching && <p className="text-muted">Recherche…</p>}
        {!isSearching && error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
        {!isSearching && !error && searchedFor && results.length === 0 && (
          <p className="text-muted">
            {searchedIsbn
              ? `Aucun livre trouvé pour l’ISBN ${searchedIsbn}.`
              : `Aucun livre trouvé pour «\u00A0${searchedFor}\u00A0». Essayez un autre titre ou le nom de l’auteur.`}
          </p>
        )}
        {!isSearching && results.length > 0 && (
          <p className="mb-4 text-sm text-muted">
            {formatResultCount(results.length)} pour « {searchedFor} »
          </p>
        )}
      </div>

      <ul className="divide-y divide-line">
        {results.map((book) => {
          const isAdded = addedIds.has(bookKey(book));
          const addError = addErrors[bookKey(book)];
          return (
            <li key={bookKey(book)} className="flex gap-5 py-5">
              <BookCover
                title={book.title}
                authors={book.authors}
                coverUrl={book.coverUrl}
                width={72}
                className="shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-lg font-semibold leading-snug">{book.title}</p>
                {book.authors.length > 0 && <p className="text-muted">{book.authors.join(', ')}</p>}
                {book.pageCount ? <p className="mt-1 text-sm text-muted">{book.pageCount} pages</p> : null}
                <div className="mt-3">
                  {isAdded ? (
                    <p className="flex flex-wrap items-center gap-x-3 text-sm">
                      <span className="font-medium text-library">Ajouté</span>
                      <Link href="/library" className="text-library underline underline-offset-2">
                        Voir dans ma bibliothèque
                      </Link>
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAdd(book)}
                      disabled={addingId === bookKey(book)}
                      className="rounded border border-library px-3 py-1.5 text-sm font-medium text-library hover:bg-library-soft disabled:opacity-60"
                    >
                      {addingId === bookKey(book) ? 'Ajout…' : 'Ajouter à « À lire »'}
                    </button>
                  )}
                  {addError && (
                    <p role="alert" className="mt-2 text-sm text-danger">
                      {addError}
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
