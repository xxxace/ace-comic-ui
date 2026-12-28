import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcImage } from './index'

describe('AcImage', () => {
  it('switches to fallback slot on image load error', async () => {
    const wrapper = mount(AcImage, {
      props: { src: 'broken.png', alt: 'Cover' },
      slots: { fallback: () => 'Fallback' },
    })
    await wrapper.find('img').trigger('error')
    expect(wrapper.find('.ac-image__fallback').text()).toBe('Fallback')
  })
})
