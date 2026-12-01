// Lógica pura (sin audio ni React): convierte lecturas de altura del micrófono en notas sobre la grilla.

export const NOTE_NAMES = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si']
export const noteName = (midi) => `${NOTE_NAMES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`
export const freqToMidi = (f) => 69 + 12 * Math.log2(f / 440)

export const SCALES = {
  libre: { label: 'Libre (sin corregir)', intervals: null },
  pentaMenor: { label: 'Pentatónica menor', intervals: [0, 3, 5, 7, 10] },
  menor: { label: 'Menor', intervals: [0, 2, 3, 5, 7, 8, 10] },
  mayor: { label: 'Mayor', intervals: [0, 2, 4, 5, 7, 9, 11] },
}

const MIN_CLARITY = 0.85
const MIN_RMS = 0.01
const SPLIT_SEMITONES = 0.7 // cuánto tiene que moverse la voz para considerarlo otra nota
const SPLIT_FRAMES = 3 // ...y durante cuántas lecturas seguidas
const MAX_GAP = 0.09 // silencio (s) que corta una nota
const MIN_NOTE = 0.08 // notas más cortas que esto se descartan (ruido)

const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)] }

/** Agrupa lecturas {t, freq, clarity, rms} en segmentos {start, end, midi} (midi entero, cromático). */
export function segment(frames) {
  const segs = []
  let cur = null
  let pending = []
  let lastT = -Infinity
  const close = (end) => {
    if (cur && end - cur.start >= MIN_NOTE) segs.push({ start: cur.start, end, midi: Math.round(median(cur.vals)) })
    cur = null; pending = []
  }
  for (const f of frames) {
    const ok = f.clarity >= MIN_CLARITY && f.rms >= MIN_RMS && f.freq > 65 && f.freq < 1100
    if (!ok) { if (cur && f.t - lastT > MAX_GAP) close(lastT); continue }
    const m = freqToMidi(f.freq)
    if (cur && f.t - lastT > MAX_GAP) close(lastT)
    if (!cur) { cur = { start: f.t, vals: [m] }; lastT = f.t; continue }
    if (Math.abs(m - median(cur.vals)) > SPLIT_SEMITONES) {
      pending.push(f)
      if (pending.length >= SPLIT_FRAMES) {
        const p = pending
        close(p[0].t)
        cur = { start: p[0].t, vals: p.map((x) => freqToMidi(x.freq)) }
      }
    } else {
      cur.vals.push(...pending.map((x) => freqToMidi(x.freq)), m); pending = []
    }
    lastT = f.t
  }
  close(lastT)
  return segs
}

/** Tónica (0-11) cuya escala abarca más tiempo de las notas cantadas. */
export function detectRoot(segs, intervals) {
  let best = 0, bestScore = -1
  for (let root = 0; root < 12; root++) {
    const score = segs.reduce((s, g) => s + (intervals.includes((((g.midi - root) % 12) + 12) % 12) ? g.end - g.start : 0), 0)
    if (score > bestScore) { best = root; bestScore = score }
  }
  return best
}

/** Lleva una nota a la más cercana dentro de la escala. */
export function snap(midi, root, intervals) {
  if (!intervals) return midi
  for (let d = 0; d <= 6; d++) {
    for (const c of [midi - d, midi + d]) if (intervals.includes((((c - root) % 12) + 12) % 12)) return c
  }
  return midi
}

/**
 * Convierte lecturas del micrófono en notas de la grilla.
 * t0: momento (s) en que empezó el primer compás; stepSec: duración de una semicorchea; length: pasos totales.
 * Devuelve { notes: [{step, dur, midi}], root }.
 */
export function framesToNotes(frames, { t0, stepSec, length, scale = 'pentaMenor', root = 'auto', octave = 0 }) {
  const segs = segment(frames)
  const intervals = SCALES[scale].intervals
  const r = intervals ? (root === 'auto' ? detectRoot(segs, intervals) : root) : null
  const notes = []
  for (const g of segs) {
    const step = Math.round((g.start - t0) / stepSec)
    if (step < 0 || step >= length) continue
    const end = Math.min(length, Math.round((g.end - t0) / stepSec))
    const midi = snap(g.midi, r, intervals) + octave * 12
    const prev = notes.at(-1)
    if (prev && prev.step === step) { if (end - step > prev.dur) Object.assign(prev, { dur: end - step, midi }); continue }
    if (prev && prev.step + prev.dur > step) prev.dur = step - prev.step
    notes.push({ step, dur: Math.max(1, end - step), midi })
  }
  return { notes, root: r }
}
