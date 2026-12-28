import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { AcInput } from '../input'
import { AcField } from './index'

describe('AcField', () => {
  it('provides FORM_FIELD_KEY and links label, input, and error alert', () => {
    const wrapper = mount(AcField, {
      props: { label: 'Title', error: 'Required', required: true },
      slots: { default: () => h(AcInput, { modelValue: '' }) },
    })

    const input = wrapper.find('input')
    const label = wrapper.find('label')
    const err = wrapper.find('[role="alert"]')
    expect(label.attributes('for')).toBe(input.attributes('id'))
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')).toBe(err.attributes('id'))
    expect(err.text()).toBe('Required')
  })
})
