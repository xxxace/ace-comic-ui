import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: {
    index: './src/index.ts',
    resolver: './src/resolver.ts',
  },
  format: ['esm'],
  platform: 'neutral',
  clean: true,
  dts: true,
  deps: {
    neverBundle: [
      'vue',
      '@ace-comic/components',
      '@ace-comic/hooks',
      '@ace-comic/icons',
      '@ace-comic/motion',
      '@ace-comic/resolver',
      '@ace-comic/tokens',
      '@ace-comic/tokens/types',
    ],
  },
})
