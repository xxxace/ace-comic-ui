import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcSpeedLines } from './index'

describe('AcSpeedLines', () => {
  it('renders decorative aria-hidden rays and active state', () => {
    const wrapper = mount(AcSpeedLines, {
      props: { mode: 'burst', tone: 'impact', active: true },
      slots: { default: () => 'Focus' },
    })

    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['ac-speed-lines', 'ac-speed-lines--burst', 'ac-speed-lines--impact', 'is-active']),
    )
    expect(wrapper.find('.ac-speed-lines__rays').attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('.ac-speed-lines__content').text()).toBe('Focus')
  })
})
