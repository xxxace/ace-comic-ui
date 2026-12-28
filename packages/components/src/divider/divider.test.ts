import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcDivider } from './index'

describe('AcDivider', () => {
  it('renders accessible separator with optional label', () => {
    const wrapper = mount(AcDivider, {
      props: { variant: 'dashed', label: 'Chapter 1' },
    })
    expect(wrapper.attributes('role')).toBe('separator')
    expect(wrapper.attributes('aria-orientation')).toBe('horizontal')
    expect(wrapper.classes()).toContain('has-label')
    expect(wrapper.find('.ac-divider__label').text()).toBe('Chapter 1')
  })
})
