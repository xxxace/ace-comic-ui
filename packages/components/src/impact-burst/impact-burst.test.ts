import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import { AcConfigProvider } from '../config-provider'
import { AcImpactBurst } from './index'

describe('AcImpactBurst (v3 7-state lifecycle)', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('fires hero burst lifecycle on click without fabricating SFX text', async () => {
    vi.useFakeTimers()
    const wrapper = mount(AcImpactBurst, {
      props: { tone: 'impact' },
      slots: { default: () => '<button type="button">Hit</button>' },
    })

    expect(wrapper.attributes('data-motion-phase')).toBe('idle')
    expect(wrapper.find('.ac-impact-burst__stage').exists()).toBe(false)

    await wrapper.trigger('click')
    expect(wrapper.emitted('burst')).toEqual([[1]])
    expect(wrapper.attributes('data-motion-phase')).toBe('hold')
    expect(wrapper.find('.ac-impact-burst__stage').exists()).toBe(true)
    expect(wrapper.find('.ac-impact-burst__front').exists()).toBe(true)
    expect(wrapper.find('.ac-impact-burst__sfx').exists()).toBe(false)
    expect(wrapper.find('.ac-fx-flash').exists()).toBe(false)

    // Advance past 600ms (rays retracted -> cloud solo hold)
    vi.advanceTimersByTime(620)
    await nextTick()
    expect(wrapper.attributes('data-motion-phase')).toBe('dissipate')
    expect(wrapper.attributes('data-motion-substage')).toBe('cloud-hold')

    // Advance into 867-1000ms (cloud circle decomposition crossfade)
    vi.advanceTimersByTime(280)
    await nextTick()
    expect(wrapper.attributes('data-motion-substage')).toBe('morph')

    // Finish full 1333ms timeline -> clean settle
    vi.advanceTimersByTime(460)
    await nextTick()
    expect(wrapper.attributes('data-motion-phase')).toBe('settled')
    expect(wrapper.find('.ac-impact-burst__stage').exists()).toBe(false)
  })

  it('renders explicit SFX text with two-stage greyout twin and slash notch when passed', async () => {
    vi.useFakeTimers()
    const wrapper = mount(AcImpactBurst, {
      props: { sfx: '咚!!', tone: 'primary', slash: true, droplets: true },
      slots: { default: () => 'Go' },
    })

    await wrapper.trigger('click')
    expect(wrapper.find('.ac-onomatopoeia__live').text()).toBe('咚!!')
    expect(wrapper.find('.ac-onomatopoeia__muted-twin').exists()).toBe(true)
    expect(wrapper.find('.ac-onomatopoeia__slash').exists()).toBe(true)
    expect(wrapper.findAll('.ac-onomatopoeia__drop').length).toBe(4)
  })

  it('handles rapid 10x click interruption cleanly without stacking stages', async () => {
    vi.useFakeTimers()
    const wrapper = mount(AcImpactBurst, {
      props: { tone: 'impact', sfx: 'BOOM!' },
      slots: { default: () => 'Go' },
    })

    for (let i = 0; i < 10; i += 1) {
      await wrapper.trigger('click')
      vi.advanceTimersByTime(40)
    }

    expect(wrapper.emitted('burst')?.length).toBe(10)
    expect(wrapper.findAll('.ac-impact-burst__stage').length).toBe(1)
    expect(wrapper.findAll('.ac-impact-burst__front').length).toBe(1)
    // Multi-letter Latin SFX auto-suppresses slash notch so counters never collapse
    expect(wrapper.find('.ac-onomatopoeia__slash').exists()).toBe(false)

    vi.advanceTimersByTime(1400)
    await nextTick()
    expect(wrapper.attributes('data-motion-phase')).toBe('settled')
    expect(wrapper.find('.ac-impact-burst__stage').exists()).toBe(false)
  })

  it('skips FX stage and settles immediately under AcConfigProvider motion="none"', async () => {
    const Harness = defineComponent({
      setup() {
        return () =>
          h(
            AcConfigProvider,
            { motion: 'none', locale: 'en-US' },
            {
              default: () =>
                h(
                  AcImpactBurst,
                  { impactFrame: true, sfx: 'BOOM!' },
                  { default: () => h('button', { type: 'button' }, 'Hit') },
                ),
            },
          )
      },
    })

    const wrapper = mount(Harness)
    await wrapper.find('.ac-impact-burst').trigger('click')
    expect(wrapper.find('.ac-impact-burst').attributes('data-motion-phase')).toBe('settled')
    expect(wrapper.find('.ac-impact-burst__stage').exists()).toBe(false)
    expect(wrapper.find('.ac-fx-flash').exists()).toBe(false)
  })

  it('does not trigger when disabled and cleans timers on unmount', async () => {
    vi.useFakeTimers()
    const wrapper = mount(AcImpactBurst, {
      props: { disabled: true },
      slots: { default: () => 'Off' },
    })

    await wrapper.trigger('click')
    expect(wrapper.emitted('burst')).toBeUndefined()
    expect(wrapper.find('.ac-impact-burst__stage').exists()).toBe(false)

    const activeWrapper = mount(AcImpactBurst, {
      slots: { default: () => 'On' },
    })
    await activeWrapper.trigger('click')
    expect(activeWrapper.find('.ac-impact-burst__stage').exists()).toBe(true)
    activeWrapper.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
