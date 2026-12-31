import { ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AC_CONFIG_KEY, type AcConfigContext } from '@ace-comic/hooks'
import { AcSpinner } from './index'

function makeConfig(locale: 'zh-CN' | 'en-US'): AcConfigContext {
  return {
    theme: ref('light'),
    preset: ref('shonen'),
    motion: ref('full'),
    dir: ref('ltr'),
    locale: ref(locale),
    zIndexBase: ref(0),
    teleportTo: ref(undefined),
  }
}

describe('AcSpinner', () => {
  it('renders status role and label', () => {
    const wrapper = mount(AcSpinner, { props: { size: 'lg', label: 'Loading...' } })
    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.find('.ac-spinner__label').text()).toBe('Loading...')
  })

  it('defaults to language-neutral speed arcs without orbit stamps', () => {
    const wrapper = mount(AcSpinner, { props: { size: 'lg' } })
    expect(wrapper.find('.ac-spinner__speed-arcs').exists()).toBe(true)
    expect(wrapper.find('.ac-spinner__orbit').exists()).toBe(false)
    expect(wrapper.find('.ac-fx-vessel').attributes('style')).toContain('84px')
  })

  it('renders 4 upright-counter-rotated orbit stamps and echoes when orbitText is set', () => {
    const wrapper = mount(AcSpinner, { props: { size: 'lg', orbitText: '转' } })
    const glyphs = wrapper.findAll('.ac-spinner__orbit-glyph')
    const echoes = wrapper.findAll('.ac-spinner__orbit-echo')
    expect(glyphs).toHaveLength(4)
    expect(echoes).toHaveLength(4)
    expect(glyphs[0]?.text()).toContain('转')
  })

  it('hides orbit stamps and outer speed arcs on sm size', () => {
    const wrapper = mount(AcSpinner, { props: { size: 'sm', orbitText: '转' } })
    expect(wrapper.find('.ac-spinner__speed-arcs').exists()).toBe(false)
    expect(wrapper.find('.ac-spinner__orbit').exists()).toBe(false)
  })

  it('resolves locale sfx.spin when orbitText="auto"', () => {
    const zh = mount(AcSpinner, { props: { size: 'md', orbitText: 'auto' } })
    expect(zh.findAll('.ac-spinner__orbit-glyph')[0]?.text()).toContain('转──')

    const en = mount(AcSpinner, {
      props: { size: 'md', orbitText: 'auto' },
      global: { provide: { [AC_CONFIG_KEY as symbol]: makeConfig('en-US') } },
    })
    expect(en.findAll('.ac-spinner__orbit-glyph')[0]?.text()).toContain('SPIN')
  })
})
