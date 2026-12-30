'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/library', label: 'Ma bibliothèque' },
  { href: '/search', label: 'Rechercher des livres' },
  { href: '/stats', label: 'Mes statistiques' },
  { href: '/account', label: 'Mon compte' },
];

export function MainNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigation principale">
      <ul className="flex flex-col gap-y-3 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-1">
        {LINKS.map(({ href, label }) => {
          const isCurrent = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={onNavigate}
                className={`border-b-2 pb-0.5 ${
                  isCurrent
                    ? 'border-white text-white'
                    : 'border-transparent text-white/80 hover:text-white'
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
