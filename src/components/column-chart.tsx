'use client';

import { useId, useState } from 'react';
import { formatCount, formatPages, niceTicks, type PeriodValue } from '@/lib/stats';
import { formatBookCount } from '@/lib/shelves';

interface Props {
  data: PeriodValue[];
  // Names the chart for screen readers, e.g. "Pages lues par mois".
  label: string;
  // Header of the value column in the table, e.g. "Pages lues".
  valueHeader: string;
  // A Server Component renders this chart, so the unit is data, not a function.
  unit: 'books' | 'pages';
}

// One series, one color: the heading above says what is plotted, so no
// legend. Values come on hover or keyboard focus, and in the table below.
export function ColumnChart({ data, label, valueHeader, unit }: Props) {
  const formatValue = unit === 'books' ? formatBookCount : formatPages;
  const [active, setActive] = useState<number | null>(null);
  const hintId = useId();

  const ticks = niceTicks(Math.max(0, ...data.map((d) => d.value)));
  const top = ticks[ticks.length - 1];
  const last = data.length - 1;
  const current = active === null ? null : data[active];

  function onKeyDown(e: React.KeyboardEvent) {
    const moves: Record<string, number> = {
      ArrowLeft: Math.max(0, (active ?? last) - 1),
      ArrowRight: Math.min(last, (active ?? last) + 1),
      Home: 0,
      End: last,
    };
    if (e.key in moves) {
      e.preventDefault();
      setActive(moves[e.key]);
    }
  }

  return (
    <div>
      <div className="flex gap-2 pt-14">
        {/* Y axis: the clean ticks, right-aligned to the plot. */}
        <div aria-hidden="true" className="relative h-48 w-12 shrink-0 text-right text-xs text-muted">
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute right-0 translate-y-1/2 tabular-nums"
              style={{ bottom: `${(tick / top) * 100}%` }}
            >
              {formatCount(tick)}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          {/* One tab stop for the whole chart; arrows move between columns. */}
          <div
            role="group"
            aria-label={label}
            aria-describedby={hintId}
            tabIndex={0}
            onKeyDown={onKeyDown}
            onFocus={() => setActive((a) => a ?? last)}
            onBlur={() => setActive(null)}
            onPointerLeave={() => setActive(null)}
            className="relative h-48 rounded-sm"
          >
            {ticks.map((tick) => (
              <div
                key={tick}
                aria-hidden="true"
                className="absolute inset-x-0 border-t border-line"
                style={{ bottom: `${(tick / top) * 100}%` }}
              />
            ))}

            <div aria-hidden="true" className="absolute inset-0 flex items-end">
              {data.map((d, i) => (
                <div
                  key={d.key}
                  onPointerEnter={() => setActive(i)}
                  className="relative flex h-full flex-1 items-end justify-center px-px"
                >
                  {d.value > 0 && (
                    <div
                      className={`w-full max-w-6 rounded-t ${
                        active === i ? 'bg-library-dark' : 'bg-library'
                      }`}
                      style={{ height: `${(d.value / top) * 100}%` }}
                    />
                  )}
                  {active === i && (
                    <div
                      className={`pointer-events-none absolute z-10 whitespace-nowrap rounded border border-line bg-white px-2.5 py-1.5 text-sm shadow-sm ${
                        i < data.length / 2 ? 'left-0' : 'right-0'
                      }`}
                      // Just above the column; the chart's top padding keeps
                      // the tallest one's tooltip off the heading.
                      style={{ bottom: `calc(${(d.value / top) * 100}% + 8px)` }}
                    >
                      <span className="block font-semibold tabular-nums">{formatValue(d.value)}</span>
                      <span className="block text-xs text-muted">{d.longLabel}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div aria-hidden="true" className="mt-1.5 flex text-xs text-muted">
            {data.map((d, i) => (
              <span
                key={d.key}
                // On narrow screens every other label, counted from the
                // latest, so twelve months don't run into each other.
                className={`flex-1 text-center ${(last - i) % 2 === 1 ? 'max-sm:invisible' : ''}`}
              >
                {d.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <p id={hintId} className="sr-only">
        Flèches gauche et droite pour parcourir les valeurs.
      </p>
      <p aria-live="polite" className="sr-only">
        {current ? `${current.longLabel} : ${formatValue(current.value)}` : ''}
      </p>

      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-library underline underline-offset-2">
          Voir les données
        </summary>
        <table className="mt-3 w-full max-w-xs">
          <thead>
            <tr className="border-b border-line text-left text-muted">
              <th scope="col" className="py-1 font-normal">
                Période
              </th>
              <th scope="col" className="py-1 text-right font-normal">
                {valueHeader}
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.key} className="border-b border-line/60">
                <th scope="row" className="py-1 text-left font-normal">
                  {d.longLabel}
                </th>
                <td className="py-1 text-right tabular-nums">{formatValue(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
