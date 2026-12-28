import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { AcConfigProvider } from '../config-provider'
import {
  AcDialog,
  AcDialogClose,
  AcDialogContent,
  AcDialogDescription,
  AcDialogRoot,
  AcDialogTitle,
  AcDialogTrigger,
} from './index'

describe('AcDialog', () => {
  it('propagates AcConfigProvider theme/preset/motion/dir onto Teleported overlay and content', async () => {
    const target = document.createElement('div')
    document.body.appendChild(target)

    const wrapper = mount(
      {
        components: { AcConfigProvider, AcDialog },
        props: ['target'],
        template: `
          <AcConfigProvider
            theme="dark"
            preset="crimson"
            motion="reduced"
            dir="rtl"
            locale="en-US"
            :z-index-base="500"
            :teleport-to="target"
          >
            <AcDialog :open="true" title="Done!" description="Unlocked bonus panel" variant="impact">
              <p>Body text</p>
            </AcDialog>
          </AcConfigProvider>
        `,
      },
      { props: { target } },
    )

    await nextTick()
    await nextTick()

    const content = target.querySelector('.ac-dialog__content') as HTMLElement | null
    const overlay = target.querySelector('.ac-dialog__overlay') as HTMLElement | null
    const closeBtn = target.querySelector('.ac-dialog__close') as HTMLButtonElement | null

    expect(content).not.toBeNull()
    expect(overlay).not.toBeNull()
    expect(content?.getAttribute('data-theme')).toBe('dark')
    expect(content?.getAttribute('data-ac-preset')).toBe('crimson')
    expect(content?.getAttribute('data-ac-motion')).toBe('reduced')
    expect(content?.getAttribute('dir')).toBe('rtl')
    expect(content?.getAttribute('data-variant')).toBe('impact')
    expect(content?.style.zIndex).toBe('1800')
    expect(overlay?.getAttribute('data-theme')).toBe('dark')
    expect(overlay?.style.zIndex).toBe('1700')
    expect(closeBtn?.getAttribute('aria-label')).toBe('Close')
    expect(content?.textContent).toContain('Done!')
    expect(content?.textContent).toContain('Unlocked bonus panel')

    wrapper.unmount()
    target.remove()
  })

  it('supports flat composable primitives', async () => {
    const target = document.createElement('div')
    document.body.appendChild(target)

    const wrapper = mount({
      components: {
        AcDialogRoot,
        AcDialogTrigger,
        AcDialogContent,
        AcDialogTitle,
        AcDialogDescription,
        AcDialogClose,
      },
      data() {
        return { open: true, target }
      },
      template: `
        <AcDialogRoot v-model:open="open">
          <AcDialogTrigger as-child>
            <button type="button" id="open-btn">Open</button>
          </AcDialogTrigger>
          <AcDialogContent :teleport-to="target" show-close>
            <AcDialogTitle>Composed Title</AcDialogTitle>
            <AcDialogDescription>Composed Desc</AcDialogDescription>
            <AcDialogClose id="inner-close">Dismiss</AcDialogClose>
          </AcDialogContent>
        </AcDialogRoot>
      `,
    })

    await nextTick()
    await nextTick()

    const content = target.querySelector('.ac-dialog__content')
    expect(content?.textContent).toContain('Composed Title')
    expect(content?.querySelector('#inner-close')?.textContent).toBe('Dismiss')

    wrapper.unmount()
    target.remove()
  })
})
