// Lógica pura de perillas y medidores (sin React), con tests en knob.test.js.

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
export const toNorm = (v, min, max) => (clamp(v, min, max) - min) / (max - min)

/** Ángulo de la perilla en grados: recorre 270°, de -135° (mínimo) a +135° (máximo). */
export const toAngle = (v, min, max) => -135 + toNorm(v, min, max) * 270

/** Nuevo valor al arrastrar dy píxeles hacia arriba. 150px = recorrido completo; con Shift, 5 veces más fino. */
export function dragValue(start, dy, min, max, fine = false) {
  const range = max - min
  return clamp(start + (dy / 150) * range / (fine ? 5 : 1), min, max)
}

export const roundTo = (v, step) => Math.round(v / step) * step

export function formatDb(db) {
  const r = Math.round(db * 10) / 10
  return `${r > 0 ? '+' : ''}${r === 0 ? 0 : r} dB`
}

/** Paneo -1..1 → "I50" (izquierda), "C" (centro), "D30" (derecha). */
export function formatPan(p) {
  const n = Math.round(p * 100)
  if (Math.abs(n) < 2) return 'C'
  return `${n < 0 ? 'I' : 'D'}${Math.abs(n)}`
}

/** dB del medidor → 0..1 para dibujar la barra (de -48 dB a +6 dB). */
export const meterNorm = (db) => (Number.isFinite(db) ? toNorm(db, -48, 6) : 0)
