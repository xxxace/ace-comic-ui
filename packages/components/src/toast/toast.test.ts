import { describe, expect, it } from 'vitest'
import { createComicFeedback } from './index'

describe('AcToast bus', () => {
  it('adds, dismisses, and clears toast items predictably without SSR leakage', () => {
    const busA = createComicFeedback()
    const busB = createComicFeedback()
    const id = busA.show({ title: 'Saved', tone: 'success' })
    expect(busA.items.value).toHaveLength(1)
    expect(busB.items.value).toHaveLength(0)
    busA.dismiss(id)
    expect(busA.items.value).toHaveLength(0)
    busA.show('One')
    busA.show('Two')
    busA.clear()
    expect(busA.items.value).toHaveLength(0)
  })
})
