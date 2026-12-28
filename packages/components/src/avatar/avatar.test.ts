import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcAvatar } from './index'

describe('AcAvatar', () => {
  it('renders fallback text when no image src provided', () => {
    const wrapper = mount(AcAvatar, { props: { fallback: 'Hero', shape: 'rounded' } })
    expect(wrapper.classes()).toContain('ac-avatar--rounded')
    expect(wrapper.text()).toBe('Hero')
  })
})
