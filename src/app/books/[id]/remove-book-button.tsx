'use client';

import { useRef, useState, useTransition } from 'react';
import { removeUserBookAction } from './actions';

export function RemoveBookButton({ userBookId }: { userBookId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const removeRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  // Focus follows the swap between the two states, so keyboard users don't
  // land on <body>. "Annuler" gets it first: a second Enter must not delete.
  function askConfirmation() {
    setError(null);
    setConfirming(true);
    requestAnimationFrame(() => cancelRef.current?.focus());
  }

  function cancel() {
    setConfirming(false);
    requestAnimationFrame(() => removeRef.current?.focus());
  }

  function remove() {
    setError(null);
    startTransition(async () => {
      // On success the action redirects to /library and never returns.
      const result = await removeUserBookAction(userBookId);
      if (result?.error) {
        setError(result.error);
      }
    });
  }

  return (
    <section aria-labelledby="remove-book-heading" className="mt-12 border-t border-line pt-8">
      <h2 id="remove-book-heading" className="sr-only">
        Retirer ce livre
      </h2>
      {confirming ? (
        <div className="space-y-3">
          <p className="max-w-prose">
            Retirer ce livre de votre bibliothèque ? Votre note, votre avis et votre
            progression seront supprimés.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={remove}
              disabled={isPending}
              className="rounded bg-danger px-5 py-2.5 font-medium text-white hover:opacity-90 disabled:opacity-60"
            >
              {isPending ? 'Retrait…' : 'Oui, retirer'}
            </button>
            <button
              ref={cancelRef}
              type="button"
              onClick={cancel}
              disabled={isPending}
              className="rounded border border-line bg-white px-5 py-2.5 font-medium hover:bg-library-soft disabled:opacity-60"
            >
              Annuler
            </button>
          </div>
        </div>
      ) : (
        <button
          ref={removeRef}
          type="button"
          onClick={askConfirmation}
          className="rounded border border-danger px-4 py-2 font-medium text-danger hover:bg-danger hover:text-white"
        >
          Retirer de ma bibliothèque
        </button>
      )}
      <p aria-live="polite" className="mt-3 text-sm text-danger">
        {error}
      </p>
    </section>
  );
}
