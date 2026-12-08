import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
});

const eslintConfig = [
  { ignores: ['.next/**', 'next-env.d.ts', 'playwright-report/**', 'test-results/**', '.open-next/**', '.wrangler/**', 'cloudflare-env.d.ts'] },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
];

export default eslintConfig;
