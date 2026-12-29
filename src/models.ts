// All values in these teaching models are illustrative. No profile, study or
// participant data enter the calculations.
export function patchReturn(harvests: number, depletion: number, travel: number) {
  let yieldPerVisit = 0
  for (let n = 0; n < harvests; n++) yieldPerVisit += 10 * (1 - depletion / 100) ** n
  return { yieldPerVisit, rate: yieldPerVisit / (harvests + travel) }
}

export function patchCrossover(depletion: number) {
  const early = patchReturn(2, depletion, 0).yieldPerVisit
  const late = patchReturn(6, depletion, 0).yieldPerVisit
  // Find the travel time t at which early / (2 + t) = late / (6 + t).
  return (6 * early - 2 * late) / (late - early)
}

export function alertOutcomes(prevalence: number, missCost: number, includeAmbiguous: boolean) {
  // Out of 1,000 encounters, 70% of hazards and 10% of harmless objects
  // give a clear cue. Another 20% of each give an ambiguous cue.
  const hazards = prevalence * 10
  const safe = 1000 - hazards
  const hits = hazards * (includeAmbiguous ? 9 : 7) / 10
  const falseAlarms = safe * (includeAmbiguous ? 3 : 1) / 10
  const misses = hazards - hits
  return { hits, falseAlarms, misses, cost: misses * missCost + falseAlarms }
}

export const alarmCrossover = (missCost: number) => 100 / (missCost + 1)

export function residualInfluence(updates: number, seconds: number) {
  return { byTime: 100 * 2 ** (-seconds / 6), byUpdates: 100 * 2 ** (-updates / 4) }
}

export interface Variable {
  key: string
  label: string
  initial: number
  min: number
  max: number
  step: number
  unit: string
}

export function valueFor(params: URLSearchParams, variable: Variable) {
  const raw = params.get(variable.key)
  if (!raw?.trim()) return variable.initial
  const n = Number(raw)
  if (!Number.isFinite(n) || n < variable.min || n > variable.max ||
    !Number.isInteger((n - variable.min) / variable.step)) return variable.initial
  return n
}
