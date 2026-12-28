import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcCard } from './index'

describe('AcCard', () => {
  it('renders semantic article without screentone by default and exposes header/footer slots', () => {
    const wrapper = mount(AcCard, {
      props: { title: 'Album', subtitle: '248 FILES' },
      slots: { default: () => 'Body', footer: () => 'Actions' },
    })

    expect(wrapper.element.tagName).toBe('ARTICLE')
    expect(wrapper.classes()).not.toContain('ac-card--screentone-corner')
    expect(wrapper.find('.ac-card__title').text()).toBe('Album')
    expect(wrapper.find('.ac-card__subtitle').text()).toBe('248 FILES')
    expect(wrapper.find('.ac-card__footer').text()).toBe('Actions')
  })

  it('adds opt-in screentone and interactive classes', () => {
    const wrapper = mount(AcCard, {
      props: { screentone: 'corner', interactive: true },
    })
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['ac-card--screentone-corner', 'is-interactive']),
    )
  })
})
