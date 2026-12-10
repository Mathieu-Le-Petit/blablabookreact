import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ZXING_WASM_FILE } from './zxing';

const root = process.cwd();

describe('self-hosted zxing wasm', () => {
  it('is named after the installed zxing-wasm version', () => {
    const { version } = JSON.parse(
      readFileSync(join(root, 'node_modules/zxing-wasm/package.json'), 'utf8')
    );
    expect(ZXING_WASM_FILE).toBe(`zxing_reader-${version}.wasm`);
  });

  it('is identical to the file zxing-wasm ships', () => {
    const copy = join(root, 'public/zxing', ZXING_WASM_FILE);
    expect(existsSync(copy)).toBe(true);
    expect(readFileSync(copy).equals(
      readFileSync(join(root, 'node_modules/zxing-wasm/dist/reader/zxing_reader.wasm'))
    )).toBe(true);
  });
});
