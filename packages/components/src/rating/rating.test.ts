import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcRating } from './index'

describe('AcRating', () => {
  it('renders stars and updates value on click', async () => {
    const wrapper = mount(AcRating, { props: { modelValue: 2, max: 5 } })
    const stars = wrapper.findAll('button[role="radio"]')
    expect(stars).toHaveLength(5)
    expect(stars[1]?.classes()).toContain('is-filled')
    expect(stars[3]?.classes()).not.toContain('is-filled')
    await stars[3]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[4]])
  })
})
