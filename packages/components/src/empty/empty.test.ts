import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcEmpty } from './index'

describe('AcEmpty', () => {
  it('renders title, description, and action slot', () => {
    const wrapper = mount(AcEmpty, {
      props: { title: 'No items', description: 'Try again' },
      slots: { action: () => 'Retry' },
    })
    expect(wrapper.text()).toContain('No items')
    expect(wrapper.text()).toContain('Retry')
  })
})
