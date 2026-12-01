import { Play, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Term } from './Term.jsx'

export default function Transport({ playing, onToggle, bpm, onBpm, swing, onSwing, learn, bpmRange, onHover }) {
  const pct = (v) => ((v - 60) / 80) * 100
  const inRange = bpmRange && bpm >= bpmRange[0] && bpm <= bpmRange[1]
  return (
    <div className="mb-4 flex flex-wrap items-start gap-8">
      <Button size="lg" className="font-bold" onClick={onToggle} onMouseEnter={() => onHover({ topic: 'audio' })}>
        {playing ? <Square /> : <Play />} {playing ? 'Stop' : 'Play'}
      </Button>

      <div className="flex min-w-52 flex-col gap-2" onMouseEnter={() => onHover({ topic: 'bpm' })}>
        <span className="text-sm">{learn ? <Term k="bpm">BPM</Term> : 'BPM'} <b>{bpm}</b>{learn && <small className="ml-2 text-muted-foreground">velocidad</small>}</span>
        <Slider aria-label="BPM" min={60} max={140} value={[bpm]} onValueChange={([v]) => onBpm(v)} />
        {learn && bpmRange && (
          <div className="band" aria-hidden="true">
            <i style={{ left: `${pct(bpmRange[0])}%`, width: `${pct(bpmRange[1]) - pct(bpmRange[0])}%` }} />
            <small className={inRange ? 'ok' : ''}>velocidad típica del <Term k="boombap">boom bap</Term>: {bpmRange[0]}–{bpmRange[1]}</small>
          </div>
        )}
      </div>

      <div className="flex min-w-52 flex-col gap-2" onMouseEnter={() => onHover({ topic: 'swing' })}>
        <span className="text-sm">{learn ? <Term k="swing">Swing</Term> : 'Swing'} <b>{swing.toFixed(2)}</b>{learn && <small className="ml-2 text-muted-foreground">balanceo</small>}</span>
        <Slider aria-label="Swing" min={0} max={1} step={0.01} value={[swing]} onValueChange={([v]) => onSwing(v)} />
        {learn && <SwingViz swing={swing} />}
      </div>
    </div>
  )
}

function SwingViz({ swing }) {
  // Un tiempo = 4 semicorcheas. Las pares (e, a) se corren hacia la siguiente según el swing.
  const zone = swing < 0.15 ? 'cuadrado' : swing <= 0.6 ? 'groove' : 'shuffle'
  return (
    <div className="swingviz" aria-hidden="true">
      <div className="track">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={i % 2 ? 'odd' : ''} style={{ left: `${i * 25 + (i % 2 ? swing * 25 * 0.66 : 0)}%` }} />
        ))}
      </div>
      <small>1 · e · & · a → <Term k={zone}><b>{zone}</b></Term></small>
    </div>
  )
}
