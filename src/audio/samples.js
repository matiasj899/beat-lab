// Catálogo de samples de batería. Todos CC0 (dominio público): fuentes en public/samples/README.md.
// "synth" es el sonido sintetizado de la semana 1: queda como respaldo si un sample no carga.
export const SAMPLES = {
  kick: [
    { id: 'kick-dvbeats', label: 'Acústico corto', file: 'candidatos/kick-dvbeats.wav' },
    { id: 'kick-sdbkit', label: 'Redondo y grave', file: 'candidatos/kick-sdbkit.wav' },
    { id: 'kick-kickmess-deep', label: 'Sintetizado profundo', file: 'candidatos/kick-kickmess-deep.wav' },
  ],
  snare: [
    { id: 'snare-tape', label: 'Grabada en cinta', file: 'candidatos/snare-tape.wav' },
    { id: 'snare-brian', label: 'Acústica fuerte', file: 'candidatos/snare-brian.wav' },
    { id: 'snare-wood', label: 'Seca, de madera', file: 'candidatos/snare-wood.wav' },
  ],
  hihat: [
    { id: 'hihat-raw', label: 'Acústico cerrado', file: 'candidatos/hihat-raw.wav' },
    { id: 'hihat-skiba', label: 'Acústico brillante', file: 'candidatos/hihat-skiba.wav' },
    { id: 'hihat-sdbkit', label: 'Electrónico limpio', file: 'candidatos/hihat-sdbkit.wav' },
  ],
}

export const SYNTH = 'synth'

// Pico objetivo (dB) por pista. El bombo y la caja mandan; el hi-hat va bastante más bajo, de fondo.
export const TARGET_DB = { kick: -3, snare: -5, hihat: -14 }
export const defaultChoice = () => Object.fromEntries(Object.entries(SAMPLES).map(([t, list]) => [t, list[0].id]))

/** Volumen (dB) para que el pico de un sample quede en `target` dB: así todos suenan parejos. */
export function normalizeDb(peak, target = -3) {
  if (!(peak > 0)) return 0
  return target - 20 * Math.log10(peak)
}
