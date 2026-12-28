import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { AcDrawer } from './index'

describe('AcDrawer', () => {
  it('opens drawer panel with side class and title', async () => {
    const target = document.createElement('div')
    document.body.appendChild(target)
    const wrapper = mount(AcDrawer, {
      props: { open: true, side: 'bottom', title: 'Sheet', teleportTo: target },
    })
    await nextTick()
    await nextTick()
    const el = target.querySelector('.ac-drawer__content--bottom')
    expect(el?.textContent).toContain('Sheet')
    wrapper.unmount()
    target.remove()
  })
})
