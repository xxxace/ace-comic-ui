import { computed, type ComputedRef } from 'vue'
import { useAcConfig, useReducedMotion, type AcMood } from '@ace-comic/hooks'

export interface UseEnergyTierReturn {
  mood: ComputedRef<AcMood>
  isCalm: ComputedRef<boolean>
  isComic: ComputedRef<boolean>
  allowAccentFx: ComputedRef<boolean>
  allowHeroFx: ComputedRef<boolean>
}

export function useEnergyTier(): UseEnergyTierReturn {
  const cfg = useAcConfig()
  const reduced = useReducedMotion()

  const mood = computed<AcMood>(() => cfg?.mood?.value ?? 'balanced')
  const isCalm = computed(() => mood.value === 'calm' || reduced.value)
  const isComic = computed(() => mood.value === 'comic' && !reduced.value)
  const allowAccentFx = computed(() => !isCalm.value)
  const allowHeroFx = computed(() => !isCalm.value)

  return {
    mood,
    isCalm,
    isComic,
    allowAccentFx,
    allowHeroFx,
  }
}
