import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcSelect } from './index'

describe('AcSelect', () => {
  it('renders combobox trigger with selected label', () => {
    const wrapper = mount(AcSelect, {
      props: {
        modelValue: 'fresh',
        options: [
          { label: '最新鲜', value: 'fresh' },
          { label: '最高人气', value: 'popular' },
        ],
      },
    })
    const trigger = wrapper.find('button[role="combobox"]')
    expect(trigger.exists()).toBe(true)
    expect(trigger.text()).toContain('最新鲜')
  })
})
