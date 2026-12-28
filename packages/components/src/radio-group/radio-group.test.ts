import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcRadioGroup } from './index'

describe('AcRadioGroup', () => {
  it('renders options shorthand and emits selected value', async () => {
    const wrapper = mount(AcRadioGroup, {
      props: {
        modelValue: 'a',
        options: [
          { label: 'Alpha', value: 'a' },
          { label: 'Beta', value: 'b' },
        ],
      },
    })

    const radios = wrapper.findAll('button[role="radio"]')
    expect(radios).toHaveLength(2)
    expect(radios[0]?.attributes('aria-checked')).toBe('true')
    await radios[1]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['b']])
  })
})
