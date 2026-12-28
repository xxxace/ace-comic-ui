import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcSkeleton } from './index'

describe('AcSkeleton', () => {
  it('renders decorative aria-hidden skeleton block', () => {
    const wrapper = mount(AcSkeleton, { props: { shape: 'pill', width: '120px' } })
    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.classes()).toContain('ac-skeleton--pill')
  })
})
