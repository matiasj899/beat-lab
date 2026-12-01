// Motor de audio: sin React. Toca samples reales de batería; si uno no carga, usa el sonido sintetizado.
import * as Tone from 'tone'
import { SAMPLES, SYNTH, TARGET_DB, defaultChoice, normalizeDb } from './samples.js'

export const TRACKS = ['kick', 'snare', 'hihat']
export const STEPS = 16

let voices = null
let sequence = null
let stepCount = 0
let out = null
const getOut = () => (out ??= new Tone.Gain(0.8).toDestination())

// ---------- Samples ----------
const players = {} // id -> Tone.Player (solo los que cargaron bien)
let choice = defaultChoice()

/** Carga todos los samples del catálogo. onProgress(cargados, total, fallidos[]). */
export async function loadSamples(onProgress) {
  const all = Object.entries(SAMPLES).flatMap(([track, list]) => list.map((s) => ({ ...s, track })))
  const failed = []
  let done = 0
  await Promise.all(all.map((s) => new Promise((resolve) => {
    const p = new Tone.Player({
      url: `${import.meta.env.BASE_URL}samples/${s.file}`,
      onload: () => {
        // Normalizar: que todos los samples tengan el mismo pico, así cambiar de sonido no cambia el volumen.
        const data = p.buffer.getChannelData(0)
        let peak = 0
        for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]))
        p.volume.value = normalizeDb(peak, TARGET_DB[s.track])
        players[s.id] = p
        onProgress?.(++done, all.length, failed); resolve()
      },
      onerror: () => { failed.push(s.id); p.dispose(); onProgress?.(++done, all.length, failed); resolve() },
    }).connect(getOut())
  })))
  return failed
}

/** Elige qué sonido usa cada pista: un id del catálogo o "synth". */
export function setSound(track, id) { choice = { ...choice, [track]: id } }
export const getSounds = () => choice

/** Escuchar un sonido puntual (sample o sintetizado) sin cambiar la elección de la pista. */
export async function audition(track, id) {
  await Tone.start()
  voices ??= createVoices()
  const prev = choice
  choice = { ...choice, [track]: id }
  trigger(track, Tone.now())
  choice = prev
}

function createVoices() {
  const out = getOut()
  return {
    // Kick: membrana con caída de pitch rápida = golpe grave con "punch".
    kick: new Tone.MembraneSynth({ pitchDecay: 0.05, octaves: 6,
      envelope: { attack: 0.001, decay: 0.4, sustain: 0 } }).connect(out),
    // Snare: ruido blanco corto = el "crack" del parche.
    snare: new Tone.NoiseSynth({ noise: { type: 'white' },
      envelope: { attack: 0.001, decay: 0.18, sustain: 0 } }).connect(out),
    // Hi-hat: ruido filtrado agudo, muy corto (hat cerrado).
    hihat: new Tone.NoiseSynth({ noise: { type: 'white' },
      envelope: { attack: 0.001, decay: 0.04, sustain: 0 }, volume: -12 })
      .connect(new Tone.Filter(8000, 'highpass').connect(out)),
  }
}

function trigger(track, time) {
  const p = choice[track] !== SYNTH && players[choice[track]]
  if (p) { p.start(time); return }
  if (track === 'kick') voices.kick.triggerAttackRelease('C1', '8n', time)
  else voices[track].triggerAttackRelease('16n', time)
}

/** getPattern() devuelve {kick:[...16], ...}; onStep(i, total) notifica el paso actual (y pasos desde Play). */
export function init(getPattern, onStep) {
  if (sequence) return
  voices ??= createVoices()
  Tone.getTransport().swingSubdivision = '16n'
  sequence = new Tone.Sequence((time, step) => {
    const p = getPattern()
    for (const t of TRACKS) if (p[t][step]) trigger(t, time)
    const total = stepCount++
    Tone.getDraw().schedule(() => onStep(step, total), time)
  }, [...Array(STEPS).keys()], '16n').start(0)
}

export async function play() {
  await Tone.start() // el navegador exige un gesto del usuario para habilitar audio
  Tone.getTransport().start()
}

export function stop() {
  Tone.getTransport().stop()
  stepCount = 0
}

export const isPlaying = () => Tone.getTransport().state === 'started'
export const stepSeconds = () => 60 / Tone.getTransport().bpm.value / 4

/** Llama a cb(time) al comienzo del próximo compás. Devuelve los segundos que faltan. */
export function atNextBar(cb) {
  const tr = Tone.getTransport()
  const bar = tr.PPQ * 4
  const target = Math.floor(tr.ticks / bar) * bar + bar
  tr.scheduleOnce(cb, `${target}i`)
  return ((target - tr.ticks) / tr.PPQ) * (60 / tr.bpm.value)
}

// ---------- Metrónomo: un "tic" por tiempo, más agudo en el 1 ----------
let metro = null
export function setMetronome(on) {
  if (!metro) {
    const click = new Tone.Synth({ oscillator: { type: 'sine' },
      envelope: { attack: 0.001, decay: 0.05, sustain: 0 }, volume: -10 }).toDestination()
    metro = new Tone.Loop((time) => {
      const beat = Math.round(Tone.getTransport().getTicksAtTime(time) / Tone.getTransport().PPQ) % 4
      click.triggerAttackRelease(beat === 0 ? 'C6' : 'G5', '32n', time)
    }, '4n').start(0)
    metro.mute = true
  }
  metro.mute = !on
}

// ---------- Melodía: instrumento que toca las notas tarareadas ----------
export const INSTRUMENTS = {
  guitarra: { label: 'Guitarra', make: () => new Tone.PluckSynth({ attackNoise: 1.5, dampening: 3500, resonance: 0.96 }) },
  piano: { label: 'Piano eléctrico', make: () => new Tone.Synth({ oscillator: { type: 'triangle' },
    envelope: { attack: 0.005, decay: 0.6, sustain: 0.25, release: 0.8 } }) },
  sinte: { label: 'Sintetizador', make: () => new Tone.MonoSynth({ oscillator: { type: 'sawtooth' },
    filter: { Q: 2 }, filterEnvelope: { baseFrequency: 300, octaves: 3, attack: 0.01, decay: 0.3, sustain: 0.4 },
    envelope: { attack: 0.01, decay: 0.2, sustain: 0.6, release: 0.3 }, volume: -8 }) },
  bajo: { label: 'Bajo', make: () => new Tone.MonoSynth({ oscillator: { type: 'square' },
    filter: { Q: 1, type: 'lowpass', rolloff: -24 }, filterEnvelope: { baseFrequency: 120, octaves: 2 },
    envelope: { attack: 0.005, decay: 0.3, sustain: 0.7, release: 0.2 }, volume: -6 }) },
}

const melodyBus = new Tone.Gain(0.9).toDestination()
let instrument = null
let instrumentName = null
let part = null

export function setInstrument(name) {
  if (name === instrumentName) return
  instrument?.dispose()
  instrument = INSTRUMENTS[name].make().connect(melodyBus)
  instrumentName = name
}

/** notes: [{step, dur, midi}] en semicorcheas; length: largo del loop en semicorcheas. */
export function setMelody(notes, length) {
  part?.dispose(); part = null
  if (!notes.length) return
  const tick16 = Tone.getTransport().PPQ / 4
  part = new Tone.Part((time, n) => {
    const shift = instrumentName === 'bajo' ? -12 : 0
    instrument.triggerAttackRelease(Tone.Frequency(n.midi + shift, 'midi').toFrequency(),
      `${Math.max(1, n.dur) * tick16 - 4}i`, time)
  }, notes.map((n) => [`${n.step * tick16}i`, n]))
  part.loop = true
  part.loopEnd = `${length * tick16}i`
  part.start(0)
}

export function setMelodyMuted(m) { melodyBus.gain.rampTo(m ? 0 : 0.9, 0.05) }

/** Toca una nota suelta (para escuchar una nota del piano roll). */
export async function playNote(midi) {
  await Tone.start()
  const shift = instrumentName === 'bajo' ? -12 : 0
  instrument.triggerAttackRelease(Tone.Frequency(midi + shift, 'midi').toFrequency(), '8n', Tone.now())
}

export function setBpm(bpm) { Tone.getTransport().bpm.value = bpm }
export function setSwing(v) { Tone.getTransport().swing = v }
/** Toca un sonido de batería en un momento exacto (lo usan las demos de teoría). */
export function hitAt(track, time) {
  voices ??= createVoices()
  trigger(track, time)
}

/** Toca un sonido ya (pads del teclado o clic en el nombre de la pista). */
export async function hit(track) {
  await Tone.start()
  voices ??= createVoices()
  trigger(track, Tone.now())
}
