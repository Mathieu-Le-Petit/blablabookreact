'use client';

import { useState, useTransition } from 'react';
import { updateUserBookAction } from './actions';
import type { Shelf } from '@/lib/types';
import { SHELVES, SHELF_LABELS } from '@/lib/shelves';

interface Props {
  userBookId: string;
  initialShelf: Shelf;
  initialRating: number | null;
  initialReview: string | null;
  initialProgressPages: number | null;
  initialProgressPercent: number | null;
}

export function BookDetailForm({
  userBookId,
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
  const [progressPercent, setProgressPercent] = useState<number | null>(
    initialProgressPercent
  );
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="shelf" className="mb-1 block text-sm font-medium">
          Shelf
        </label>
        <select
          id="shelf"
          value={shelf}
          onChange={(e) => setShelf(e.target.value as Shelf)}
          className="rounded border border-gray-300 px-3 py-2"
        >
          {SHELVES.map((s) => (
            <option key={s} value={s}>
              {SHELF_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="rating" className="mb-1 block text-sm font-medium">
          Rating (1-5)
        </label>
        <input
          id="rating"
          type="number"
          min={1}
          max={5}
          value={rating ?? ''}
          onChange={(e) => setRating(e.target.value ? Number(e.target.value) : null)}
          className="rounded border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="review" className="mb-1 block text-sm font-medium">
          Review
        </label>
        <textarea
          id="review"
          value={review}
          onChange={(e) => setReview(e.target.value)}
          rows={4}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </div>

      <div className="flex gap-4">
        <div>
          <label htmlFor="progressPages" className="mb-1 block text-sm font-medium">
            Progress (pages)
          </label>
          <input
            id="progressPages"
            type="number"
            min={0}
            value={progressPages ?? ''}
            onChange={(e) =>
              setProgressPages(e.target.value ? Number(e.target.value) : null)
            }
            className="rounded border border-gray-300 px-3 py-2"
          />
        </div>
        <div>
          <label htmlFor="progressPercent" className="mb-1 block text-sm font-medium">
            Progress (%)
          </label>
          <input
            id="progressPercent"
            type="number"
            min={0}
            max={100}
            value={progressPercent ?? ''}
            onChange={(e) =>
              setProgressPercent(e.target.value ? Number(e.target.value) : null)
            }
            className="rounded border border-gray-300 px-3 py-2"
          />
        </div>
      </div>

      {error && <p className="text-red-600">{error}</p>}
      {saved && !error && <p className="text-green-600">Saved.</p>}

      <button
        type="submit"
        disabled={isPending}
        className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        Save
      </button>
    </form>
  );
}
