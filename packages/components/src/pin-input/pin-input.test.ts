import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcPinInput } from './index'

describe('AcPinInput', () => {
  it('renders exact number of visible PIN input slots', () => {
    const wrapper = mount(AcPinInput, { props: { length: 4 } })
    expect(wrapper.findAll('.ac-pin-input__slot')).toHaveLength(4)
  })
})
