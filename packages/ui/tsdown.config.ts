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
    neverBundle: ['vue', '@floating-ui/vue', '@vueuse/core', 'reka-ui'],
    alwaysBundle: [/^@ace-comic\//],
  },
})
