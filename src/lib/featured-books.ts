/** A book shown to visitors on the home page. */
export interface FeaturedBook {
  googleBooksId: string;
  title: string;
  author: string;
  coverUrl: string;
}

/**
 * Well-known books, mostly French, each with the Google Books cover of a
 * French edition picked by hand (complete text, the right volume, a real
 * cover). The home page shows a few at random, without calling the API.
 */
export const FEATURED_BOOKS: readonly FeaturedBook[] = [
  {
    googleBooksId: '1ppDEAAAQBAJ',
    title: 'Le Petit Prince',
    author: 'Antoine de Saint-Exupéry',
    coverUrl: 'https://books.google.com/books/content?id=1ppDEAAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'mRqp0QEACAAJ',
    title: 'L’Étranger',
    author: 'Albert Camus',
    coverUrl: 'https://books.google.com/books/content?id=mRqp0QEACAAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'KQR0EQAAQBAJ',
    title: 'La Peste',
    author: 'Albert Camus',
    coverUrl: 'https://books.google.com/books/content?id=KQR0EQAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'DwICEAAAQBAJ',
    title: 'Les Misérables',
    author: 'Victor Hugo',
    coverUrl: 'https://books.google.com/books/content?id=DwICEAAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'yEq6EAAAQBAJ',
    title: 'Notre-Dame de Paris',
    author: 'Victor Hugo',
    coverUrl: 'https://books.google.com/books/content?id=yEq6EAAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'pMiEDwAAQBAJ',
    title: 'Madame Bovary',
    author: 'Gustave Flaubert',
    coverUrl: 'https://books.google.com/books/content?id=pMiEDwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'jlXzEAAAQBAJ',
    title: 'Le Comte de Monte-Cristo',
    author: 'Alexandre Dumas',
    coverUrl: 'https://books.google.com/books/content?id=jlXzEAAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'pqbAzQEACAAJ',
    title: 'Les Trois Mousquetaires',
    author: 'Alexandre Dumas',
    coverUrl: 'https://books.google.com/books/content?id=pqbAzQEACAAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'dm5nDwAAQBAJ',
    title: 'Germinal',
    author: 'Émile Zola',
    coverUrl: 'https://books.google.com/books/content?id=dm5nDwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: '04RDzQEACAAJ',
    title: 'Vingt mille lieues sous les mers',
    author: 'Jules Verne',
    coverUrl: 'https://books.google.com/books/content?id=04RDzQEACAAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'f7zyDwAAQBAJ',
    title: 'Bel-Ami',
    author: 'Guy de Maupassant',
    coverUrl: 'https://books.google.com/books/content?id=f7zyDwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: '3hkJ2oil1lkC',
    title: 'Candide',
    author: 'Voltaire',
    coverUrl: 'https://books.google.com/books/content?id=3hkJ2oil1lkC&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'nklSMQAACAAJ',
    title: 'Le Rouge et le Noir',
    author: 'Stendhal',
    coverUrl: 'https://books.google.com/books/content?id=nklSMQAACAAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'WhSW8MIdQnoC',
    title: 'L’Écume des jours',
    author: 'Boris Vian',
    coverUrl: 'https://books.google.com/books/content?id=WhSW8MIdQnoC&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'ei9OnwEACAAJ',
    title: 'Harry Potter à l’école des sorciers',
    author: 'J.\u00a0K.\u00a0Rowling',
    coverUrl: 'https://books.google.com/books/content?id=ei9OnwEACAAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'DNMwEAAAQBAJ',
    title: '1984',
    author: 'George Orwell',
    coverUrl: 'https://books.google.com/books/content?id=DNMwEAAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'eQzXCQAAQBAJ',
    title: 'Le Meilleur des mondes',
    author: 'Aldous Huxley',
    coverUrl: 'https://books.google.com/books/content?id=eQzXCQAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'P5jWEAAAQBAJ',
    title: 'Fahrenheit 451',
    author: 'Ray Bradbury',
    coverUrl: 'https://books.google.com/books/content?id=P5jWEAAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'xvGnEAAAQBAJ',
    title: 'Fondation',
    author: 'Isaac Asimov',
    coverUrl: 'https://books.google.com/books/content?id=xvGnEAAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'wJyVDAAAQBAJ',
    title: 'Le Hobbit',
    author: 'J.\u00a0R.\u00a0R.\u00a0Tolkien',
    coverUrl: 'https://books.google.com/books/content?id=wJyVDAAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'q09yQgAACAAJ',
    title: 'La Communauté de l’Anneau',
    author: 'J.\u00a0R.\u00a0R.\u00a0Tolkien',
    coverUrl: 'https://books.google.com/books/content?id=q09yQgAACAAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'M89yCgAAQBAJ',
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    coverUrl: 'https://books.google.com/books/content?id=M89yCgAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'AvsHEQAAQBAJ',
    title: 'L’Alchimiste',
    author: 'Paulo Coelho',
    coverUrl: 'https://books.google.com/books/content?id=AvsHEQAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'qwanRcEwD2gC',
    title: 'Le Parfum',
    author: 'Patrick Süskind',
    coverUrl: 'https://books.google.com/books/content?id=qwanRcEwD2gC&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: '4c0wEAAAQBAJ',
    title: 'Orgueil et Préjugés',
    author: 'Jane Austen',
    coverUrl: 'https://books.google.com/books/content?id=4c0wEAAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'UOOUEAAAQBAJ',
    title: 'Le Nom de la rose',
    author: 'Umberto Eco',
    coverUrl: 'https://books.google.com/books/content?id=UOOUEAAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: '8L67UUwjSWUC',
    title: 'L’Élégance du hérisson',
    author: 'Muriel Barbery',
    coverUrl: 'https://books.google.com/books/content?id=8L67UUwjSWUC&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'ZGJplwEACAAJ',
    title: 'Le Vieil Homme et la mer',
    author: 'Ernest Hemingway',
    coverUrl: 'https://books.google.com/books/content?id=ZGJplwEACAAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'omSl0QEACAAJ',
    title: 'La Nuit des temps',
    author: 'René Barjavel',
    coverUrl: 'https://books.google.com/books/content?id=omSl0QEACAAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'ktibEAAAQBAJ',
    title: 'Cent ans de solitude',
    author: 'Gabriel García Márquez',
    coverUrl: 'https://books.google.com/books/content?id=ktibEAAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
  {
    googleBooksId: 'cafSWtpivdQC',
    title: 'Le Grand Meaulnes',
    author: 'Alain-Fournier',
    coverUrl: 'https://books.google.com/books/content?id=cafSWtpivdQC&printsec=frontcover&img=1&zoom=1&source=gbs_api',
  },
];

/** Picks `count` different books at random (fewer if the list is shorter). */
export function pickRandomBooks<T>(
  books: readonly T[],
  count: number,
  random: () => number = Math.random
): T[] {
  const pool = [...books];
  const picked = Math.min(count, pool.length);
  // Partial Fisher-Yates shuffle: only the first `picked` slots are drawn.
  for (let i = 0; i < picked; i++) {
    const j = i + Math.floor(random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, picked);
}
