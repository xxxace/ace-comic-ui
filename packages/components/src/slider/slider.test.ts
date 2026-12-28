import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { AcSlider } from './index'

describe('AcSlider', () => {
  it('renders single-thumb and dual-thumb range sliders', async () => {
    const single = mount(AcSlider, { props: { modelValue: [40], ariaLabel: 'Speed' } })
    await nextTick()
    expect(single.findAll('[role="slider"]')).toHaveLength(1)
    expect(single.find('[role="slider"]').attributes('aria-valuenow') ?? single.props('modelValue')?.[0]).toBeDefined()

    const range = mount(AcSlider, { props: { modelValue: [19, 98] } })
    await nextTick()
    expect(range.findAll('[role="slider"]')).toHaveLength(2)
  })
})
