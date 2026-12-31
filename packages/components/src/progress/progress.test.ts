import { ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AC_CONFIG_KEY, type AcConfigContext } from '@ace-comic/hooks'
import { AcProgress } from './index'

function makeConfig(
  overrides: Partial<{ locale: 'zh-CN' | 'en-US'; motion: 'full' | 'reduced' | 'none' }> = {},
): AcConfigContext {
  return {
    theme: ref('light'),
    preset: ref('shonen'),
    motion: ref(overrides.motion ?? 'full'),
    dir: ref('ltr'),
    locale: ref(overrides.locale ?? 'zh-CN'),
    zIndexBase: ref(0),
    teleportTo: ref(undefined),
  }
}

describe('AcProgress', () => {
  it('exposes progressbar ARIA value and percentage readout', () => {
    const wrapper = mount(AcProgress, {
      props: { value: 37, max: 100, showValue: true, striped: true, tone: 'impact' },
    })
    const bar = wrapper.find('[role="progressbar"]')
    expect(bar.attributes('aria-valuenow')).toBe('37')
    expect(wrapper.classes()).toContain('is-striped')
    expect(wrapper.find('.ac-progress__meta').text()).toBe('37%')
  })

  it('triggers end-cap impact ticks and localized sfx on crossing 100%', async () => {
    const zh = mount(AcProgress, { props: { value: 80, max: 100, sfx: 'auto' } })
    expect(zh.find('.ac-progress__fx').exists()).toBe(false)
    await zh.setProps({ value: 100 })
    expect(zh.findAll('.ac-progress__ticks polygon')).toHaveLength(3)
    expect(zh.find('.ac-progress__sfx').text()).toBe('满格!!')
    await zh.setProps({ value: 40 })
    expect(zh.find('.ac-progress__fx').exists()).toBe(false)

    const en = mount(AcProgress, {
      props: { value: 90, max: 100, sfx: 'auto' },
      global: { provide: { [AC_CONFIG_KEY as symbol]: makeConfig({ locale: 'en-US' }) } },
    })
    await en.setProps({ value: 100 })
    expect(en.find('.ac-progress__sfx').text()).toBe('FULL!!')

    const reduced = mount(AcProgress, {
      props: { value: 90, max: 100, sfx: 'auto' },
      global: { provide: { [AC_CONFIG_KEY as symbol]: makeConfig({ motion: 'reduced' }) } },
    })
    await reduced.setProps({ value: 100 })
    expect(reduced.find('.ac-progress__fx').exists()).toBe(false)
    expect(reduced.find('.ac-progress__sfx').exists()).toBe(false)
  })
})
