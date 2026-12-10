// ISBN parsing for the book lookup and barcode scanner. Everything is
// normalised to ISBN-13, the form Google Books and Open Library accept.

// Strips the separators people and barcodes add, and upper-cases the X
// that ends an ISBN-10.
function normalise(text: string): string {
  return text.replace(/[\s-]/g, '').toUpperCase();
}

// EAN-13 check: digits weighted 1 and 3 alternately sum to a multiple of 10.
function isValidIsbn13(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < 13; i++) {
    sum += Number(digits[i]) * (i % 2 === 0 ? 1 : 3);
  }
  return sum % 10 === 0;
}

// ISBN-10 check: digits weighted 10 down to 1 (X counts as 10) sum to a
// multiple of 11.
function isValidIsbn10(code: string): boolean {
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const value = code[i] === 'X' ? 10 : Number(code[i]);
    sum += value * (10 - i);
  }
  return sum % 11 === 0;
}

// Returns the ISBN-13 (digits only) for an ISBN-10 or ISBN-13 written with
// or without hyphens and spaces, or null when the text is not a valid ISBN.
// EAN-13 barcodes that are not books (prefix other than 978 or 979) are
// rejected.
export function parseIsbn(text: string): string | null {
  const code = normalise(text);

  if (/^\d{13}$/.test(code)) {
    if (!/^97[89]/.test(code) || !isValidIsbn13(code)) return null;
    return code;
  }

  if (/^\d{9}[\dX]$/.test(code) && isValidIsbn10(code)) {
    return isbn10ToIsbn13(code);
  }

  return null;
}

// Converts a valid ISBN-10 to ISBN-13: prefix 978, keep the nine data
// digits, and recompute the check digit.
function isbn10ToIsbn13(isbn10: string): string {
  const body = `978${isbn10.slice(0, 9)}`;
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(body[i]) * (i % 2 === 0 ? 1 : 3);
  }
  const check = (10 - (sum % 10)) % 10;
  return `${body}${check}`;
}

// Returns the ISBN-10 for a valid 978 ISBN-13, or null. Books with a 979
// prefix have no ISBN-10 equivalent.
export function toIsbn10(isbn13: string): string | null {
  if (!/^978\d{10}$/.test(isbn13) || !isValidIsbn13(isbn13)) return null;

  const body = isbn13.slice(3, 12);
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += Number(body[i]) * (10 - i);
  }
  const check = (11 - (sum % 11)) % 11;
  return `${body}${check === 10 ? 'X' : check}`;
}
