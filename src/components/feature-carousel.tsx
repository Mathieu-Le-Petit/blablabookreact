'use client';

import { useRef, useState } from 'react';
import { currentIndex } from '@/lib/carousel';

interface Feature {
  title: string;
  text: string;
}

// On phones the features sit in a row the visitor swipes, with dots that
// show and pick the one in view. From the sm breakpoint up they are three
// columns and the dots are hidden.
export function FeatureCarousel({ features }: { features: readonly Feature[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  function itemOffsets(el: HTMLDivElement): number[] {
    const items = Array.from(el.querySelectorAll('li'));
    const first = items[0]?.offsetLeft ?? 0;
    return items.map((item) => item.offsetLeft - first);
  }

  function handleScroll() {
    const el = scroller.current;
    if (!el) return;
    setCurrent(currentIndex(el.scrollLeft, itemOffsets(el), el.scrollWidth - el.clientWidth));
  }

  function goTo(index: number) {
    const el = scroller.current;
    if (!el) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({
      left: Math.min(itemOffsets(el)[index], el.scrollWidth - el.clientWidth),
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }

  return (
    <div className="mt-8">
      <div
        ref={scroller}
        role="region"
        aria-label="Atouts de BlaBlaBook"
        tabIndex={0}
        onScroll={handleScroll}
        className="snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] sm:overflow-visible"
      >
        <ul className="flex gap-4 sm:grid sm:grid-cols-3 sm:gap-6">
          {features.map((feature) => (
            <li key={feature.title} className="w-[85%] shrink-0 snap-start border-l-4 border-oak pl-4 sm:w-auto">
              <h3 className="font-serif text-lg font-semibold">{feature.title}</h3>
              <p className="mt-1 text-muted">{feature.text}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-3 flex justify-center sm:hidden">
        {features.map((feature, index) => (
          <button
            key={feature.title}
            type="button"
            aria-label={`Atout ${index + 1} sur ${features.length}`}
            aria-current={index === current ? 'true' : undefined}
            onClick={() => goTo(index)}
            className="grid size-6 place-items-center"
          >
            <span className={`size-2.5 rounded-full ${index === current ? 'bg-oak' : 'bg-line'}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
