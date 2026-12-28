import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { AcTooltip } from './index'

describe('AcTooltip', () => {
  it('mounts shorthand wrapper around an element trigger cleanly', () => {
    const wrapper = mount(AcTooltip, {
      props: { content: 'Hint', tone: 'primary' },
      slots: { default: () => h('button', { type: 'button', id: 'tip-btn' }, 'Hover') },
    })
    expect(wrapper.find('#tip-btn').exists()).toBe(true)
    wrapper.unmount()
  })
})
