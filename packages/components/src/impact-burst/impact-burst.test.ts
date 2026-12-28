import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcImpactBurst } from './index'

describe('AcImpactBurst', () => {
  it('fires one-shot burst on click without fabricating SFX text', async () => {
    const wrapper = mount(AcImpactBurst, {
      props: { tone: 'impact' },
      slots: { default: () => '<button type="button">Hit</button>' },
    })

    expect(wrapper.find('.ac-impact-burst__stage').exists()).toBe(false)
    await wrapper.trigger('click')
    expect(wrapper.emitted('burst')).toEqual([[1]])
    expect(wrapper.find('.ac-impact-burst__stage').exists()).toBe(true)
    expect(wrapper.find('.ac-impact-burst__stage').attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('.ac-impact-burst__sfx').exists()).toBe(false)
  })

  it('renders explicit SFX text only when passed', async () => {
    const wrapper = mount(AcImpactBurst, {
      props: { sfx: '咚!!', tone: 'primary' },
      slots: { default: () => 'Go' },
    })

    await wrapper.trigger('click')
    expect(wrapper.find('.ac-impact-burst__sfx').text()).toBe('咚!!')
  })

  it('does not trigger when disabled', async () => {
    const wrapper = mount(AcImpactBurst, {
      props: { disabled: true },
      slots: { default: () => 'Off' },
    })

    await wrapper.trigger('click')
    expect(wrapper.emitted('burst')).toBeUndefined()
    expect(wrapper.find('.ac-impact-burst__stage').exists()).toBe(false)
  })
})
