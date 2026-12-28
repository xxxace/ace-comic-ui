import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcCountdown } from './index'

describe('AcCountdown', () => {
  it('formats initial seconds and supports +10s and reset', async () => {
    const wrapper = mount(AcCountdown, { props: { initialSeconds: 12 } })
    expect(wrapper.find('.ac-countdown__time').text()).toBe('0:12')
    await wrapper.findAll('button')[1]?.trigger('click')
    expect(wrapper.find('.ac-countdown__time').text()).toBe('0:22')
    await wrapper.findAll('button')[2]?.trigger('click')
    expect(wrapper.find('.ac-countdown__time').text()).toBe('0:12')
  })
})
