import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { formatDb, formatPan, meterNorm } from '@/lib/knob'
import { level } from '../audio/mixer.js'
import Knob from './Knob.jsx'

export const DEFAULT_CHANNEL = { volume: 0, pan: 0, mute: false, solo: false }

/** Controles de mezcla de una pista, al final de su fila: mute, solo, volumen, paneo y medidor. */
export default function TrackMixer({ track, ch, onChange, learn, onHover, anySolo }) {
  const hover = (topic) => () => learn && onHover({ topic })
  const silenced = ch.mute || (anySolo && !ch.solo)
  return (
    <div className={cn('track-mix', silenced && 'opacity-60')}>
      <button className={cn('ms', ch.mute && 'ms-mute')} aria-pressed={ch.mute} title="Mute: silenciar esta pista"
        onClick={() => onChange({ mute: !ch.mute })} onMouseEnter={hover('mute')}>M</button>
      <button className={cn('ms', ch.solo && 'ms-solo')} aria-pressed={ch.solo} title="Solo: escuchar solo esta pista"
        onClick={() => onChange({ solo: !ch.solo })} onMouseEnter={hover('solo')}>S</button>
      <Knob label={`Volumen del ${track}`} value={ch.volume} min={-30} max={6} step={0.1} defaultValue={0}
        format={formatDb} onChange={(volume) => onChange({ volume })} onFocus={hover('volumen')} />
      <Knob label={`Paneo del ${track}`} value={ch.pan} min={-1} max={1} step={0.01} defaultValue={0} bipolar
        format={formatPan} onChange={(pan) => onChange({ pan })} onFocus={hover('paneo')} />
      <Meter track={track} onHover={hover('medidor')} />
    </div>
  )
}

/** Barra de nivel en vivo (lee el medidor del canal en cada cuadro). */
function Meter({ track, onHover }) {
  const bar = useRef(null)
  useEffect(() => {
    let id
    const tick = () => {
      const n = meterNorm(level(track))
      if (bar.current) {
        bar.current.style.height = `${n * 100}%`
        bar.current.style.background = n > 0.95 ? '#e5484d' : n > 0.8 ? 'var(--on)' : 'var(--learn)'
      }
      id = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(id)
  }, [track])
  return (
    <div className="meter" onMouseEnter={onHover} aria-hidden="true" title="Nivel: cuánto suena esta pista ahora">
      <div ref={bar} />
    </div>
  )
}
