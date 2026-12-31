# ace-comic-ui

## 0.1.0

### Minor Changes

- Initial public release of single unscoped npm package `ace-comic-ui` v0.1.0 (bundling `tokens`, `hooks`, `motion`, `icons`, `resolver`, and `components` per ADR-0010):

  - 60 comic/ACG-styled Vue 3.5+ components with dual-layer APIs (convenient shorthand + composable primitives) and WCAG 2.2 AA accessibility targets.
  - W3C DTCG design tokens compiled to CSS Custom Properties (`@layer`), optional Tailwind CSS v4 `@theme` bridge, 4 presets (`default` / `crimson` / `cyber` / `mono`), and light/dark themes.
  - Full TypeScript support (`exports`, `.d.ts`, `ace-comic-ui/volar` `GlobalComponents`, JetBrains `web-types.json`, `AcPresetName` / `AcCssToken`) and `AceComicResolver` for `unplugin-vue-components`.
