import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import axe from 'axe-core'
import '../../../tokens/dist/tokens.css'
import '../../../tokens/dist/reset.css'
import '../config-provider/config-provider.css'
import '../button/button.css'
import '../panel/panel.css'
import '../speech-bubble/speech-bubble.css'
import './dialog.css'
import { AcButton } from '../button'
import { AcConfigProvider } from '../config-provider'
import { AcPanel } from '../panel'
import { AcSpeechBubble } from '../speech-bubble'
import { AcDialog } from './index'

async function flush(ms = 340) {
  await nextTick()
  await new Promise((resolve) => setTimeout(resolve, ms))
}

describe('AcDialog & vertical slice (Browser + axe-core)', () => {
  it('opens via trigger, propagates dark/preset attrs on Teleport, traps focus, closes on Escape, restores focus, and passes axe-core', async () => {
    const open = ref(false)
    const theme = ref<'light' | 'dark'>('light')
    const preset = ref<'default' | 'crimson'>('default')

    const Harness = defineComponent({
      setup() {
        return () =>
          h(
            AcConfigProvider,
            { theme: theme.value, preset: preset.value, locale: 'en-US' },
            {
              default: () =>
                h('main', { style: { padding: '24px' } }, [
                  h(
                    AcPanel,
                    { halftone: 'corner' },
                    {
                      default: () => [
                        h(
                          AcSpeechBubble,
                          { speaker: 'Hero', tail: 'bottom-start' },
                          { default: () => 'Ready to open?' },
                        ),
                        h('div', { style: { marginTop: '16px' } }, [
                          h(
                            AcButton,
                            {
                              id: 'trigger-btn',
                              variant: 'primary',
                              onClick: () => {
                                open.value = true
                              },
                            },
                            { default: () => 'Open Dialog' },
                          ),
                        ]),
                      ],
                    },
                  ),
                  h(
                    AcDialog,
                    {
                      open: open.value,
                      'onUpdate:open': (next: boolean) => {
                        open.value = next
                      },
                      title: 'Quest Complete!',
                      description: 'Bonus comic panel unlocked.',
                      variant: 'impact',
                    },
                    {
                      default: () =>
                        h(
                          'p',
                          { style: { margin: '0' } },
                          'All contrast and focus rules verified in Chromium.',
                        ),
                      footer: () => [
                        h(
                          AcButton,
                          {
                            id: 'cancel-btn',
                            variant: 'ghost',
                            onClick: () => {
                              open.value = false
                            },
                          },
                          { default: () => 'Later' },
                        ),
                        h(
                          AcButton,
                          {
                            id: 'confirm-btn',
                            variant: 'primary',
                            onClick: () => {
                              open.value = false
                            },
                          },
                          { default: () => 'Read Now' },
                        ),
                      ],
                    },
                  ),
                ]),
            },
          )
      },
    })

    const wrapper = mount(Harness, { attachTo: document.body })

    await flush()
    const trigger = document.getElementById('trigger-btn') as HTMLButtonElement
    trigger.focus()
    trigger.click()
    await flush()

    const dialogEl = document.querySelector('.ac-dialog__content') as HTMLElement | null
    expect(dialogEl).not.toBeNull()
    expect(dialogEl?.getAttribute('data-theme')).toBe('light')
    expect(dialogEl?.getAttribute('data-ac-preset')).toBe('default')
    expect(dialogEl?.contains(document.activeElement)).toBe(true)

    // Verify computed style uses crisp solid 3px border
    const dialogStyle = getComputedStyle(dialogEl as HTMLElement)
    expect(dialogStyle.borderTopStyle).toBe('solid')
    expect(dialogStyle.borderTopWidth).toBe('3px')

    // axe-core audit (light default)
    const lightResults = await axe.run(document.body, {
      rules: { 'page-has-heading-one': { enabled: false }, region: { enabled: false } },
    })
    const lightSerious = lightResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    )
    expect(lightSerious).toEqual([])

    // Switch to dark + crimson preset while open and confirm Teleport stays synced + axe passes
    theme.value = 'dark'
    preset.value = 'crimson'
    await flush()
    expect(dialogEl?.getAttribute('data-theme')).toBe('dark')
    expect(dialogEl?.getAttribute('data-ac-preset')).toBe('crimson')

    const darkResults = await axe.run(document.body, {
      rules: { 'page-has-heading-one': { enabled: false }, region: { enabled: false } },
    })
    const darkSerious = darkResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    )
    expect(darkSerious).toEqual([])

    // Escape closes dialog with exit animation and restores focus to trigger after unmount
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flush(40)
    expect(document.querySelector('.ac-dialog__content')?.getAttribute('data-state')).toBe('closed')
    const deadline = Date.now() + 600
    while (document.querySelector('.ac-dialog__content') && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 25))
    }
    expect(document.querySelector('.ac-dialog__content')).toBeNull()
    expect(document.activeElement).toBe(trigger)

    wrapper.unmount()
  })
})
