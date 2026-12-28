import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcSlideConfirm } from './index'

describe('AcSlideConfirm', () => {
  it('supports keyboard confirmation alternative', async () => {
    const wrapper = mount(AcSlideConfirm)
    await wrapper.find('button').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('confirm')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
  })
})
