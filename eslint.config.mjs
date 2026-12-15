// ESLint samo za MegaLinter (TYPESCRIPT_ES), ne za lokalni razvoj: tam ostane oxlint (`npm run lint`).
// Pakete vzame iz slike MegaLinterja (/node-deps/node_modules prek NODE_PATH), zato createRequire namesto import.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const tseslint = require('typescript-eslint');

export default [
  {
    ignores: ['**/node_modules/**', '**/dist/**', '**/coverage/**', '**/target/**', 'megalinter-reports/**',
      '**/test-results/**', '**/playwright-report/**', '**/*.d.ts'],
  },
  {
    files: ['frontend/**/*.{ts,tsx}', 'mcp-server/**/*.ts'],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { ecmaFeatures: { jsx: true }, sourceType: 'module' },
    },
    plugins: { '@typescript-eslint': tseslint.plugin },
    linterOptions: { reportUnusedDisableDirectives: 'off' },
    rules: {
      // potencialne napake: nedosegljiva koda in nepravilna obravnava izjem
      'no-unreachable': 'error',
      'no-unsafe-finally': 'error',
      'no-fallthrough': 'error',
      'no-empty': ['error', { allowEmptyCatch: false }],
      'no-useless-catch': 'error',
      'no-dupe-else-if': 'error',
      'no-self-assign': 'error',
      'no-constant-binary-expression': 'error',
      'prefer-promise-reject-errors': 'error',
      // vzdržljivost: neuporabljene spremenljivke in preveč kompleksne funkcije
      '@typescript-eslint/no-unused-vars': ['error', {
        argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'all', caughtErrorsIgnorePattern: '^_',
      }],
      complexity: ['error', 20],
      'max-depth': ['error', 4],
      'max-params': ['error', 5],
      'max-nested-callbacks': ['error', 4],
    },
  },
];
