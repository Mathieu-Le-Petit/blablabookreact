'use client';

import { useEffect, useId, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { BookCover } from '@/components/book-cover';
import { inputClassName } from '@/components/form-field';
import { SHELVES, SHELF_LABELS } from '@/lib/shelves';
import type { BookMetadata, Shelf } from '@/lib/types';
import { importBookAction } from './actions';
import { todayInParis } from './import-options';

export function ScannedBookCard({
  book,
  onScanNext,
  onCancel,
}: {
  book: BookMetadata;
  onScanNext: () => void;
  onCancel: () => void;
}) {
  const name = useId();
  const titleId = useId();
  const cardRef = useRef<HTMLElement>(null);
  const [shelf, setShelf] = useState<Shelf>('want_to_read');
  const [date, setDate] = useState('');
  const [unknown, setUnknown] = useState(false);
  const [addedTo, setAddedTo] = useState<Shelf | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, startAdd] = useTransition();

  const valid = shelf !== 'read' || unknown || date !== '';

  // The scanner has just closed: focus the card, so its title is read out and
  // the shelf choice is the next stop.
  useEffect(() => {
    cardRef.current?.focus();
  }, []);

  function handleAdd() {
    setError(null);
    startAdd(async () => {
      const { error: addError } = await importBookAction(
        book,
        shelf === 'read' ? { shelf, readDate: unknown ? 'unknown' : date } : { shelf }
      );
      if (addError) {
        setError(addError);
        return;
      }
      setAddedTo(shelf);
    });
  }

  return (
    <section
      ref={cardRef}
      tabIndex={-1}
      aria-labelledby={titleId}
      className="mb-8 rounded border border-line p-5 outline-none"
    >
      <div className="flex gap-5">
        <BookCover
          title={book.title}
          authors={book.authors}
          coverUrl={book.coverUrl}
          width={72}
          className="shrink-0"
        />
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="font-serif text-lg font-semibold leading-snug">
            {book.title}
          </h2>
          {book.authors.length > 0 && <p className="text-muted">{book.authors.join(', ')}</p>}
          {book.pageCount ? <p className="mt-1 text-sm text-muted">{book.pageCount} pages</p> : null}
        </div>
      </div>

      {addedTo ? (
        <div aria-live="polite" className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span className="font-medium text-library">
            Ajouté à «{' '}
            {SHELF_LABELS[addedTo]}
            {' '}»
          </span>
          <button type="button" onClick={onScanNext} className="text-library underline underline-offset-2">
            Scanner le suivant
          </button>
          <Link href="/library" className="text-library underline underline-offset-2">
            Voir dans ma bibliothèque
          </Link>
        </div>
      ) : (
        <>
          <fieldset className="mt-4">
            <legend className="mb-1 text-sm font-medium">Étagère</legend>
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              {SHELVES.map((value) => (
                <label key={value} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={name}
                    value={value}
                    checked={shelf === value}
                    onChange={() => setShelf(value)}
                  />
                  {SHELF_LABELS[value]}
                </label>
              ))}
            </div>
          </fieldset>

          {shelf === 'read' && (
            <div className="mt-4">
              <label htmlFor={`${name}-date`} className="mb-1 block text-sm font-medium">
                Lu le
              </label>
              <input
                id={`${name}-date`}
                type="date"
                value={date}
                max={todayInParis(new Date())}
                disabled={unknown}
                onChange={(e) => setDate(e.target.value)}
                className={inputClassName}
              />
              <label className="mt-2 flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={unknown}
                  onChange={(e) => setUnknown(e.target.checked)}
                />
                Je ne sais plus
              </label>
            </div>
          )}

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={handleAdd}
              disabled={!valid || isAdding}
              className="rounded bg-library px-5 py-2 font-medium text-white hover:bg-library-dark disabled:opacity-60"
            >
              {isAdding ? 'Ajout…' : 'Ajouter'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="rounded border border-line px-5 py-2 font-medium hover:bg-library-soft"
            >
              Annuler
            </button>
          </div>
          {error && (
            <div role="alert" className="mt-3 text-sm text-danger">
              <p>{error}</p>
              <button
                type="button"
                onClick={onScanNext}
                className="mt-1 text-library underline underline-offset-2"
              >
                Scanner le suivant
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
