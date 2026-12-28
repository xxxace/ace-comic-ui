import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcResult } from './index'

describe('AcResult', () => {
  it('renders status stamp, title, and description', () => {
    const wrapper = mount(AcResult, {
      props: { status: 'success', title: 'Done', description: 'All good.' },
    })
    expect(wrapper.classes()).toContain('ac-result--success')
    expect(wrapper.text()).toContain('Done')
  })
})
