import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      '**/.vitepress/cache/**',
      '**/.vitepress/dist/**',
      '**/coverage/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  {
    files: ['**/*.test.ts', 'packages/hooks/src/**/*.ts'],
    languageOptions: {
      globals: {
        window: 'readonly',
        document: 'readonly',
        console: 'readonly',
        setTimeout: 'readonly',
        getComputedStyle: 'readonly',
        KeyboardEvent: 'readonly',
        HTMLElement: 'readonly',
        HTMLButtonElement: 'readonly',
        HTMLInputElement: 'readonly',
        MediaQueryList: 'readonly',
        MediaQueryListEvent: 'readonly',
      },
    },
  },
  {
    files: ['**/scripts/**/*.{mjs,js}', 'scripts/**/*.ts'],
    languageOptions: {
      globals: {
        console: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        TextDecoder: 'readonly',
      },
    },
  },
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.vue'],
      },
    },
    rules: {
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      'vue/multi-word-component-names': 'off',
      'vue/no-v-html': 'error',
      'vue/max-attributes-per-line': 'off',
      'vue/singleline-html-element-content-newline': 'off',
      'vue/html-self-closing': 'off',
    },
  },
  {
    files: ['**/*.{ts,mts,tsx,vue}'],
    rules: {
      'no-undef': 'off',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    files: ['packages/components/src/**/*-primitives.ts'],
    rules: {
      'vue/one-component-per-file': 'off',
    },
  },
  {
    // ADR-0001: Keep reka-ui encapsulated inside _internal/ adapters.
    files: ['packages/components/src/**/*.{ts,vue}'],
    ignores: ['packages/components/src/_internal/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'reka-ui',
              message:
                'ADR-0001: Import reka-ui only inside packages/components/src/_internal/ adapters.',
            },
          ],
          patterns: [
            {
              group: ['reka-ui/*'],
              message:
                'ADR-0001: Import reka-ui subpaths only inside packages/components/src/_internal/ adapters.',
            },
          ],
        },
      ],
    },
  },
  {
    // Vapor Mode readiness: avoid direct VNode inspection.
    files: ['packages/**/*.{ts,js,mjs,vue}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "MemberExpression[property.name='vnode']",
          message:
            'Avoid inspecting VNodes directly; use typed provide/inject for Vapor Mode readiness.',
        },
      ],
    },
  },
)
