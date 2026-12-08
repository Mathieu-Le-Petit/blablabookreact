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
      title="Sign up"
      intro="Keep track of the books you want to read, are reading and have finished."
    >
      <form action={formAction} className="space-y-4">
        <FormField label="Username" name="username" type="text" placeholder="Username" autoComplete="username" required />
        <FormField label="Email" name="email" type="email" placeholder="Email" autoComplete="email" required />
        <FormField
          label="Password"
          name="password"
          type="password"
          placeholder="Password"
          autoComplete="new-password"
          minLength={8}
          hint="At least 8 characters."
          required
        />
        {state?.error && (
          <p role="alert" className="text-danger">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={isPending} className={primaryButtonClassName}>
          {isPending ? 'Creating your account…' : 'Sign up'}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-library underline underline-offset-2">
          Log in
        </Link>
      </p>
    </AuthPanel>
  );
}
