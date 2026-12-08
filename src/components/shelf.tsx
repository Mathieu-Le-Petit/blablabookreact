import Link from 'next/link';
import type { Shelf as ShelfId, UserBookWithBook } from '@/lib/types';
import { SHELF_LABELS } from '@/lib/shelves';
import { getProgressPercent } from '@/lib/progress';
import { BookCover } from './book-cover';
import { ProgressBar } from './progress-bar';
import { StarRating } from './star-rating';

const COVER_WIDTH = 112;

const EMPTY_MESSAGES: Record<ShelfId, string> = {
  want_to_read: 'Nothing waiting yet. Search for a book to add it here.',
  reading: 'Not reading anything right now. Move a book here from its page.',
  read: 'Books you finish will land here.',
};

function countLabel(count: number): string {
  return count === 1 ? '1 book' : `${count} books`;
}

// The plank is the one decorative element of the app: covers stand on a
// wooden shelf, bottom-aligned like real books of different heights.
function Plank() {
  return (
    <div
      aria-hidden="true"
      className="h-2.5 bg-oak shadow-[0_4px_6px_-2px_rgba(28,33,36,0.35)] [background-image:linear-gradient(to_bottom,var(--color-oak-light)_0_2px,transparent_2px)]"
    />
  );
}

function ShelfCaption({ userBook }: { userBook: UserBookWithBook }) {
  const percent = getProgressPercent({
    progressPercent: userBook.progressPercent,
    progressPages: userBook.progressPages,
    pageCount: userBook.book.pageCount,
  });

  return (
    <div className="px-1 pt-3">
      <p className="font-serif text-sm leading-snug line-clamp-2">{userBook.book.title}</p>
      {userBook.shelf === 'reading' && percent !== null && (
        <div className="mt-1.5 flex items-center gap-2">
          <ProgressBar percent={percent} label={`${userBook.book.title} progress`} />
          <span className="text-xs text-muted">{percent}%</span>
        </div>
      )}
      {userBook.shelf === 'read' && userBook.rating !== null && (
        <StarRating rating={userBook.rating} className="mt-0.5 block text-sm" />
      )}
      {userBook.shelf === 'want_to_read' && userBook.book.authors.length > 0 && (
        <p className="mt-0.5 text-xs text-muted line-clamp-1">{userBook.book.authors.join(', ')}</p>
      )}
    </div>
  );
}

export function Shelf({
  shelf,
  userBooks,
  isFirst = false,
}: {
  shelf: ShelfId;
  userBooks: UserBookWithBook[];
  isFirst?: boolean;
}) {
  const headingId = `shelf-${shelf}`;

  return (
    <section aria-labelledby={headingId} className="mb-12">
      <div className="mb-2 flex items-baseline gap-3">
        <h2 id={headingId} className="font-serif text-2xl font-semibold">
          {SHELF_LABELS[shelf]}
        </h2>
        <span className="text-sm text-muted">{countLabel(userBooks.length)}</span>
      </div>

      {userBooks.length === 0 ? (
        <div>
          <p className="flex h-24 items-end pb-3 text-muted">{EMPTY_MESSAGES[shelf]}</p>
          <Plank />
        </div>
      ) : (
        <ul className="flex overflow-x-auto pb-2">
          {userBooks.map((userBook, index) => (
            <li key={userBook.id} className="shrink-0" style={{ width: COVER_WIDTH + 32 }}>
              <Link href={`/books/${userBook.id}`} className="group block rounded-sm">
                <div className="flex h-48 items-end justify-center">
                  <BookCover
                    title={userBook.book.title}
                    authors={userBook.book.authors}
                    coverUrl={userBook.book.coverUrl}
                    width={COVER_WIDTH}
                    priority={isFirst && index < 6}
                    className="transition-transform duration-150 group-hover:-translate-y-1 motion-reduce:transition-none"
                  />
                </div>
                <Plank />
                <ShelfCaption userBook={userBook} />
              </Link>
            </li>
          ))}
          <li aria-hidden="true" className="min-w-8 flex-1 pt-48">
            <Plank />
          </li>
        </ul>
      )}
    </section>
  );
}
