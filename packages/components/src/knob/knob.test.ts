import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcKnob } from './index'

describe('AcKnob', () => {
  it('supports slider ARIA attributes and ArrowUp stepping', async () => {
    const wrapper = mount(AcKnob, { props: { modelValue: 30, step: 10, label: 'Volume' } })
    const dial = wrapper.find('[role="slider"]')
    expect(dial.attributes('aria-valuenow')).toBe('30')
    await dial.trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.emitted('update:modelValue')).toEqual([[40]])
  })
})
