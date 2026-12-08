import { describe, expect, it } from 'vitest';
import { FEATURES, PHOTO_CREDIT } from './home-content';

// A plain space after «, before » or before a double punctuation mark lets
// the line break in the wrong place: French typography needs U+00A0 there.
function hasBreakableFrenchSpace(text: string): boolean {
  return /\u00AB\u0020|\u0020\u00BB|\u0020[:;?!]/.test(text);
}

describe('home page copy', () => {
  it('keeps « », colons and question marks attached with no-break spaces', () => {
    for (const feature of FEATURES) {
      expect(hasBreakableFrenchSpace(feature.title)).toBe(false);
      expect(hasBreakableFrenchSpace(feature.text)).toBe(false);
    }
    expect(hasBreakableFrenchSpace(PHOTO_CREDIT)).toBe(false);
  });

  it('credits the photo to David Iliff, as he asks, and says it was cropped', () => {
    expect(PHOTO_CREDIT).toContain('David Iliff');
    expect(PHOTO_CREDIT).toContain('recadrée');
  });
});
