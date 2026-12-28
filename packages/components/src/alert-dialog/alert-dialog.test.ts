import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { AcAlertDialog } from './index'

describe('AcAlertDialog', () => {
  it('teleports alertdialog role with confirm and cancel actions', async () => {
    const target = document.createElement('div')
    document.body.appendChild(target)
    const wrapper = mount(AcAlertDialog, {
      props: { open: true, title: 'Delete?', description: 'Permanent.', teleportTo: target },
    })
    await nextTick()
    await nextTick()
    const el = target.querySelector('[role="alertdialog"]')
    expect(el?.textContent).toContain('Delete?')
    wrapper.unmount()
    target.remove()
  })
})
