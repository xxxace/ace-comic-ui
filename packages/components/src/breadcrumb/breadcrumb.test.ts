import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcBreadcrumb } from './index'

describe('AcBreadcrumb', () => {
  it('marks last breadcrumb item with aria-current="page"', () => {
    const wrapper = mount(AcBreadcrumb, {
      props: { items: [{ label: 'Home', href: '/' }, { label: 'Episode 1' }] },
    })
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Breadcrumb')
    expect(wrapper.find('[aria-current="page"]').text()).toBe('Episode 1')
  })
})
