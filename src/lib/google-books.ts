import type { BookMetadata } from '@/lib/types';
import { toSecureCoverUrl } from '@/lib/covers';
import { parseIsbn, toIsbn10 } from '@/lib/isbn';

interface GoogleBooksVolume {
  id: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    description?: string;
    pageCount?: number;
    language?: string;
    imageLinks?: { thumbnail?: string };
    industryIdentifiers?: { type: string; identifier: string }[];
  };
}

interface GoogleBooksResponse {
  items?: GoogleBooksVolume[];
}

// The volume's ISBN-13, from its ISBN_13 identifier or its ISBN_10 converted.
function volumeIsbn(volume: GoogleBooksVolume): string | null {
  const identifiers = volume.volumeInfo?.industryIdentifiers ?? [];
  for (const type of ['ISBN_13', 'ISBN_10']) {
    for (const identifier of identifiers) {
      if (identifier.type !== type) continue;
      const isbn = parseIsbn(identifier.identifier);
      if (isbn) return isbn;
    }
  }
  return null;
}

export function mapVolumeToBook(volume: GoogleBooksVolume): BookMetadata {
  const info = volume.volumeInfo ?? {};
  return {
    googleBooksId: volume.id,
    openLibraryId: null,
    isbn: volumeIsbn(volume),
    title: info.title ?? 'Sans titre',
    authors: info.authors ?? [],
    coverUrl: toSecureCoverUrl(info.imageLinks?.thumbnail ?? null),
    description: info.description ?? null,
    // Google Books sends 0 when it does not know the page count.
    pageCount: info.pageCount && info.pageCount > 0 ? info.pageCount : null,
  };
}

async function fetchVolumes(q: string): Promise<GoogleBooksVolume[]> {
  const params = new URLSearchParams({ q, maxResults: '20' });
  if (process.env.GOOGLE_BOOKS_API_KEY) {
    params.set('key', process.env.GOOGLE_BOOKS_API_KEY);
  }

  const response = await fetch(
    `https://www.googleapis.com/books/v1/volumes?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(`Google Books API error: ${response.status}`);
  }

  const data: GoogleBooksResponse = await response.json();
  return data.items ?? [];
}

export async function searchGoogleBooks(query: string): Promise<BookMetadata[]> {
  // The site is for French-speaking readers: French editions come first.
  // Google's langRestrict parameter barely filters, so we sort ourselves;
  // the sort is stable, so Google's relevance order holds within each group.
  const volumes = [...(await fetchVolumes(query))].sort(
    (a, b) => Number(b.volumeInfo?.language === 'fr') - Number(a.volumeInfo?.language === 'fr')
  );
  return volumes.map(mapVolumeToBook);
}

function carriesIsbn(volume: GoogleBooksVolume, isbn13: string): boolean {
  const isbn10 = toIsbn10(isbn13);
  return (volume.volumeInfo?.industryIdentifiers ?? []).some(
    ({ type, identifier }) =>
      (type === 'ISBN_13' && identifier === isbn13) ||
      (type === 'ISBN_10' && isbn10 !== null && identifier === isbn10)
  );
}

// Finds the one volume for an ISBN-13, or null. Throws when Google is unreachable.
export async function findGoogleBookByIsbn(isbn13: string): Promise<BookMetadata | null> {
  // Google matched these on its ISBN index: keep one carrying the ISBN, else one
  // with no identifiers at all. A volume listing only other ISBNs is never kept.
  const matched = await fetchVolumes(`isbn:${isbn13}`);
  const volume =
    matched.find((candidate) => carriesIsbn(candidate, isbn13)) ??
    matched.find((candidate) => !candidate.volumeInfo?.industryIdentifiers?.length);
  if (volume) {
    return { ...mapVolumeToBook(volume), isbn: isbn13 };
  }

  // The plain query ranks by text, so a wrong book can come first: keep only
  // volumes that carry the ISBN.
  const plain = (await fetchVolumes(isbn13)).find((candidate) => carriesIsbn(candidate, isbn13));
  return plain ? { ...mapVolumeToBook(plain), isbn: isbn13 } : null;
}
