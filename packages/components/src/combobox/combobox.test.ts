import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcCombobox } from './index'

describe('AcCombobox', () => {
  it('renders searchable input and toggle trigger', () => {
    const wrapper = mount(AcCombobox, {
      props: {
        options: [{ label: 'Shonen', value: 'shonen' }],
        placeholder: 'Pick genre',
      },
    })
    expect(wrapper.find('input').attributes('placeholder')).toBe('Pick genre')
    expect(wrapper.find('.ac-combobox__trigger').exists()).toBe(true)
  })
})
