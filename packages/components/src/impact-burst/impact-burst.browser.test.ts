import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import axe from 'axe-core'
import '../../../tokens/dist/tokens.css'
import '../../../tokens/dist/reset.css'
import '../_internal/comic-fx/comic-fx.css'
import '../config-provider/config-provider.css'
import '../button/button.css'
import '../onomatopoeia/onomatopoeia.css'
import './impact-burst.css'
import { AcButton } from '../button'
import { AcConfigProvider } from '../config-provider'
import { AcImpactBurst } from './index'

async function wait(ms: number) {
  await nextTick()
  await new Promise((r) => setTimeout(r, ms))
}

describe('AcImpactBurst (Browser + axe-core + layering)', () => {
  it('keeps content strictly above starburst rays, passes axe-core in Light & Dark, respects motion="none", and causes zero horizontal overflow', async () => {
    const theme = ref<'light' | 'dark'>('light')
    const motionPref = ref<'full' | 'none'>('full')

    const Harness = defineComponent({
      setup() {
        return () =>
          h(
            AcConfigProvider,
            { theme: theme.value, motion: motionPref.value, locale: 'en-US' },
            {
              default: () =>
                h(
                  'main',
                  {
                    style: {
                      minHeight: '360px',
                      display: 'grid',
                      placeItems: 'center',
                      padding: '80px 40px',
                    },
                  },
                  [
                    h(
                      AcImpactBurst,
                      { tone: 'impact', sfx: 'BOOM!', impactFrame: true },
                      {
                        default: () =>
                          h(
                            AcButton,
                            { id: 'hero-btn', variant: 'primary', size: 'lg' },
                            () => 'Confirm',
                          ),
                      },
                    ),
                  ],
                ),
            },
          )
      },
    })

    const wrapper = mount(Harness, { attachTo: document.body })
    await wait(20)

    const btn = document.getElementById('hero-btn') as HTMLButtonElement
    btn.click()
    await wait(80)

    const stage = document.querySelector('.ac-impact-burst__stage') as HTMLElement
    const content = document.querySelector('.ac-impact-burst__content') as HTMLElement
    expect(stage).not.toBeNull()
    expect(Number(getComputedStyle(content).zIndex)).toBeGreaterThan(
      Number(getComputedStyle(stage).zIndex),
    )

    // Verify zero horizontal overflow during peak burst
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    )

    // Verify zero CJK leaks in en-US
    const host = document.querySelector('.ac-impact-burst') as HTMLElement
    expect(/[\u4e00-\u9fff]/.test(host.textContent ?? '')).toBe(false)

    // axe-core Light
    const lightRes = await axe.run(document.body, {
      rules: { 'page-has-heading-one': { enabled: false }, region: { enabled: false } },
    })
    expect(
      lightRes.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious'),
    ).toEqual([])

    // Switch to Dark during active burst -> wait for button color transition to settle before axe-core Dark
    theme.value = 'dark'
    await wait(320)
    const darkRes = await axe.run(document.body, {
      rules: { 'page-has-heading-one': { enabled: false }, region: { enabled: false } },
    })
    expect(
      darkRes.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious'),
    ).toEqual([])

    // Switch motion="none" -> active burst snaps straight to settled & hides stage
    motionPref.value = 'none'
    await wait(40)
    expect(host.getAttribute('data-motion-phase')).toBe('settled')
    expect(document.querySelector('.ac-impact-burst__stage')).toBeNull()

    wrapper.unmount()
  })
})
