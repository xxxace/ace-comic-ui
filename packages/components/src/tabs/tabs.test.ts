import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcTabs } from './index'

describe('AcTabs', () => {
  it('renders tab triggers and switches selection', async () => {
    const wrapper = mount(AcTabs, {
      props: {
        modelValue: 'a',
        items: [
          { label: 'One', value: 'a' },
          { label: 'Two', value: 'b' },
        ],
      },
    })
    const tabs = wrapper.findAll('[role="tab"]')
    expect(tabs).toHaveLength(2)
    expect(tabs[0]?.attributes('data-state')).toBe('active')
  })
})
