import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcTextarea } from './index'

describe('AcTextarea', () => {
  it('renders native textarea with character counter', () => {
    const wrapper = mount(AcTextarea, {
      props: { modelValue: 'hi', maxlength: 10, showCount: true },
    })
    expect(wrapper.find('textarea').exists()).toBe(true)
    expect(wrapper.find('.ac-textarea__count').text()).toBe('2 / 10')
  })
})
