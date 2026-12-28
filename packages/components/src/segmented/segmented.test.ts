import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcSegmented } from './index'

describe('AcSegmented', () => {
  it('switches active pill segment on click', async () => {
    const wrapper = mount(AcSegmented, {
      props: {
        modelValue: 'day',
        options: [
          { label: '日', value: 'day' },
          { label: '周', value: 'week' },
        ],
      },
    })
    const items = wrapper.findAll('.ac-segmented__item')
    expect(items[0]?.attributes('data-state')).toBe('on')
    await items[1]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['week']])
  })
})
