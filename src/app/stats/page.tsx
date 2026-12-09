import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ColumnChart } from '@/components/column-chart';
import { formatBookCount } from '@/lib/shelves';
import {
  booksReadPerYear,
  formatCount,
  pagesInYear,
  pagesPerMonth,
  yearOf,
  type ReadingEvent,
} from '@/lib/stats';

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-line bg-white px-5 py-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 font-serif text-3xl font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

export default async function StatsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const now = new Date();
  const thisYear = yearOf(now);
  // The 12-month window and this year both start after 1 January of last
  // year, so older history isn't needed here.
  const since = new Date(Date.UTC(thisYear - 1, 0, 1)).toISOString();

  const [readBooks, events] = await Promise.all([
    supabase
      .from('user_books')
      .select('finished_at')
      .eq('user_id', user.id)
      .eq('shelf', 'read')
      .returns<{ finished_at: string | null }[]>(),
    supabase
      .from('reading_events')
      .select('pages, read_at')
      .eq('user_id', user.id)
      .gte('read_at', since)
      .returns<{ pages: number; read_at: string }[]>(),
  ]);

  if (readBooks.error || events.error) {
    throw new Error('Could not load your reading statistics.');
  }

  const finishedAts = (readBooks.data ?? [])
    .map((row) => row.finished_at)
    .filter((date): date is string => date !== null);
  const readingEvents: ReadingEvent[] = (events.data ?? []).map((row) => ({
    pages: row.pages,
    readAt: row.read_at,
  }));

  const perYear = booksReadPerYear(finishedAts, now);
  const perMonth = pagesPerMonth(readingEvents, now);
  const booksThisYear = perYear.find((y) => y.key === String(thisYear))?.value ?? 0;
  const pagesThisYear = pagesInYear(readingEvents, thisYear);
  const hasPagesInWindow = perMonth.some((m) => m.value > 0);
  const isEmpty = (readBooks.data ?? []).length === 0 && !hasPagesInWindow;

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Mes statistiques</h1>

      {isEmpty ? (
        <div className="mt-8 max-w-prose space-y-4">
          <p className="text-muted">
            Vos statistiques apparaîtront ici dès que vous aurez noté votre progression dans un
            livre, ou terminé une lecture.
          </p>
          <Link
            href="/library"
            className="inline-block rounded bg-library px-4 py-2 font-medium text-white hover:bg-library-dark"
          >
            Aller à ma bibliothèque
          </Link>
        </div>
      ) : (
        <>
          <dl className="mt-8 grid gap-4 sm:grid-cols-3">
            <Figure label="Livres lus" value={formatCount((readBooks.data ?? []).length)} />
            <Figure label={`Livres lus en ${thisYear}`} value={formatCount(booksThisYear)} />
            <Figure label={`Pages lues en ${thisYear}`} value={formatCount(pagesThisYear)} />
          </dl>

          <section aria-labelledby="pages-per-month" className="mt-12">
            <h2 id="pages-per-month" className="font-serif text-2xl font-semibold">
              Pages lues par mois
            </h2>
            <p className="mt-1 text-sm text-muted">Les douze derniers mois.</p>
            <ColumnChart
              data={perMonth}
              label="Pages lues par mois"
              valueHeader="Pages lues"
              unit="pages"
            />
          </section>

          <section aria-labelledby="books-per-year" className="mt-12">
            <h2 id="books-per-year" className="font-serif text-2xl font-semibold">
              Livres lus par année
            </h2>
            {perYear.length === 0 ? (
              <p className="mt-2 text-muted">Aucun livre terminé pour l’instant.</p>
            ) : (
              <>
                <p className="mt-1 text-sm text-muted">
                  {perYear.length === 1
                    ? `En ${perYear[0].label} : ${formatBookCount(perYear[0].value)}.`
                    : `De ${perYear[0].label} à ${perYear[perYear.length - 1].label}.`}
                </p>
                <ColumnChart
                  data={perYear}
                  label="Livres lus par année"
                  valueHeader="Livres lus"
                  unit="books"
                />
              </>
            )}
          </section>
        </>
      )}
    </main>
  );
}
