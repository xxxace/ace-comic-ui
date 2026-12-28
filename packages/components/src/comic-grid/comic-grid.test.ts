import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcComicGrid } from './index'

describe('AcComicGrid', () => {
  it('sets CSS variable column count', () => {
    const wrapper = mount(AcComicGrid, { props: { columns: 3 } })
    expect(wrapper.attributes('style')).toContain('--ac-comic-grid-cols: 3')
  })
})
