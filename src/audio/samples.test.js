import { describe, expect, it } from 'vitest'
import { SAMPLES, defaultChoice, normalizeDb } from './samples.js'

describe('normalizeDb', () => {
  it('sube un sample bajito', () => expect(normalizeDb(0.1)).toBeCloseTo(17)) // -3 - (-20)
  it('baja un sample que satura', () => expect(normalizeDb(1)).toBeCloseTo(-3))
  it('no toca un sample en silencio', () => expect(normalizeDb(0)).toBe(0))
})

describe('catálogo', () => {
  it('cada pista tiene al menos un sample y la elección por defecto es el primero', () => {
    const d = defaultChoice()
    for (const [track, list] of Object.entries(SAMPLES)) {
      expect(list.length).toBeGreaterThan(0)
      expect(d[track]).toBe(list[0].id)
    }
  })
  it('los ids no se repiten', () => {
    const ids = Object.values(SAMPLES).flat().map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
