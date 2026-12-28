import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcUpload } from './index'

describe('AcUpload', () => {
  it('renders accessible dropzone button and hidden file input', () => {
    const wrapper = mount(AcUpload, { props: { accept: '.png' } })
    expect(wrapper.attributes('role')).toBe('button')
    expect(wrapper.attributes('tabindex')).toBe('0')
    expect(wrapper.find('input[type="file"]').attributes('accept')).toBe('.png')
  })
})
