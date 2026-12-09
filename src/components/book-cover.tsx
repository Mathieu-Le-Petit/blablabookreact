'use client';

import { useState } from 'react';
import Image from 'next/image';
import { toSecureCoverUrl } from '@/lib/covers';

interface Props {
  title: string;
  authors: string[];
  coverUrl: string | null;
  /** Rendered width in pixels, used for image sizing. */
  width: number;
  /** Load eagerly, for covers visible on first paint. */
  priority?: boolean;
  className?: string;
}

// Covers keep the 2:3 ratio of a paperback. Books without a cover, or whose
// cover fails to load, get a plain cloth-bound look with the title set in the
// serif face.
export function BookCover({ title, authors, coverUrl, width, priority = false, className = '' }: Props) {
  const src = toSecureCoverUrl(coverUrl);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative aspect-[2/3] max-w-full overflow-hidden rounded-[2px] shadow-[2px_3px_6px_rgba(28,33,36,0.25)] ${className}`}
      style={{ width }}
    >
      {src && !failed ? (
        <Image
          src={src}
          alt=""
          fill
          sizes={`${width}px`}
          priority={priority}
          className="object-cover"
          onError={() => setFailed(true)}
          // An image that failed before React attached its handlers never
          // fires onError again: check it once mounted.
          ref={(img) => {
            if (img?.complete && img.naturalWidth === 0) setFailed(true);
          }}
        />
      ) : (
        <div className="flex h-full flex-col justify-between border-l-4 border-library-dark bg-library p-2 text-white">
          <span className="font-serif text-sm leading-tight line-clamp-4">{title}</span>
          {authors.length > 0 && (
            <span className="text-xs text-white/75 line-clamp-2">{authors.join(', ')}</span>
          )}
        </div>
      )}
    </div>
  );
}
