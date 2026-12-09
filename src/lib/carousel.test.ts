import { describe, expect, it } from 'vitest';
import { currentIndex } from './carousel';

const offsets = [0, 300, 600];

describe('currentIndex', () => {
  it('is 0 at the start', () => expect(currentIndex(0, offsets, 520)).toBe(0));

  it('follows the nearest item', () => {
    expect(currentIndex(140, offsets, 520)).toBe(0);
    expect(currentIndex(160, offsets, 520)).toBe(1);
    expect(currentIndex(300, offsets, 520)).toBe(1);
  });

  it('is the last item at max scroll, even if it cannot reach the start', () => {
    expect(currentIndex(520, offsets, 520)).toBe(2);
    expect(currentIndex(519.5, offsets, 520)).toBe(2);
  });

  it('measures the last item from where it really stops', () => {
    // The last item stops at 520, not 600: at 430 it is nearer than the second.
    expect(currentIndex(430, offsets, 520)).toBe(2);
    expect(currentIndex(400, offsets, 520)).toBe(1);
  });

  it('is 0 when nothing scrolls', () => expect(currentIndex(0, offsets, 0)).toBe(0));
});
