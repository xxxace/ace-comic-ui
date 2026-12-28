import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { AcSpeechBubble } from './index'

describe('AcSpeechBubble', () => {
  it('renders dialogue bubble with speaker, tail, and merged pt/fallthrough classes', () => {
    const wrapper = mount(AcSpeechBubble, {
      props: {
        speaker: 'Hero',
        variant: 'shout',
        tone: 'impact',
        tail: 'bottom-end',
        pt: { root: { class: 'pt-root' }, body: { 'data-part': 'body' } },
      },
      attrs: { class: 'ext-bubble' },
      slots: { default: () => 'BOOM!' },
    })

    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        'ac-speech-bubble',
        'ac-speech-bubble--shout',
        'ac-speech-bubble--impact',
        'ac-speech-bubble--tail-bottom-end',
        'pt-root',
        'ext-bubble',
      ]),
    )
    expect(wrapper.find('.ac-speech-bubble__speaker').text()).toBe('Hero')
    expect(wrapper.find('[data-part="body"]').text()).toBe('BOOM!')
    expect(wrapper.find('.ac-speech-bubble__tail').attributes('aria-hidden')).toBe('true')
  })

  it('omits tail element for narration variant or tail="none"', () => {
    const narration = mount(AcSpeechBubble, { props: { variant: 'narration' } })
    const tailless = mount(AcSpeechBubble, { props: { tail: 'none' } })
    expect(narration.find('.ac-speech-bubble__tail').exists()).toBe(false)
    expect(tailless.find('.ac-speech-bubble__tail').exists()).toBe(false)
  })
})
