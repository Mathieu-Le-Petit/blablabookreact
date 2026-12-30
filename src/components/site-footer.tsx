import Link from 'next/link';

const linkClassName =
  'text-white/85 hover:text-white hover:underline focus-visible:outline-white';

export function SiteFooter() {
  return (
    <footer className="bg-library text-sm text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-5">
        <p>© 2026 Blablabookreact - Tous droits réservés</p>
        <nav aria-label="Informations légales" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/mentions-legales" className={linkClassName}>
            Mentions légales
          </Link>
          <Link href="/rgpd" className={linkClassName}>
            Données personnelles (RGPD)
          </Link>
        </nav>
      </div>
    </footer>
  );
}
