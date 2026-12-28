import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcHalftone } from './index'

describe('AcHalftone', () => {
  it('renders decorative screen-tone layer with placement and density modifiers', () => {
    const wrapper = mount(AcHalftone, {
      props: { placement: 'bottom-arc', density: 'coarse' },
      slots: { default: () => 'Tone' },
    })

    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['ac-halftone', 'ac-halftone--bottom-arc', 'ac-halftone--coarse']),
    )
    expect(wrapper.find('.ac-halftone__dots').attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('.ac-halftone__content').text()).toBe('Tone')
  })
})
