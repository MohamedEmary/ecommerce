import { defineConfig } from 'oxlint';

export default defineConfig({
  plugins: ['typescript', 'react', 'oxc', 'unicorn', 'import', 'jsx-a11y'],
  categories: {
    correctness: 'error',
  },
  rules: {
    'react/rules-of-hooks': 'error',
    'react/exhaustive-deps': 'error',
    'jsx-a11y/control-has-associated-label': 'off',
  },
  overrides: [
    {
      files: ['**/*.test.{ts,tsx}'],
      rules: {
        'typescript/unbound-method': 'off',
      },
    },
  ],
  ignorePatterns: ['dist/**', 'coverage/**', 'template/**'],
});
