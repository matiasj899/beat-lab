import { describe, expect, it } from 'vitest'
import { dragValue, formatDb, formatPan, meterNorm, toAngle } from './knob.js'

describe('perilla', () => {
  it('el mínimo, el centro y el máximo caen en -135°, 0° y +135°', () => {
    expect(toAngle(-30, -30, 6)).toBe(-135)
    expect(toAngle(0, -1, 1)).toBe(0)
    expect(toAngle(6, -30, 6)).toBe(135)
  })
  it('arrastrar 150px recorre todo el rango y no se pasa de los límites', () => {
    expect(dragValue(-1, 150, -1, 1)).toBe(1)
    expect(dragValue(0, 75, -1, 1)).toBeCloseTo(1)
    expect(dragValue(0, -500, -1, 1)).toBe(-1)
  })
  it('con Shift el ajuste es 5 veces más fino', () => {
    expect(dragValue(0, 75, -1, 1, true)).toBeCloseTo(0.2)
  })
})

describe('formatos', () => {
  it('dB con signo', () => {
    expect(formatDb(0)).toBe('0 dB')
    expect(formatDb(3)).toBe('+3 dB')
    expect(formatDb(-6.04)).toBe('-6 dB')
  })
  it('paneo en castellano: I = izquierda, D = derecha', () => {
    expect(formatPan(0)).toBe('C')
    expect(formatPan(-0.5)).toBe('I50')
    expect(formatPan(0.3)).toBe('D30')
  })
  it('medidor: silencio = 0, 6 dB = lleno', () => {
    expect(meterNorm(-Infinity)).toBe(0)
    expect(meterNorm(6)).toBe(1)
    expect(meterNorm(-21)).toBeCloseTo(0.5)
  })
})
