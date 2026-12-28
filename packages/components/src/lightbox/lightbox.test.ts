import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { AcLightbox } from './index'

describe('AcLightbox', () => {
  it('renders open lightbox image and caption via Teleport', async () => {
    const target = document.createElement('div')
    document.body.appendChild(target)
    const wrapper = mount(AcLightbox, {
      props: { open: true, src: 'panel.png', alt: 'Panel', caption: 'Page 1', teleportTo: target },
    })
    await nextTick()
    await nextTick()
    expect(target.querySelector('.ac-lightbox__caption')?.textContent).toBe('Page 1')
    wrapper.unmount()
    target.remove()
  })
})
