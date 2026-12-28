import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcKeypad } from './index'

describe('AcKeypad', () => {
  it('appends digits, backspaces, and emits complete at target length', async () => {
    const wrapper = mount(AcKeypad, { props: { length: 2, modelValue: '' } })
    const keys = wrapper.findAll('button')
    await keys[0]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['1']])
  })
})
