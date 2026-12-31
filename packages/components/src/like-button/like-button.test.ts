import { ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AC_CONFIG_KEY, type AcConfigContext } from '@ace-comic/hooks'
import { AcLikeButton } from './index'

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

describe('AcLikeButton', () => {
  it('toggles aria-pressed and increments count', async () => {
    const wrapper = mount(AcLikeButton, { props: { count: 128, modelValue: false } })
    expect(wrapper.find('.ac-like-button__count').text()).toBe('128')
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
    expect(wrapper.findAll('.ac-like-button__sparks polygon')).toHaveLength(6)
    expect(wrapper.find('.ac-like-button__sfx').exists()).toBe(false)
  })

  it('renders localized and custom sfx stickers when enabled and skips fx on reduced motion', async () => {
    const zh = mount(AcLikeButton, { props: { modelValue: false, sfx: 'auto' } })
    await zh.trigger('click')
    expect(zh.find('.ac-like-button__sfx').text()).toBe('咚!')

    const en = mount(AcLikeButton, {
      props: { modelValue: false, sfx: 'auto' },
      global: { provide: { [AC_CONFIG_KEY as symbol]: makeConfig({ locale: 'en-US' }) } },
    })
    await en.trigger('click')
    expect(en.find('.ac-like-button__sfx').text()).toBe('POP!')

    const custom = mount(AcLikeButton, { props: { modelValue: false, sfx: 'ZING!' } })
    await custom.trigger('click')
    expect(custom.find('.ac-like-button__sfx').text()).toBe('ZING!')

    const reduced = mount(AcLikeButton, {
      props: { modelValue: false, sfx: 'auto' },
      global: { provide: { [AC_CONFIG_KEY as symbol]: makeConfig({ motion: 'reduced' }) } },
    })
    await reduced.trigger('click')
    expect(reduced.find('.ac-like-button__fx').exists()).toBe(false)
    expect(reduced.find('.ac-like-button__sfx').exists()).toBe(false)
  })
})
