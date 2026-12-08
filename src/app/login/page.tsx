'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { loginAction } from './actions';
import { AuthPanel, primaryButtonClassName } from '@/components/auth-panel';
import { FormField } from '@/components/form-field';

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, undefined);

  return (
    <AuthPanel title="Log in" intro="Pick up where you left off.">
      <form action={formAction} className="space-y-4">
        <FormField label="Email" name="email" type="email" placeholder="Email" autoComplete="email" required />
        <FormField
          label="Password"
          name="password"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          required
        />
        {state?.error && (
          <p role="alert" className="text-danger">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={isPending} className={primaryButtonClassName}>
          {isPending ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        No account yet?{' '}
        <Link href="/signup" className="font-medium text-library underline underline-offset-2">
          Sign up
        </Link>
      </p>
    </AuthPanel>
  );
}
