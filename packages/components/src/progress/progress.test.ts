import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcProgress } from './index'

describe('AcProgress', () => {
  it('exposes progressbar ARIA value and percentage readout', () => {
    const wrapper = mount(AcProgress, {
      props: { value: 37, max: 100, showValue: true, striped: true, tone: 'impact' },
    })
    const bar = wrapper.find('[role="progressbar"]')
    expect(bar.attributes('aria-valuenow')).toBe('37')
    expect(wrapper.classes()).toContain('is-striped')
    expect(wrapper.find('.ac-progress__meta').text()).toBe('37%')
  })
})
