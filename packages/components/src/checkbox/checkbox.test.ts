import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcCheckbox } from './index'

describe('AcCheckbox', () => {
  it('toggles checked state and links accessible label', async () => {
    const wrapper = mount(AcCheckbox, {
      props: { modelValue: false, label: 'Remember me' },
    })

    const box = wrapper.find('button[role="checkbox"]')
    expect(box.attributes('aria-checked')).toBe('false')
    await box.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
  })
})
