'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { loginAction } from './actions';
import { AuthPanel, primaryButtonClassName } from '@/components/auth-panel';
import { FormField } from '@/components/form-field';

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, undefined);

  return (
    <AuthPanel title="Connexion" intro="Reprenez là où vous en étiez.">
      <form action={formAction} className="space-y-4">
        <FormField label="E-mail" name="email" type="email" placeholder="E-mail" autoComplete="email" required />
        <FormField
          label="Mot de passe"
          name="password"
          type="password"
          placeholder="Mot de passe"
          autoComplete="current-password"
          required
        />
        {state?.error && (
          <p role="alert" className="text-danger">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={isPending} className={primaryButtonClassName}>
          {isPending ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Pas encore de compte ?{' '}
        <Link href="/signup" className="font-medium text-library underline underline-offset-2">
          Créer un compte
        </Link>
      </p>
    </AuthPanel>
  );
}
