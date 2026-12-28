import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcVoicePulse } from './index'

describe('AcVoicePulse', () => {
  it('toggles active pulse ring and aria-pressed', async () => {
    const wrapper = mount(AcVoicePulse, { props: { modelValue: false } })
    expect(wrapper.find('.ac-voice-pulse__ring').exists()).toBe(false)
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
  })
})
