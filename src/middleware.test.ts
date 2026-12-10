import { describe, expect, it } from 'vitest';
import { config } from './middleware';

describe('middleware matcher', () => {
  const matcher = new RegExp(`^${config.matcher[0]}$`);

  it('skips static assets, the barcode reader wasm included', () => {
    expect(matcher.test('/zxing/zxing_reader.wasm')).toBe(false);
    expect(matcher.test('/logo.svg')).toBe(false);
  });

  it('still runs on pages', () => {
    expect(matcher.test('/search')).toBe(true);
    expect(matcher.test('/library')).toBe(true);
  });
});
