'use client';

import { useActionState, useRef, useState } from 'react';
import { FormField } from '@/components/form-field';
import { deleteAccountAction } from './actions';

export function DeleteAccount() {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, isPending] = useActionState(deleteAccountAction, undefined);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Focus follows the swap between the two states. It lands on the password:
  // a second Enter on the empty field must not delete.
  function askConfirmation() {
    setConfirming(true);
    requestAnimationFrame(() => formRef.current?.querySelector('input')?.focus());
  }

  function cancel() {
    setConfirming(false);
    requestAnimationFrame(() => deleteRef.current?.focus());
  }

  if (!confirming) {
    return (
      <button
        ref={deleteRef}
        type="button"
        onClick={askConfirmation}
        className="rounded border border-danger px-4 py-2 font-medium text-danger hover:bg-danger hover:text-white"
      >
        Supprimer mon compte
      </button>
    );
  }

  return (
    <form ref={formRef} action={formAction} className="max-w-sm space-y-4">
      <p className="font-medium">
        Supprimer définitivement votre compte ? Cette action est irréversible.
      </p>
      <FormField
        label="Votre mot de passe, pour confirmer"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      {state?.error && !isPending && (
        <p role="alert" className="text-danger">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded bg-danger px-5 py-2.5 font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {isPending ? 'Suppression…' : 'Oui, supprimer'}
        </button>
        <button
          type="button"
          onClick={cancel}
          disabled={isPending}
          className="rounded border border-line bg-white px-5 py-2.5 font-medium hover:bg-library-soft disabled:opacity-60"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
