import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcOnomatopoeia } from './index'

describe('AcOnomatopoeia', () => {
  it('renders nothing when neither text prop nor slot is supplied (never fabricates SFX)', () => {
    const wrapper = mount(AcOnomatopoeia)
    expect(wrapper.find('.ac-onomatopoeia').exists()).toBe(false)
  })

  it('renders explicit SFX text with BEM classes and decorative aria-hidden by default', () => {
    const wrapper = mount(AcOnomatopoeia, {
      props: { text: '咚!!', tone: 'impact', size: 'lg', pop: true },
    })
    expect(wrapper.text()).toBe('咚!!')
    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['ac-onomatopoeia', 'ac-onomatopoeia--impact', 'ac-onomatopoeia--lg', 'is-pop']),
    )
  })
})
