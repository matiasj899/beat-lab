import { useRef, useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'
import { clickAt, drumAt } from '@/audio/demo'
import { Choice, DemoBox, PlayButton, useLoop } from './common.jsx'

/** Imagen de apertura del capítulo: pulso → compás → subdivisiones, en capas. */
export function RhythmLayers() {
  const W = 560
  const beatX = (b) => 20 + b * 130
  return (
    <svg viewBox={`0 0 ${W} 190`} className="w-full max-w-2xl" role="img" aria-label="Pulso, compás y subdivisiones">
      <text x="0" y="18" fontSize="12" fill="#aaa">Pulso: golpes parejos, como un reloj</text>
      {[0, 1, 2, 3].map((b) => <circle key={b} cx={beatX(b) + 10} cy="40" r="9" fill="var(--primary)" />)}
      <text x="0" y="82" fontSize="12" fill="#aaa">Compás: los agrupamos de a 4 y contamos 1, 2, 3, 4</text>
      <rect x="15" y="92" width="530" height="32" rx="6" fill="none" stroke="var(--learn)" />
      {[0, 1, 2, 3].map((b) => <text key={b} x={beatX(b) + 6} y="113" fontSize="15" fontWeight="700" fill="#eee">{b + 1}</text>)}
      <text x="0" y="148" fontSize="12" fill="#aaa">Subdivisiones: cada tiempo se parte en 4 pedacitos (semicorcheas)</text>
      {[...Array(16).keys()].map((i) => (
        <g key={i}>
          <rect x={20 + i * 32.5} y="158" width="28" height="26" rx="4" fill={i % 4 === 0 ? '#3d3d3d' : '#262626'} />
          <text x={34 + i * 32.5} y="176" fontSize="11" textAnchor="middle" fill={i % 4 === 0 ? '#eee' : '#888'}>
            {i % 4 === 0 ? i / 4 + 1 : ['e', '&', 'a'][(i % 4) - 1]}
          </text>
        </g>
      ))}
    </svg>
  )
}

/** Pulso que titila al ritmo; con slider para BPM. */
export function PulseDemo({ slider = false }) {
  const [bpm, setBpm] = useState(90)
  const bpmRef = useRef(bpm); bpmRef.current = bpm
  const loop = useLoop()
  const toggle = () => loop.toggle({ length: 4, stepDur: () => 60 / bpmRef.current, onStep: (i, t) => clickAt(false, t) })
  return (
    <DemoBox>
      <div className="flex items-center gap-5">
        <div key={loop.active} className={cn('size-12 shrink-0 rounded-full bg-primary/30', loop.active >= 0 && 'pulse-pop bg-primary')} />
        <div className="flex-1 space-y-3">
          <PlayButton playing={loop.playing} onClick={toggle} />
          {slider ? (
            <>
              <Slider min={40} max={160} value={[bpm]} onValueChange={([v]) => setBpm(v)} aria-label="BPM" />
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <b>{bpm} BPM</b> = {(bpm / 60).toFixed(1)} golpes por segundo
                <Choice value={bpm} onChange={setBpm} options={[[60, '60 · reloj'], [90, '90 · boom bap'], [140, '140 · trap']]} />
              </div>
            </>
          ) : <p className="text-sm text-muted-foreground">Mové el pie o la cabeza con cada destello: eso es seguir el pulso.</p>}
        </div>
      </div>
    </DemoBox>
  )
}

/** 4 tiempos con el 1 acentuado (sirve para compás y metrónomo). */
export function BarDemo({ title }) {
  const [accent, setAccent] = useState(true)
  const accRef = useRef(accent); accRef.current = accent
  const loop = useLoop()
  const toggle = () => loop.toggle({ length: 8, stepDur: () => 60 / 90, onStep: (i, t) => clickAt(accRef.current && i % 4 === 0, t) })
  return (
    <DemoBox title={title}>
      <div className="mb-3 flex gap-2">
        {[0, 1].map((bar) => (
          <div key={bar} className="flex flex-1 gap-1 rounded-md border border-learn/50 p-1.5">
            {[0, 1, 2, 3].map((b) => {
              const i = bar * 4 + b
              return (
                <div key={b} className={cn('grid h-10 flex-1 place-items-center rounded text-lg font-bold',
                  loop.active === i ? 'bg-primary text-primary-foreground' : 'bg-muted', b === 0 && 'ring-1 ring-learn')}>
                  {b + 1}
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <PlayButton playing={loop.playing} onClick={toggle} />
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={accent} onChange={(e) => setAccent(e.target.checked)} /> Marcar el 1 más agudo
        </label>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Dos compases: contá en voz alta "1, 2, 3, 4" y fijate cómo el 1 te avisa que arranca otra vuelta.</p>
    </DemoBox>
  )
}

/** Ilustración del 4/4. */
export function TimeSignature() {
  return (
    <svg viewBox="0 0 420 130" className="w-full max-w-md" role="img" aria-label="Qué significa 4/4">
      <text x="40" y="58" fontSize="52" fontWeight="800" fill="#eee" textAnchor="middle">4</text>
      <line x1="15" x2="65" y1="68" y2="68" stroke="#eee" strokeWidth="3" />
      <text x="40" y="116" fontSize="52" fontWeight="800" fill="#eee" textAnchor="middle">4</text>
      <path d="M75 42 H120" stroke="var(--learn)" strokeWidth="2" markerEnd="url(#arr)" />
      <text x="128" y="38" fontSize="13" fill="var(--learn)">4 tiempos en cada compás</text>
      {[0, 1, 2, 3].map((b) => <circle key={b} cx={140 + b * 26} cy="56" r="8" fill="var(--primary)" />)}
      <path d="M75 100 H120" stroke="#888" strokeWidth="2" markerEnd="url(#arr2)" />
      <text x="128" y="96" fontSize="13" fill="#aaa">cada tiempo dura una "negra" ♩</text>
      <text x="128" y="114" fontSize="11" fill="#777">(la figura musical básica; no hace falta saber más)</text>
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--learn)" /></marker>
        <marker id="arr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#888" /></marker>
      </defs>
    </svg>
  )
}

const DIV_LABELS = {
  1: ['1', '2', '3', '4'],
  2: ['1', '&', '2', '&', '3', '&', '4', '&'],
  4: ['1', 'e', '&', 'a', '2', 'e', '&', 'a', '3', 'e', '&', 'a', '4', 'e', '&', 'a'],
}

/** Partir cada tiempo en 1, 2 o 4 pedacitos (negras, corcheas, semicorcheas) y escuchar el conteo. */
export function SubdivisionDemo({ initial = 4 }) {
  const [div, setDiv] = useState(initial)
  const divRef = useRef(div); divRef.current = div
  const loop = useLoop()
  const start = (d) => loop.start({
    length: 4 * d, stepDur: () => 60 / 90 / divRef.current,
    onStep: (i, t) => { if (i % divRef.current === 0) clickAt(i === 0, t); else drumAt('hihat', t) },
  })
  function change(d) { setDiv(d); if (loop.playing) { loop.stop(); setTimeout(() => start(d), 30) } }
  return (
    <DemoBox>
      <Choice value={div} onChange={change}
        options={[[1, '1 por tiempo (negras)'], [2, '2 por tiempo (corcheas)'], [4, '4 por tiempo (semicorcheas)']]} />
      <div className="my-3 flex gap-1">
        {[0, 1, 2, 3].map((b) => (
          <div key={b} className="flex flex-1 gap-0.5 rounded-md border border-border p-1">
            {[...Array(div).keys()].map((s) => {
              const i = b * div + s
              return (
                <div key={s} className={cn('grid h-10 flex-1 place-items-center rounded text-sm',
                  loop.active === i ? 'bg-primary font-bold text-primary-foreground' : s === 0 ? 'bg-[#3d3d3d] font-bold' : 'bg-muted text-muted-foreground')}>
                  {DIV_LABELS[div][i]}
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <PlayButton playing={loop.playing} onClick={() => (loop.playing ? loop.stop() : start(div))} />
      <p className="mt-2 text-sm text-muted-foreground">El "tic" marca cada tiempo; el "ts" marca los pedacitos del medio. Leé en voz alta lo que se ilumina.</p>
    </DemoBox>
  )
}
