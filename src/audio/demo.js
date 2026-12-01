// Reproductor para las demos de la página de teoría. Independiente del Transport del Estudio,
// así una demo no pisa tu beat. Solo suena una demo a la vez.
import * as Tone from 'tone'
import { hitAt } from './engine.js'

let click, keys
function ensure() {
  click ??= new Tone.Synth({ oscillator: { type: 'sine' },
    envelope: { attack: 0.001, decay: 0.05, sustain: 0 }, volume: -8 }).toDestination()
  keys ??= new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'triangle' },
    envelope: { attack: 0.005, decay: 0.5, sustain: 0.2, release: 0.6 }, volume: -6 }).toDestination()
}

export const clickAt = (accent, time) => { ensure(); click.triggerAttackRelease(accent ? 'C6' : 'G5', '32n', time) }
export const noteAt = (midi, time, dur = 0.3) => { ensure(); keys.triggerAttackRelease(Tone.Frequency(midi, 'midi').toFrequency(), dur, time) }
export const drumAt = hitAt
export const draw = (fn, time) => Tone.getDraw().schedule(fn, time)

export async function noteNow(midi) { await Tone.start(); noteAt(midi, Tone.now()) }

let current = null

/**
 * Llama a onStep(i, time) cada stepDur() segundos, para i = 0..length-1, en loop (o una vez si once).
 * swing(): 0..1, atrasa los pasos impares. Devuelve un token para poder detener solo esta demo.
 */
export async function startLoop({ stepDur, length, onStep, onStop, swing = () => 0, once = false }) {
  await Tone.start()
  ensure()
  stopDemo()
  const token = Symbol('demo')
  let i = 0
  let next = Tone.now() + 0.2
  const id = setInterval(() => {
    while (next < Tone.now() + 0.25) {
      const d = stepDur()
      onStep(i, next + (i % 2 ? swing() * d * 0.66 : 0))
      i++; next += d
      if (i >= length) {
        if (once) {
          clearInterval(id)
          setTimeout(() => { if (current?.token === token) stopDemo() }, (next - Tone.now()) * 1000)
          return
        }
        i = 0
      }
    }
  }, 25)
  current = { token, id, onStop }
  return token
}

export function stopDemo(token) {
  if (!current || (token && current.token !== token)) return
  clearInterval(current.id)
  const c = current
  current = null
  c.onStop?.()
}
