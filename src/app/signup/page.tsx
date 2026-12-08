'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { signupAction } from './actions';
import { AuthPanel, primaryButtonClassName } from '@/components/auth-panel';
import { FormField } from '@/components/form-field';

export default function SignupPage() {
  const [state, formAction, isPending] = useActionState(signupAction, undefined);

  return (
    <AuthPanel
      title="Inscription"
      intro="Suivez les livres que vous voulez lire, que vous lisez et que vous avez terminés."
    >
      <form action={formAction} className="space-y-4">
        <FormField label="Nom d’utilisateur" name="username" type="text" placeholder="Nom d’utilisateur" autoComplete="username" required />
        <FormField label="E-mail" name="email" type="email" placeholder="E-mail" autoComplete="email" required />
        <FormField
          label="Mot de passe"
          name="password"
          type="password"
          placeholder="Mot de passe"
          autoComplete="new-password"
          minLength={8}
          hint="Au moins 8 caractères."
          required
        />
        {state?.error && (
          <p role="alert" className="text-danger">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={isPending} className={primaryButtonClassName}>
          {isPending ? 'Création du compte…' : 'Créer mon compte'}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Déjà un compte ?{' '}
        <Link href="/login" className="font-medium text-library underline underline-offset-2">
          Se connecter
        </Link>
      </p>
    </AuthPanel>
  );
}
