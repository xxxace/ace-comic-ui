import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { useAcConfig, useNamespace } from '@ace-comic/hooks'
import { AcConfigProvider } from './index'

describe('AcConfigProvider', () => {
  it('renders data attributes and forwards attrs to root element', () => {
    const wrapper = mount(AcConfigProvider, {
      props: { theme: 'dark', preset: 'pop', motion: 'reduced' },
      attrs: { id: 'app-root', 'data-testid': 'provider' },
      slots: { default: () => 'content' },
    })

    expect(wrapper.attributes('id')).toBe('app-root')
    expect(wrapper.attributes('data-testid')).toBe('provider')
    expect(wrapper.attributes('data-theme')).toBe('dark')
    expect(wrapper.attributes('data-ac-preset')).toBe('pop')
    expect(wrapper.attributes('data-ac-motion')).toBe('reduced')
    expect(wrapper.text()).toBe('content')
  })

  it('provides reactive config context to descendants', () => {
    const Probe = defineComponent({
      setup() {
        const cfg = useAcConfig()
        return () => h('span', `${cfg?.theme.value}|${cfg?.preset.value}|${cfg?.zIndexBase.value}`)
      },
    })

    const wrapper = mount(AcConfigProvider, {
      props: { theme: 'dark', preset: 'ink', zIndexBase: 2000 },
      slots: { default: () => h(Probe) },
    })

    expect(wrapper.find('span').text()).toBe('dark|ink|2000')
  })

  it('generates consistent BEM names', () => {
    const ns = useNamespace('config-provider')
    expect(ns.b()).toBe('ac-config-provider')
    expect(ns.m('dark')).toBe('ac-config-provider--dark')
  })
})
