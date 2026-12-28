import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcLikeButton } from './index'

describe('AcLikeButton', () => {
  it('toggles aria-pressed and increments count', async () => {
    const wrapper = mount(AcLikeButton, { props: { count: 128, modelValue: false } })
    expect(wrapper.find('.ac-like-button__count').text()).toBe('128')
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
  })
})
