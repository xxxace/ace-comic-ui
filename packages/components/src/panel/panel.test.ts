import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcPanel } from './index'

describe('AcPanel', () => {
  it('renders semantic tag, halftone modifier, and merges pt/fallthrough attrs', () => {
    const wrapper = mount(AcPanel, {
      props: {
        as: 'section',
        variant: 'impact',
        halftone: 'corner',
        tilt: 'left',
        pt: { root: { class: 'pt-panel' }, body: { class: 'pt-body' } },
      },
      attrs: { class: 'ext-panel' },
      slots: { default: () => 'Manga panel' },
    })

    expect(wrapper.element.tagName).toBe('SECTION')
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        'ac-panel',
        'ac-panel--impact',
        'ac-panel--halftone-corner',
        'ac-panel--tilt-left',
        'pt-panel',
        'ext-panel',
      ]),
    )
    expect(wrapper.find('.ac-panel__body.pt-body').text()).toBe('Manga panel')
  })

  it('supports borderless and flat states', () => {
    const wrapper = mount(AcPanel, {
      props: { bordered: false, variant: 'flat' },
    })
    expect(wrapper.classes()).toContain('is-borderless')
    expect(wrapper.classes()).toContain('ac-panel--flat')
  })
})
