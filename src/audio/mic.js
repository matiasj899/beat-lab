// Micrófono + detección de altura (pitchy). Sin React.
import * as Tone from 'tone'
import { PitchDetector } from 'pitchy'

const SIZE = 2048
let mic = null
let analyser = null
let timer = null

export async function openMic() {
  await Tone.start()
  if (mic) return
  mic = new Tone.UserMedia()
  analyser = new Tone.Analyser('waveform', SIZE)
  mic.connect(analyser) // no va a los parlantes: solo se analiza
  await mic.open()
}

export function closeMic() {
  clearInterval(timer)
  mic?.close(); mic?.dispose(); analyser?.dispose()
  mic = null; analyser = null
}

/** Llama a onFrame({t, freq, clarity, rms}) ~60 veces por segundo. Devuelve una función para parar. */
export function listen(onFrame) {
  const ctx = Tone.getContext()
  const detector = PitchDetector.forFloat32Array(SIZE)
  // Lo que se escucha llega con retraso (salida) y lo que se graba también (entrada + ventana de análisis).
  const raw = ctx.rawContext
  const lag = SIZE / 2 / ctx.sampleRate + (raw.outputLatency || 0) + (raw.baseLatency || 0)
  clearInterval(timer)
  timer = setInterval(() => {
    const buf = analyser.getValue()
    let sum = 0
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
    const [freq, clarity] = detector.findPitch(buf, ctx.sampleRate)
    onFrame({ t: Tone.immediate() - lag, freq, clarity, rms: Math.sqrt(sum / buf.length) })
  }, 16)
  return () => clearInterval(timer)
}
