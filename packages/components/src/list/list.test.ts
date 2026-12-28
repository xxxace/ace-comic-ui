import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcList } from './index'

describe('AcList', () => {
  it('renders semantic list rows', () => {
    const wrapper = mount(AcList, {
      props: { items: [{ id: '1', title: 'Row 1', description: 'Desc' }] },
    })
    expect(wrapper.findAll('li')).toHaveLength(1)
    expect(wrapper.text()).toContain('Row 1')
  })
})
