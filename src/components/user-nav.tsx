'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { signOutAction } from '@/app/auth-actions';
import { MainNav } from './main-nav';

// The signed-in navigation. On a phone (below `sm`) it sits behind a menu
// button; from `sm` up it shows inline, as it always has. One copy of the
// links in the page, so tests and screen readers never meet them twice.
// From `sm` up the panel is `display: contents`: the nav and the form are
// the header's own flex items again and wrap exactly as before.
export function UserNav() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Close on any route change, the back button included.
  const pathname = usePathname();
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="ml-auto rounded px-2 py-1 text-2xl leading-none text-white/90 hover:text-white sm:hidden"
      >
        <span aria-hidden="true">{open ? '✕' : '☰'}</span>
      </button>
      <div
        id={panelId}
        className={`${open ? 'flex' : 'hidden'} w-full flex-col gap-3 pb-2 sm:contents`}
      >
        <MainNav onNavigate={() => setOpen(false)} />
        <form
          action={signOutAction}
          className="border-t border-white/20 pt-3 sm:ml-auto sm:border-0 sm:pt-0"
        >
          <button
            type="submit"
            className="whitespace-nowrap rounded py-1 text-white/80 hover:text-white hover:underline sm:px-2"
          >
            Se déconnecter
          </button>
        </form>
      </div>
    </>
  );
}
