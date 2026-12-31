import { ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AC_CONFIG_KEY, type AcConfigContext } from '@ace-comic/hooks'
import { AcSwitch } from './index'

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

describe('AcSwitch', () => {
  it('toggles state and connects label to switch button', async () => {
    const wrapper = mount(AcSwitch, {
      props: { modelValue: false, label: 'Notify' },
    })

    const btn = wrapper.find('button[role="switch"]')
    expect(btn.attributes('data-state')).toBe('unchecked')
    expect(wrapper.find('label').attributes('for')).toBe(btn.attributes('id'))
    await btn.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
    expect(wrapper.findAll('.ac-switch__ticks polygon')).toHaveLength(4)
    expect(wrapper.find('.ac-switch__sfx').exists()).toBe(false)
  })

  it('supports localized and custom sfx stamps and honors reduced motion', async () => {
    const zh = mount(AcSwitch, { props: { modelValue: false, sfx: 'auto' } })
    await zh.find('button[role="switch"]').trigger('click')
    expect(zh.find('.ac-switch__sfx').text()).toBe('啪!')
    expect(zh.find('.ac-switch__fx').classes()).toContain('is-end')

    const en = mount(AcSwitch, {
      props: { modelValue: true, sfx: 'auto' },
      global: { provide: { [AC_CONFIG_KEY as symbol]: makeConfig({ locale: 'en-US' }) } },
    })
    await en.find('button[role="switch"]').trigger('click')
    expect(en.find('.ac-switch__sfx').text()).toBe('SNAP!')
    expect(en.find('.ac-switch__fx').classes()).toContain('is-start')

    const reduced = mount(AcSwitch, {
      props: { modelValue: false, sfx: 'auto' },
      global: { provide: { [AC_CONFIG_KEY as symbol]: makeConfig({ motion: 'reduced' }) } },
    })
    await reduced.find('button[role="switch"]').trigger('click')
    expect(reduced.find('.ac-switch__fx').exists()).toBe(false)
    expect(reduced.find('.ac-switch__sfx').exists()).toBe(false)
  })
})
