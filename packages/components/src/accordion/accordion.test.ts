import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcAccordion } from './index'

describe('AcAccordion', () => {
  it('renders accordion triggers and expands item on click', async () => {
    const wrapper = mount(AcAccordion, {
      props: { items: [{ value: 'a', title: 'Q1', content: 'A1' }] },
    })
    const trigger = wrapper.find('.ac-accordion__trigger')
    expect(trigger.attributes('data-state')).toBe('closed')
    await trigger.trigger('click')
    expect(trigger.attributes('data-state')).toBe('open')
  })
})
