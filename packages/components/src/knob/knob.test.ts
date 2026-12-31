import { nextTick, ref } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { AC_CONFIG_KEY, type AcConfigContext } from '@ace-comic/hooks'
import { AcKnob } from './index'

function makeConfig(
  overrides: Partial<{
    locale: 'zh-CN' | 'en-US'
    motion: 'full' | 'reduced' | 'none'
    mood: 'calm' | 'balanced' | 'comic'
  }> = {},
): AcConfigContext {
  return {
    theme: ref('light'),
    preset: ref('shonen'),
    motion: ref(overrides.motion ?? 'full'),
    mood: ref(overrides.mood ?? 'balanced'),
    dir: ref('ltr'),
    locale: ref(overrides.locale ?? 'zh-CN'),
    zIndexBase: ref(0),
    teleportTo: ref(undefined),
  }
}

describe('AcKnob', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('supports slider ARIA attributes and ArrowUp stepping', async () => {
    const wrapper = mount(AcKnob, { props: { modelValue: 30, step: 10, label: 'Volume' } })
    const dial = wrapper.find('[role="slider"]')
    expect(dial.attributes('aria-valuenow')).toBe('30')
    await dial.trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.emitted('update:modelValue')).toEqual([[40]])
  })

  it('renders zero rumble stamps on mount at 35% or 100% and shows quiet hint below 20%', () => {
    const mid = mount(AcKnob, { props: { modelValue: 35, sfx: 'auto' } })
    expect(mid.attributes('data-sfx-phase')).toBe('idle')
    expect(mid.find('.ac-knob__arc-sfx').exists()).toBe(false)
    expect(mid.find('.ac-knob__fx').exists()).toBe(false)
    expect(mid.find('.ac-knob__quiet').exists()).toBe(false)

    const max = mount(AcKnob, { props: { modelValue: 100, sfx: 'auto' } })
    expect(max.attributes('data-sfx-phase')).toBe('idle')
    expect(max.find('.ac-knob__arc-sfx').exists()).toBe(false)
    expect(max.find('.ac-knob__fx').exists()).toBe(false)

    const quiet = mount(AcKnob, { props: { modelValue: 10, sfx: 'auto' } })
    expect(quiet.find('.ac-knob__quiet').text()).toBe('静 ... ...')
    expect(quiet.find('.ac-knob__arc-sfx').exists()).toBe(false)

    const quietBool = mount(AcKnob, { props: { modelValue: 10, sfx: true } })
    expect(quietBool.find('.ac-knob__quiet').text()).toBe('静 ... ...')
  })

  it('triggers arc stamps on interaction and decays cleanly back to idle', async () => {
    vi.useFakeTimers()
    const wrapper = mount(AcKnob, { props: { modelValue: 60, step: 5, sfx: 'auto' } })
    const dial = wrapper.find('[role="slider"]')

    await dial.trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.attributes('data-sfx-phase')).toBe('trailing')
    const stamps = wrapper.findAll('.ac-knob__arc-item')
    expect(stamps.length).toBeGreaterThan(0)
    expect(wrapper.find('.ac-knob__arc-sfx').classes()).toContain('ac-fx-stage')
    expect(wrapper.find('.ac-knob__arc-sfx').classes()).toContain('is-trailing')
    expect(wrapper.find('.ac-knob__arc-ghost').exists()).toBe(true)

    vi.advanceTimersByTime(949)
    await nextTick()
    expect(wrapper.attributes('data-sfx-phase')).toBe('trailing')

    vi.advanceTimersByTime(1)
    await nextTick()
    expect(wrapper.attributes('data-sfx-phase')).toBe('idle')
    expect(wrapper.find('.ac-knob__arc-sfx').exists()).toBe(false)

    wrapper.unmount()
  })

  it('suppresses arc stamps under calm mood and reduced motion', async () => {
    const calm = mount(AcKnob, {
      props: { modelValue: 80, sfx: 'auto' },
      global: { provide: { [AC_CONFIG_KEY as symbol]: makeConfig({ mood: 'calm' }) } },
    })
    await calm.find('[role="slider"]').trigger('keydown', { key: 'ArrowUp' })
    expect(calm.attributes('data-sfx-phase')).toBe('idle')
    expect(calm.find('.ac-knob__arc-sfx').exists()).toBe(false)

    const reduced = mount(AcKnob, {
      props: { modelValue: 80, sfx: 'auto' },
      global: { provide: { [AC_CONFIG_KEY as symbol]: makeConfig({ motion: 'reduced' }) } },
    })
    await reduced.find('[role="slider"]').trigger('keydown', { key: 'ArrowUp' })
    expect(reduced.attributes('data-sfx-phase')).toBe('idle')
    expect(reduced.find('.ac-knob__arc-sfx').exists()).toBe(false)
  })

  it('tracks interacting -> trailing (1150ms) -> idle on pointer drag and cancel', async () => {
    vi.useFakeTimers()
    const wrapper = mount(AcKnob, { props: { modelValue: 60, sfx: 'auto' } })
    const dial = wrapper.find('[role="slider"]')

    await dial.trigger('pointerdown', { pointerId: 1, clientX: 40, clientY: 10 })
    expect(wrapper.attributes('data-sfx-phase')).toBe('interacting')
    expect(wrapper.find('.ac-knob__arc-sfx').classes()).not.toContain('is-trailing')

    await dial.trigger('pointerup', { pointerId: 1 })
    expect(wrapper.attributes('data-sfx-phase')).toBe('trailing')
    vi.advanceTimersByTime(1149)
    await nextTick()
    expect(wrapper.attributes('data-sfx-phase')).toBe('trailing')
    vi.advanceTimersByTime(1)
    await nextTick()
    expect(wrapper.attributes('data-sfx-phase')).toBe('idle')

    await dial.trigger('pointerdown', { pointerId: 2, clientX: 40, clientY: 10 })
    await dial.trigger('pointercancel', { pointerId: 2 })
    expect(wrapper.attributes('data-sfx-phase')).toBe('trailing')
    vi.advanceTimersByTime(1150)
    await nextTick()
    expect(wrapper.attributes('data-sfx-phase')).toBe('idle')

    wrapper.unmount()
  })

  it('clears pending decay timers on unmount and supports wheel decay', async () => {
    vi.useFakeTimers()
    const wrapper = mount(AcKnob, { props: { modelValue: 60, wheel: true, sfx: 'auto' } })
    await wrapper.find('[role="slider"]').trigger('wheel', { deltaY: -100 })
    expect(wrapper.attributes('data-sfx-phase')).toBe('trailing')
    expect(vi.getTimerCount()).toBeGreaterThan(0)
    wrapper.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
