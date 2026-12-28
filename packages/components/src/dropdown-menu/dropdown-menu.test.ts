import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { AcDropdownMenu } from './index'

describe('AcDropdownMenu', () => {
  it('mounts trigger button cleanly', () => {
    const wrapper = mount(AcDropdownMenu, {
      props: { items: [{ label: 'Edit', value: 'edit' }] },
      slots: { default: () => h('button', { type: 'button', id: 'menu-btn' }, 'Menu') },
    })
    expect(wrapper.find('#menu-btn').exists()).toBe(true)
  })
})
