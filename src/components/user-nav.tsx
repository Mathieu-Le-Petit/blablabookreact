'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { signOutAction } from '@/app/auth-actions';
import { MainNav } from './main-nav';

// The signed-in navigation. On phones and tablets (below `lg`) it sits behind a menu
// button; from `lg` up it shows inline, as it always has. One copy of the
// links in the page, so tests and screen readers never meet them twice.
// From `lg` up the panel is `display: contents`: the nav and the form are
// the header's own flex items again and wrap exactly as before.
export function UserNav() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  // Close on any route change, the back button included.
  const pathname = usePathname();
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  // While open: Escape closes it, and so does a click outside the button and
  // the panel (the logo included). Focus goes back to the button only if it
  // was in the menu or nowhere; focus elsewhere on the page stays put.
  useEffect(() => {
    if (!open) return;
    const isInMenu = (node: Node | null) =>
      !!node && (!!buttonRef.current?.contains(node) || !!panelRef.current?.contains(node));
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      const active = document.activeElement;
      setOpen(false);
      if (!active || active === document.body || isInMenu(active)) buttonRef.current?.focus();
    }
    function onClick(event: MouseEvent) {
      if (!isInMenu(event.target as Node)) setOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onClick);
    };
  }, [open]);

  // A link in the menu closes it. The link then disappears with the panel,
  // so focus moves to the button instead of falling back to the page.
  function closeAfterLink() {
    if (!open) return;
    setOpen(false);
    buttonRef.current?.focus();
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="ml-auto rounded px-2 py-1 text-2xl leading-none text-white/90 hover:text-white lg:hidden"
      >
        <span aria-hidden="true">{open ? '✕' : '☰'}</span>
      </button>
      <div
        ref={panelRef}
        id={panelId}
        className={`${open ? 'flex' : 'hidden'} w-full flex-col gap-3 pb-2 lg:contents`}
      >
        <MainNav onNavigate={closeAfterLink} />
        <form
          action={signOutAction}
          className="border-t border-white/20 pt-3 lg:ml-auto lg:border-0 lg:pt-0"
        >
          <button
            type="submit"
            className="whitespace-nowrap rounded py-1 text-white/80 hover:text-white hover:underline lg:px-2"
          >
            Se déconnecter
          </button>
        </form>
      </div>
    </>
  );
}
