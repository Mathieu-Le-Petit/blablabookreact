// The barcode reader's WebAssembly is served from this site (public/zxing), not
// from a CDN. The file is a copy of node_modules/zxing-wasm/dist/reader/zxing_reader.wasm:
// when zxing-wasm is upgraded, copy it again under the new version's name and
// update this constant (zxing.test.ts fails until then).
export const ZXING_WASM_FILE = 'zxing_reader-3.1.8.wasm';
export const ZXING_WASM_URL = `/zxing/${ZXING_WASM_FILE}`;
