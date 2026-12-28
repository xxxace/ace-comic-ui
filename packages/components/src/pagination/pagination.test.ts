import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcPagination } from './index'

describe('AcPagination', () => {
  it('renders page buttons and marks current page', () => {
    const wrapper = mount(AcPagination, {
      props: { total: 30, itemsPerPage: 10, page: 2 },
    })
    expect(wrapper.find('[data-selected]').text()).toBe('2')
  })
})
