import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcSticker } from './index'

describe('AcSticker', () => {
  it('renders tilted sticker and nudges via keyboard when draggable', async () => {
    const wrapper = mount(AcSticker, {
      props: { draggable: true, tone: 'impact' },
      slots: { default: () => 'HOT' },
    })
    expect(wrapper.classes()).toContain('is-draggable')
    await wrapper.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.attributes('style')).toContain('translate(8px, 0px)')
  })
})
