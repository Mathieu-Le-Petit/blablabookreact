import type { BookMetadata } from '@/lib/types';
import { toSecureCoverUrl } from '@/lib/covers';

interface GoogleBooksVolume {
  id: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    description?: string;
    pageCount?: number;
    imageLinks?: { thumbnail?: string };
  };
}

interface GoogleBooksResponse {
  items?: GoogleBooksVolume[];
}

export function mapVolumeToBook(volume: GoogleBooksVolume): BookMetadata {
  const info = volume.volumeInfo ?? {};
  return {
    googleBooksId: volume.id,
    title: info.title ?? 'Sans titre',
    authors: info.authors ?? [],
    coverUrl: toSecureCoverUrl(info.imageLinks?.thumbnail ?? null),
    description: info.description ?? null,
    // Google Books sends 0 when it does not know the page count.
    pageCount: info.pageCount && info.pageCount > 0 ? info.pageCount : null,
  };
}

export async function searchGoogleBooks(query: string): Promise<BookMetadata[]> {
  const params = new URLSearchParams({ q: query, maxResults: '20' });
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
  return (data.items ?? []).map(mapVolumeToBook);
}
