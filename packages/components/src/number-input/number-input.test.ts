import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { AcNumberInput } from './index'

describe('AcNumberInput', () => {
  it('increments value via ArrowUp keyboard navigation', async () => {
    const wrapper = mount(AcNumberInput, { props: { modelValue: 3, min: 0, max: 10 } })
    const input = wrapper.find('input')
    expect(input.element.value).toBe('3')
    await input.trigger('keydown', { key: 'ArrowUp' })
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toEqual([[4]])
  })
})
