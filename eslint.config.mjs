import { defineConfig } from '@vben/eslint-config';

export default defineConfig([
  {
    files: [
      'apps/backend-service/**/*.ts',
      'libs/@core/**/*.ts',
      'libs/server/**/*.ts',
    ],
    rules: {
      'n/prefer-global/process': 'off',
      'n/prefer-global/buffer': 'off',
      'n/no-extraneous-import': 'off',
      'no-useless-assignment': 'warn',
      'unicorn/no-array-method-this-argument': 'off',
    },
  },
  {
    // NestJS modules are empty decorated classes
    files: ['**/*.module.ts', '**/*.module.js', '**/*.module.d.ts'],
    rules: {
      '@typescript-eslint/no-extraneous-class': 'off',
    },
  },
]);
