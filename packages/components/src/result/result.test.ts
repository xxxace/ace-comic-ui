import { nextTick, ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AC_CONFIG_KEY, type AcConfigContext } from '@ace-comic/hooks'
import { AcResult } from './index'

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

describe('AcResult', () => {
  it('renders status stamp, title, and description', () => {
    const wrapper = mount(AcResult, {
      props: { status: 'success', title: 'Done', description: 'All good.' },
    })
    expect(wrapper.classes()).toContain('ac-result--success')
    expect(wrapper.text()).toContain('Done')
    expect(wrapper.find('.ac-result__echo-ring').exists()).toBe(false)
  })

  it('renders braking echo ring, debris, and hero SFX with sfx="auto"', async () => {
    const zh = mount(AcResult, {
      props: { status: 'success', title: '已完成', fx: 'hero', sfx: 'auto' },
    })
    await nextTick()
    expect(zh.find('.ac-result__fx').exists()).toBe(true)
    expect(zh.find('.ac-result__echo-ring').exists()).toBe(true)
    expect(zh.find('.ac-result__sfx').text()).toContain('完成!!')

    const en = mount(AcResult, {
      props: { status: 'success', title: 'Done', fx: 'hero', sfx: true },
      global: { provide: { [AC_CONFIG_KEY as symbol]: makeConfig({ locale: 'en-US' }) } },
    })
    await nextTick()
    expect(en.find('.ac-result__sfx').text()).toContain('DONE!!')
  })

  it('skips hero FX stage, echo ring, and SFX under reduced motion', async () => {
    const wrapper = mount(AcResult, {
      props: { status: 'success', title: 'Done', fx: 'hero', sfx: 'auto' },
      global: { provide: { [AC_CONFIG_KEY as symbol]: makeConfig({ motion: 'reduced' }) } },
    })
    await nextTick()
    expect(wrapper.find('.ac-result__fx').exists()).toBe(false)
    expect(wrapper.find('.ac-result__echo-ring').exists()).toBe(false)
    expect(wrapper.find('.ac-result__sfx').exists()).toBe(false)
  })
})
