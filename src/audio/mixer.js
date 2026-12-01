// Mezclador: un canal por pista (volumen, paneo, mute, solo) y un medidor de nivel. Sin React.
import * as Tone from 'tone'

let master = null
const channels = {}
const meters = {}

const getMaster = () => (master ??= new Tone.Gain(0.8).toDestination())

/** Canal de una pista. Todo lo que suena en esa pista se conecta acá. */
export function channel(track) {
  if (!channels[track]) {
    channels[track] = new Tone.Channel({ volume: 0, pan: 0 }).connect(getMaster())
    meters[track] = new Tone.Meter({ smoothing: 0.6 })
    channels[track].connect(meters[track])
  }
  return channels[track]
}

export function setVolume(track, db) { channel(track).volume.rampTo(db, 0.03) }
export function setPan(track, pan) { channel(track).pan.rampTo(pan, 0.03) }
export function setMute(track, on) { channel(track).mute = on }
// Tone.Channel resuelve el solo entre canales: si alguno está en solo, los demás se silencian.
export function setSolo(track, on) { channel(track).solo = on }

/** Nivel actual de la pista en dB (-Infinity si está en silencio). */
export function level(track) {
  const v = meters[track]?.getValue()
  return typeof v === 'number' ? v : -Infinity
}

/** Aplica una mezcla completa: { kick: {volume, pan, mute, solo}, ... } */
export function applyMix(mix) {
  for (const [t, c] of Object.entries(mix)) {
    setVolume(t, c.volume); setPan(t, c.pan); setMute(t, c.mute); setSolo(t, c.solo)
  }
}
