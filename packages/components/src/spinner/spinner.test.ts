import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcSpinner } from './index'

describe('AcSpinner', () => {
  it('renders status role and label', () => {
    const wrapper = mount(AcSpinner, { props: { size: 'lg', label: 'Loading...' } })
    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.find('.ac-spinner__label').text()).toBe('Loading...')
  })
})
