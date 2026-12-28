import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcBadge } from './index'

describe('AcBadge', () => {
  it('formats capped numeric values and dot mode', () => {
    const capped = mount(AcBadge, {
      props: { value: 120, max: 99, tone: 'impact' },
      slots: { default: () => 'Bell' },
    })
    expect(capped.find('.ac-badge__content').text()).toBe('99+')
    expect(capped.classes()).toEqual(expect.arrayContaining(['ac-badge--impact', 'is-wrapped']))

    const dot = mount(AcBadge, { props: { dot: true } })
    expect(dot.find('.ac-badge__content').attributes('aria-hidden')).toBe('true')
    expect(dot.find('.ac-badge__content').text()).toBe('')
  })
})
