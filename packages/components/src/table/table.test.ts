import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcTable } from './index'

describe('AcTable', () => {
  it('renders semantic table headers and rows', () => {
    const wrapper = mount(AcTable, {
      props: {
        columns: [{ key: 'name', label: 'Name' }],
        rows: [{ name: 'Hero' }],
      },
    })
    expect(wrapper.find('th').text()).toBe('Name')
    expect(wrapper.find('td').text()).toBe('Hero')
  })
})
