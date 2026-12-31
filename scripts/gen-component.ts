import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const rawName = process.argv[2]?.trim()
if (!rawName || !/^[a-z][a-z0-9-]*$/.test(rawName)) {
  console.error('Usage: pnpm gen:component <kebab-case-name> (e.g., speech-bubble)')
  process.exit(1)
}

const pascal = rawName
  .split('-')
  .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
  .join('')
const componentName = `Ac${pascal}`
const root = resolve(import.meta.dirname, '..')
const dir = join(root, 'packages', 'components', 'src', rawName)

if (existsSync(dir)) {
  console.error(`Component directory already exists: ${dir}`)
  process.exit(1)
}

mkdirSync(join(dir, 'demos'), { recursive: true })

// Default spec is Simplified Chinese (docs default language); SPEC.en.md mirrors it in English.
writeFileSync(
  join(dir, 'SPEC.md'),
  `# ${componentName}

- **Status**: alpha
- **Category**: (填写：core | comic | form | overlay | navigation | layout)

## 何时使用
- TODO

## 何时不要使用
- TODO

## 键盘与无障碍
- TODO

## 设计令牌
- \`--ac-${rawName}-*\`
`,
)

writeFileSync(
  join(dir, 'SPEC.en.md'),
  `# ${componentName}

- **Status**: alpha
- **Category**: (fill: core | comic | form | overlay | navigation | layout)

## When to Use
- TODO

## When NOT to Use
- TODO

## Keyboard & Accessibility
- TODO

## Design Tokens
- \`--ac-${rawName}-*\`
`,
)

writeFileSync(
  join(dir, `${rawName}.types.ts`),
  `import type { PtAttrs } from '../_internal/pt'

export type ${componentName}SlotKey = 'root'

export interface ${componentName}Props {
  /** PassThrough attrs merged safely onto internal semantic slots. */
  pt?: Partial<Record<${componentName}SlotKey, PtAttrs>>
}
`,
)

writeFileSync(
  join(dir, `${rawName}.css`),
  `@layer ac.components {
  .ac-${rawName} {
    display: inline-flex;
    align-items: center;
    box-sizing: border-box;
    border: var(--ac-border-width-default) solid var(--ac-color-border);
    background-color: var(--ac-color-surface);
    color: var(--ac-color-ink);
  }
}
`,
)

writeFileSync(
  join(dir, `${rawName}.vue`),
  `<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { ${componentName}Props } from './${rawName}.types'

defineOptions({
  name: '${componentName}',
  inheritAttrs: false,
})

const { pt } = defineProps<${componentName}Props>()
const attrs = useAttrs()
const ns = useNamespace('${rawName}')

const rootAttrs = computed(() => mergePtAttrs({ class: ns.b() }, pt?.root, attrs))
</script>

<template>
  <div v-bind="rootAttrs">
    <slot />
  </div>
</template>
`,
)

writeFileSync(
  join(dir, 'index.ts'),
  `import ${componentName} from './${rawName}.vue'

export { ${componentName} }
export type { ${componentName}Props, ${componentName}SlotKey } from './${rawName}.types'
`,
)

writeFileSync(
  join(dir, 'demos', 'basic.vue'),
  `<script setup lang="ts">
import { ${componentName} } from '../index'
</script>

<template>
  <${componentName}>Hello ${componentName}</${componentName}>
</template>
`,
)

writeFileSync(
  join(dir, `${rawName}.test.ts`),
  `import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { ${componentName} } from './index'

describe('${componentName}', () => {
  it('renders BEM root class and merges pt/fallthrough classes safely', () => {
    const wrapper = mount(${componentName}, {
      props: { pt: { root: { class: 'pt-extra' } } },
      attrs: { class: 'attr-extra' },
      slots: { default: () => 'Content' },
    })

    expect(wrapper.classes()).toEqual(expect.arrayContaining(['ac-${rawName}', 'pt-extra', 'attr-extra']))
    expect(wrapper.text()).toBe('Content')
  })
})
`,
)

console.log(`✅ Scaffolded ${componentName} at packages/components/src/${rawName}/`)
console.log(
  `   Next: export it in packages/components/src/index.ts, components/package.json, tsdown.config.ts, ui/package.json, ui/src/index.ts, ui/volar.d.ts, and resolver/src/index.ts.`,
)
