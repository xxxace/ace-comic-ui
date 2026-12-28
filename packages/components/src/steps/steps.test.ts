import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcSteps } from './index'

describe('AcSteps', () => {
  it('marks done and active steps with aria-current', () => {
    const wrapper = mount(AcSteps, {
      props: { items: [{ title: 'A' }, { title: 'B' }, { title: 'C' }], current: 1 },
    })
    const items = wrapper.findAll('.ac-steps__item')
    expect(items[0]?.classes()).toContain('is-done')
    expect(items[1]?.attributes('aria-current')).toBe('step')
  })
})
