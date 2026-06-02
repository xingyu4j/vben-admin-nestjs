import { oxlintConfig } from '@vben/oxlint-config';

import { defineConfig } from 'oxlint';

export default defineConfig({
  ...oxlintConfig,
  rules: {
    ...oxlintConfig.rules,
    // Allow empty NestJS modules with @Module decorator
    'typescript/no-extraneous-class': ['warn', { allowWithDecorator: true }],
    // Vben Menu component uses reserved HTML name intentionally
    'vue/no-reserved-component-names': 'off',
  },
});
