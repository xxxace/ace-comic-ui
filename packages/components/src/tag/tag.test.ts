import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcTag } from './index'

describe('AcTag', () => {
  it('renders tag label and emits close when close button clicked', async () => {
    const wrapper = mount(AcTag, {
      props: { tone: 'primary', closable: true, closeLabel: 'Remove' },
      slots: { default: () => 'PNG' },
    })

    expect(wrapper.text()).toContain('PNG')
    const btn = wrapper.find('.ac-tag__close')
    expect(btn.attributes('aria-label')).toBe('Remove')
    await btn.trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
})
