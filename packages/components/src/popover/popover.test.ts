import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { AcConfigProvider } from '../config-provider'
import { AcPopover } from './index'

describe('AcPopover', () => {
  it('propagates theme attributes onto Teleported popover content when open', async () => {
    const target = document.createElement('div')
    document.body.appendChild(target)

    const wrapper = mount(
      {
        components: { AcConfigProvider, AcPopover },
        data() {
          return { open: true, target }
        },
        template: `
          <AcConfigProvider theme="dark" preset="mono" :teleport-to="target">
            <AcPopover v-model:open="open" :teleport-to="target">
              <template #trigger><button type="button">Open</button></template>
              <span>Popover body</span>
            </AcPopover>
          </AcConfigProvider>
        `,
      },
      { attachTo: document.body },
    )

    await nextTick()
    await new Promise((r) => setTimeout(r, 30))
    const el = target.querySelector('.ac-popover__content')
    expect(el?.getAttribute('data-theme')).toBe('dark')
    expect(el?.getAttribute('data-ac-preset')).toBe('mono')
    expect(el?.textContent).toContain('Popover body')
    wrapper.unmount()
    target.remove()
  })
})
