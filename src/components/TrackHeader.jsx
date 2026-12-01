import { Check, ChevronDown, Play } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { Term } from './Term.jsx'
import { SAMPLES, SYNTH } from '../audio/samples.js'
import { audition, hit } from '../audio/engine.js'

const NAMES = { kick: 'bombo', snare: 'caja', hihat: 'platillos' }
const label = (track, id) => (id === SYNTH ? '🤖 Sintetizado' : SAMPLES[track].find((s) => s.id === id)?.label ?? '—')

/** Cabecera de una fila de la grilla: tecla para tocar + nombre + sonido elegido (abre la lista de sonidos). */
export default function TrackHeader({ track, keyName, sound, onSound, failed, flash, learn, onHover }) {
  const options = [...SAMPLES[track].map((s) => ({ id: s.id, label: s.label })), { id: SYNTH, label: '🤖 Sintetizado' }]
  return (
    <div className={cn('track-head', flash && 'hit')} onMouseEnter={() => learn && onHover({ topic: track })}>
      <button className="track-play" onClick={() => hit(track)} aria-label={`Tocar ${track} (tecla ${keyName})`}>
        <kbd>{keyName}</kbd>
      </button>
      <Popover>
        <PopoverTrigger asChild>
          <button className="track-pick" aria-label={`Sonido del ${track}: ${label(track, sound)}. Cambiar`}>
            <span className="track-name">{track}{learn && <small> · {NAMES[track]}</small>}</span>
            <span className="track-sound">{label(track, sound)}</span>
            <ChevronDown className="track-chev" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-72 p-2">
          <p className="px-2 pb-2 text-xs text-muted-foreground">
            {learn
              ? <>Elegí un <Term k="sample">sample</Term> para el {track}. Escuchá cada uno con ▶ antes de elegir.</>
              : <>Sonido del {track}</>}
          </p>
          <ul role="listbox" aria-label={`Sonidos del ${track}`} className="space-y-0.5">
            {options.map((o) => {
              const bad = failed.includes(o.id)
              const selected = o.id === sound
              return (
                <li key={o.id} className={cn('flex items-center gap-1', o.id === SYNTH && 'mt-1 border-t pt-1')}>
                  <button className="grid size-8 shrink-0 place-items-center rounded hover:bg-accent disabled:opacity-40"
                    disabled={bad} onClick={() => audition(track, o.id)} aria-label={`Escuchar ${o.label}`}>
                    <Play className="size-3.5" />
                  </button>
                  <button role="option" aria-selected={selected} disabled={bad} onClick={() => { onSound(track, o.id); audition(track, o.id) }}
                    className={cn('flex h-8 flex-1 items-center justify-between rounded px-2 text-left text-sm hover:bg-accent disabled:opacity-40',
                      selected && 'text-learn')}>
                    {o.label}{bad && ' (no cargó)'}
                    {selected && <Check className="size-4" />}
                  </button>
                </li>
              )
            })}
          </ul>
        </PopoverContent>
      </Popover>
    </div>
  )
}
