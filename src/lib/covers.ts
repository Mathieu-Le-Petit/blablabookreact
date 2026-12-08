// Google Books returns http:// thumbnails, which browsers block on an https page.
export function toSecureCoverUrl(url: string | null): string | null {
  if (!url) {
    return null;
  }
  return url.replace(/^http:\/\//, 'https://');
}
