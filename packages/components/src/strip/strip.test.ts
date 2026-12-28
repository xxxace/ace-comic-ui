import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcStrip } from './index'

describe('AcStrip', () => {
  it('applies direction and gap modifiers', () => {
    const wrapper = mount(AcStrip, { props: { direction: 'horizontal', gap: 'sm' } })
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['ac-strip', 'ac-strip--horizontal', 'ac-strip--gap-sm']),
    )
  })
})
