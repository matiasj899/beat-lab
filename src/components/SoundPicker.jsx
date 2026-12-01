import { Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Term } from './Term.jsx'
import { SAMPLES, SYNTH } from '../audio/samples.js'
import { audition } from '../audio/engine.js'

const NAMES = { kick: 'Kick', snare: 'Snare', hihat: 'Hi-hat' }
const sel = 'h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-sm'

/** Elegir qué sonido usa cada pista: uno de los samples o el sintetizado. */
export default function SoundPicker({ sounds, onChange, loading, failed, learn }) {
  return (
    <section className="mt-4 rounded-lg border p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold">Sonidos {learn && <span className="text-sm font-normal text-muted-foreground">· elegí un <Term k="sample">sample</Term> para cada pista</span>}</h3>
        {loading && <span className="text-sm text-muted-foreground">Cargando sonidos {loading}</span>}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {Object.entries(SAMPLES).map(([track, list]) => (
          <label key={track} className="flex items-center gap-2 text-sm">
            <span className="w-14 shrink-0 font-medium">{NAMES[track]}</span>
            <select className={sel} value={sounds[track]} onChange={(e) => { onChange(track, e.target.value); audition(track, e.target.value) }}>
              {list.map((s) => (
                <option key={s.id} value={s.id} disabled={failed.includes(s.id)}>
                  {s.label}{failed.includes(s.id) ? ' (no cargó)' : ''}
                </option>
              ))}
              <option value={SYNTH}>Sintetizado (semana 1)</option>
            </select>
            <Button variant="outline" size="icon" aria-label={`Escuchar ${NAMES[track]}`} onClick={() => audition(track, sounds[track])}>
              <Volume2 />
            </Button>
          </label>
        ))}
      </div>
      {learn && (
        <p className="mt-3 text-sm text-muted-foreground">
          Probá el beat de ejemplo con distintas combinaciones y compará con "Sintetizado": los samples suenan a batería de verdad porque <i>son</i> grabaciones.
        </p>
      )}
    </section>
  )
}
