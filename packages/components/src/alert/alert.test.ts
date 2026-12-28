import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcAlert } from './index'

describe('AcAlert', () => {
  it('uses role="alert" for danger tone and dismisses cleanly', async () => {
    const wrapper = mount(AcAlert, {
      props: { tone: 'danger', title: 'Oops', closable: true },
    })
    expect(wrapper.attributes('role')).toBe('alert')
    await wrapper.find('.ac-alert__close').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
    expect(wrapper.find('.ac-alert').exists()).toBe(false)
  })
})
