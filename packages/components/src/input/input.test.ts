import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { FORM_FIELD_KEY } from '@ace-comic/hooks'
import { AcInput } from './index'

describe('AcInput', () => {
  it('supports v-model, clearable button, and inherits useFormField ARIA context', async () => {
    const wrapper = mount(AcInput, {
      props: { modelValue: 'hello', clearable: true },
      global: {
        provide: {
          [FORM_FIELD_KEY]: {
            id: 'field-1',
            name: 'cmd',
            invalid: true,
            describedBy: 'err-1',
          },
        },
      },
    })

    const input = wrapper.find('input')
    expect(input.attributes('id')).toBe('field-1')
    expect(input.attributes('name')).toBe('cmd')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')).toBe('err-1')
    expect(wrapper.classes()).toContain('is-invalid')

    await wrapper.find('.ac-input__clear').trigger('click')
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')).toEqual([['']])
  })
})
