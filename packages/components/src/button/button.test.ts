import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcButton } from './index'

describe('AcButton', () => {
  it('renders native button with default BEM, pill shape, and merges pt/fallthrough classes', () => {
    const wrapper = mount(AcButton, {
      props: {
        variant: 'primary',
        shadow: 'accent',
        pt: { root: { class: 'pt-btn' }, content: { 'data-slot': 'txt' } },
      },
      attrs: { class: 'ext-btn', 'data-testid': 'cta' },
      slots: { default: () => '必杀确认' },
    })

    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.attributes('type')).toBe('button')
    expect(wrapper.attributes('data-variant')).toBe('primary')
    expect(wrapper.attributes('data-testid')).toBe('cta')
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        'ac-button',
        'ac-button--primary',
        'ac-button--pill',
        'ac-button--shadow-accent',
        'pt-btn',
        'ext-btn',
      ]),
    )
    expect(wrapper.find('[data-slot="txt"]').text()).toBe('必杀确认')
  })

  it('defaults ghost and link variants to shadow-none', () => {
    const ghost = mount(AcButton, { props: { variant: 'ghost' } })
    const link = mount(AcButton, { props: { variant: 'link' } })
    expect(ghost.classes()).toContain('ac-button--shadow-none')
    expect(link.classes()).toContain('ac-button--shadow-none')
  })

  it('suppresses clicks and exposes aria-busy when loading or disabled', async () => {
    const wrapper = mount(AcButton, {
      props: { loading: true },
      slots: { default: () => 'Loading' },
    })

    expect(wrapper.attributes('aria-busy')).toBe('true')
    expect(wrapper.attributes('disabled')).toBeDefined()
    expect(wrapper.find('.ac-button__spinner').exists()).toBe(true)
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('emits click when idle', async () => {
    const wrapper = mount(AcButton, { slots: { default: () => 'Go' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('warns in dev when iconOnly lacks aria-label', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mount(AcButton, { props: { iconOnly: true }, slots: { default: () => '+' } })
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'))
    warn.mockRestore()
  })

  it('renders self-contained hollow burst spikes on click when burst is enabled', async () => {
    const wrapper = mount(AcButton, { props: { burst: true }, slots: { default: () => 'Hit' } })
    expect(wrapper.find('.ac-button__burst').exists()).toBe(false)
    await wrapper.trigger('click')
    expect(wrapper.find('.ac-button__burst').exists()).toBe(true)
    expect(wrapper.find('.ac-button__burst').attributes('aria-hidden')).toBe('true')
  })
})
