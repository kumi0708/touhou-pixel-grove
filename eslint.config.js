import js from '@eslint/js';
import globals from 'globals';
import ts from 'typescript-eslint';

export default ts.config(
  { ignores: ['dist', 'node_modules', 'playwright-report', 'test-results'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    files: ['src/**/*.ts'],
    languageOptions: { globals: globals.browser },
    rules: {
      'no-restricted-properties': ['error', { object: 'Math', property: 'random', message: '乱数は engine/prng.ts を使う' }],
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
  {
    // エンジンは描画結果が時刻に左右されてはならない（時計を持つのは scheduler だけ）
    files: ['src/engine/**/*.ts', 'src/characters/**/*.ts'],
    ignores: ['src/engine/scheduler.ts'],
    rules: { 'no-restricted-globals': ['error', 'Date', 'performance', 'setInterval', 'setTimeout'] },
  },
  { files: ['tools/**/*.mjs', '*.config.{js,ts}', 'tests/**/*.ts'], languageOptions: { globals: globals.node } },
);
