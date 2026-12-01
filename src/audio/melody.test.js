import { describe, expect, it } from 'vitest'
import { detectRoot, framesToNotes, freqToMidi, noteName, SCALES, snap } from './melody.js'

const STEP = 60 / 90 / 4 // una semicorchea a 90 BPM
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)

/** Simula lecturas del micrófono: [desde, hasta, midi] en segundos; el resto es silencio. */
function hum(parts, until = 1.5) {
  const frames = []
  for (let t = 0; t < until; t += 0.015) {
    const p = parts.find(([a, b]) => t >= a && t < b)
    frames.push(p ? { t, freq: hz(p[2]), clarity: 0.95, rms: 0.1 } : { t, freq: 0, clarity: 0.1, rms: 0.001 })
  }
  return frames
}

describe('conversiones', () => {
  it('La 440 Hz es el midi 69 (La4)', () => {
    expect(freqToMidi(440)).toBeCloseTo(69)
    expect(noteName(69)).toBe('La4')
    expect(noteName(60)).toBe('Do4')
  })
})

describe('snap', () => {
  const penta = SCALES.pentaMenor.intervals
  it('deja igual una nota que ya está en la escala', () => expect(snap(60, 9, penta)).toBe(60))
  it('lleva una nota fuera de la escala a la más cercana', () => expect(snap(61, 9, penta)).toBe(60))
  it('en modo libre no corrige', () => expect(snap(61, 9, null)).toBe(61))
})

describe('framesToNotes', () => {
  const opts = { t0: 0, stepSec: STEP, length: 16 }

  it('detecta tres notas y las ubica en la grilla', () => {
    const { notes } = framesToNotes(hum([[0, 0.5, 57], [0.6, 1.0, 60.3], [1.0, 1.3, 64]]), { ...opts, scale: 'libre' })
    expect(notes).toEqual([
      { step: 0, dur: 3, midi: 57 },
      { step: 4, dur: 2, midi: 60 },
      { step: 6, dur: 2, midi: 64 },
    ])
  })

  it('detecta la tónica La en una melodía La-Do-Mi', () => {
    const { root } = framesToNotes(hum([[0, 0.5, 57], [0.6, 1.0, 60], [1.0, 1.3, 64]]), opts)
    expect(root).toBe(9)
  })

  it('ignora ruidos más cortos que una nota', () => {
    const { notes } = framesToNotes(hum([[0, 0.04, 60]]), opts)
    expect(notes).toEqual([])
  })

  it('aplica el cambio de octava', () => {
    const { notes } = framesToNotes(hum([[0, 0.5, 57]]), { ...opts, scale: 'libre', octave: 1 })
    expect(notes[0].midi).toBe(69)
  })

  it('descarta notas fuera del largo grabado', () => {
    const { notes } = framesToNotes(hum([[3, 3.4, 60]], 4), opts)
    expect(notes).toEqual([])
  })
})

describe('detectRoot', () => {
  it('elige la tónica cuya escala cubre más tiempo', () => {
    const segs = [{ start: 0, end: 1, midi: 60 }, { start: 1, end: 2, midi: 64 }, { start: 2, end: 3, midi: 67 }]
    expect(detectRoot(segs, SCALES.mayor.intervals)).toBe(0)
  })
})
