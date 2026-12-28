import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcSwitch } from './index'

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
  })
})
