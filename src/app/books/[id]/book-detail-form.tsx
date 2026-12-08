'use client';

import { useState, useTransition } from 'react';
import { updateUserBookAction } from './actions';
import type { Shelf } from '@/lib/types';
import { SHELVES, SHELF_LABELS } from '@/lib/shelves';
import { formatPercent, getProgressPercent } from '@/lib/progress';
import { inputClassName } from '@/components/form-field';
import { ProgressBar } from '@/components/progress-bar';

interface Props {
  userBookId: string;
  pageCount: number | null;
  initialShelf: Shelf;
  initialRating: number | null;
  initialReview: string | null;
  initialProgressPages: number | null;
  initialProgressPercent: number | null;
}

const RATINGS = [1, 2, 3, 4, 5];

function parseNumber(value: string): number | null {
  return value ? Number(value) : null;
}

export function BookDetailForm({
  userBookId,
  pageCount,
  initialShelf,
  initialRating,
  initialReview,
  initialProgressPages,
  initialProgressPercent,
}: Props) {
  const [shelf, setShelf] = useState<Shelf>(initialShelf);
  const [rating, setRating] = useState<number | null>(initialRating);
  const [review, setReview] = useState(initialReview ?? '');
  const [progressPages, setProgressPages] = useState<number | null>(initialProgressPages);
  const [progressPercent, setProgressPercent] = useState<number | null>(initialProgressPercent);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const shownPercent = getProgressPercent({ progressPercent, progressPages, pageCount });

  function markDirty() {
    setSaved(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const { error: saveError } = await updateUserBookAction({
        userBookId,
        shelf,
        rating,
        review: review.trim() ? review : null,
        progressPages,
        progressPercent,
      });
      if (saveError) {
        setError(saveError);
        return;
      }
      setSaved(true);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-10 space-y-8 border-t border-line pt-8">
      <fieldset>
        <legend className="mb-2 font-medium">Étagère</legend>
        <div className="inline-flex flex-wrap rounded border border-line bg-white p-1">
          {SHELVES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={shelf === s}
              onClick={() => {
                setShelf(s);
                markDirty();
              }}
              className={`rounded px-4 py-1.5 ${
                shelf === s ? 'bg-library text-white' : 'text-ink hover:bg-library-soft'
              }`}
            >
              {SHELF_LABELS[s]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-medium">Note</legend>
        <div className="flex items-center gap-1">
          {RATINGS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={rating === value}
              aria-label={`Noter ${value} sur 5`}
              onClick={() => {
                setRating(value);
                markDirty();
              }}
              className={`rounded px-0.5 text-3xl leading-none ${
                rating !== null && value <= rating ? 'text-ochre' : 'text-line hover:text-ochre/60'
              }`}
            >
              <span aria-hidden="true">★</span>
            </button>
          ))}
          {rating !== null && (
            <button
              type="button"
              onClick={() => {
                setRating(null);
                markDirty();
              }}
              className="ml-3 text-sm text-muted underline underline-offset-2 hover:text-ink"
            >
              Effacer la note
            </button>
          )}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-medium">Progression</legend>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="progressPages" className="mb-1 block text-sm text-muted">
              {pageCount ? `Pages lues (sur ${pageCount})` : 'Pages lues'}
            </label>
            <input
              id="progressPages"
              type="number"
              min={0}
              max={pageCount ?? undefined}
              value={progressPages ?? ''}
              onChange={(e) => {
                setProgressPages(parseNumber(e.target.value));
                markDirty();
              }}
              className={`${inputClassName} w-36`}
            />
          </div>
          <div>
            <label htmlFor="progressPercent" className="mb-1 block text-sm text-muted">
              Ou en pourcentage
            </label>
            <input
              id="progressPercent"
              type="number"
              min={0}
              max={100}
              value={progressPercent ?? ''}
              onChange={(e) => {
                setProgressPercent(parseNumber(e.target.value));
                markDirty();
              }}
              className={`${inputClassName} w-28`}
            />
          </div>
        </div>
        {shownPercent !== null && (
          <div className="mt-3 flex max-w-sm items-center gap-3">
            <ProgressBar percent={shownPercent} label="Progression de lecture" />
            <span className="text-sm text-muted">{formatPercent(shownPercent)}</span>
          </div>
        )}
      </fieldset>

      <div>
        <label htmlFor="review" className="mb-2 block font-medium">
          Avis
        </label>
        <textarea
          id="review"
          value={review}
          onChange={(e) => {
            setReview(e.target.value);
            markDirty();
          }}
          rows={5}
          placeholder="Qu’en avez-vous pensé ?"
          className={`${inputClassName} max-w-prose`}
        />
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={isPending}
          className="rounded bg-library px-5 py-2.5 font-medium text-white hover:bg-library-dark disabled:opacity-60"
        >
          {isPending ? 'Enregistrement…' : 'Enregistrer'}
        </button>
        <p aria-live="polite" className="text-sm">
          {error && <span className="text-danger">{error}</span>}
          {saved && !error && <span className="text-library">Modifications enregistrées.</span>}
        </p>
      </div>
    </form>
  );
}
