import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { AcCommand } from './index'

describe('AcCommand', () => {
  it('filters items and emits select on click', async () => {
    const target = document.createElement('div')
    document.body.appendChild(target)
    const wrapper = mount(AcCommand, {
      props: {
        open: true,
        items: [
          { id: 'a', label: 'Alpha' },
          { id: 'b', label: 'Beta' },
        ],
        teleportTo: target,
      },
    })
    await nextTick()
    await nextTick()
    const input = target.querySelector('input') as HTMLInputElement
    input.value = 'bet'
    input.dispatchEvent(new Event('input'))
    await nextTick()
    const items = target.querySelectorAll('.ac-command__item')
    expect(items).toHaveLength(1)
    ;(items[0] as HTMLButtonElement).click()
    await nextTick()
    expect(wrapper.emitted('select')?.[0]?.[0]).toEqual({ id: 'b', label: 'Beta' })
    wrapper.unmount()
    target.remove()
  })
})
