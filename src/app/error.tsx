'use client';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-5 py-16">
      <h1 className="font-serif text-3xl font-semibold">Une erreur est survenue</h1>
      <p className="mt-3 text-muted">
        Impossible de charger cette page. Vérifiez votre connexion, puis réessayez.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded bg-library px-5 py-2.5 font-medium text-white hover:bg-library-dark"
      >
        Réessayer
      </button>
    </main>
  );
}
