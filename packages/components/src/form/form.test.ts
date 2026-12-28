import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcForm } from './index'

describe('AcForm', () => {
  it('renders native form with novalidate default and emits submit', async () => {
    const wrapper = mount(AcForm, { slots: { default: () => 'Fields' } })
    expect(wrapper.element.tagName).toBe('FORM')
    expect(wrapper.attributes('novalidate')).toBeDefined()
    await wrapper.trigger('submit')
    expect(wrapper.emitted('submit')).toHaveLength(1)
  })
})
