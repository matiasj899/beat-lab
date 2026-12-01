import { useRef, useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'
import { drumAt } from '@/audio/demo'
import boomBap from '@/patterns/boom-bap.json'
import { Choice, COUNT16, DemoBox, PlayButton, useLoop } from './common.jsx'

const NAMES = { kick: 'kick', snare: 'snare', hihat: 'hi-hat' }
const row = (steps) => [...Array(16).keys()].map((i) => (steps.includes(i) ? 1 : 0))

/** Grilla chica: muestra (y opcionalmente edita) un patrón. */
export function MiniGrid({ pattern, active = -1, onToggle, tags = {} }) {
  return (
    <div className="space-y-1 overflow-x-auto">
      <div className="grid grid-cols-[56px_repeat(16,minmax(18px,1fr))] gap-0.5 text-center text-[10px] text-muted-foreground">
        <span />
        {[...Array(16).keys()].map((i) => <span key={i} className={i % 4 === 0 ? 'font-bold text-foreground' : ''}>{COUNT16(i)}</span>)}
      </div>
      {Object.entries(pattern).map(([t, steps]) => (
        <div key={t} className="grid grid-cols-[56px_repeat(16,minmax(18px,1fr))] gap-0.5">
          <span className="text-xs leading-6 text-muted-foreground">{NAMES[t]}</span>
          {steps.map((on, i) => (
            <button key={i} disabled={!onToggle} onClick={() => onToggle?.(t, i)} aria-label={`${t} paso ${i + 1}`}
              className={cn('h-6 rounded-sm', on ? 'bg-primary' : i % 4 === 0 ? 'bg-[#3d3d3d]' : 'bg-muted',
                active === i && 'outline outline-2 outline-white', tags[t]?.includes(i) && on && 'ring-2 ring-inset ring-learn',
                onToggle && 'cursor-pointer')} />
          ))}
        </div>
      ))}
    </div>
  )
}

/** Hook: hace sonar un patrón (leído en vivo desde una ref) a cierto BPM y swing. */
function usePattern(getPattern, getSwing = () => 0, bpm = 90) {
  const loop = useLoop()
  const toggle = () => loop.toggle({
    length: 16, stepDur: () => 60 / bpm / 4, swing: getSwing,
    onStep: (i, t) => { for (const [tr, s] of Object.entries(getPattern())) if (s[i]) drumAt(tr, t) },
  })
  return { ...loop, toggle }
}

/** Imagen de apertura del capítulo de la grilla: qué es cada parte. */
export function GridAnatomy() {
  const pat = { kick: row([0, 7, 10]), snare: row([4, 12]), hihat: row([0, 2, 4, 6, 8, 10, 12, 14]) }
  return (
    <div className="space-y-2">
      <MiniGrid pattern={pat} active={4} />
      <ul className="grid gap-1 text-sm text-muted-foreground md:grid-cols-3">
        <li>↔ <b className="text-foreground">Columnas</b>: momentos del compás, de izquierda a derecha.</li>
        <li>↕ <b className="text-foreground">Filas</b>: un instrumento cada una.</li>
        <li>■ <b className="text-primary">Naranja</b> = suena · <b className="text-foreground">borde blanco</b> = lo que suena ahora.</li>
      </ul>
    </div>
  )
}

/** Una fila editable: prendé y apagá pasos y escuchá el resultado. */
export function StepDemo() {
  const [pat, setPat] = useState({ kick: row([0, 4, 8, 12]) })
  const ref = useRef(pat); ref.current = pat
  const loop = usePattern(() => ref.current)
  const toggle = (t, i) => setPat((p) => ({ ...p, [t]: p[t].map((v, j) => (j === i ? 1 - v : v)) }))
  return (
    <DemoBox>
      <MiniGrid pattern={pat} active={loop.active} onToggle={toggle} />
      <div className="mt-3 flex items-center gap-3">
        <PlayButton playing={loop.playing} onClick={loop.toggle} />
        <span className="text-sm text-muted-foreground">Hacé clic en los cuadraditos (incluso mientras suena) y escuchá cómo cambia.</span>
      </div>
    </DemoBox>
  )
}

/** Un loop dibujado como círculo: al llegar al final vuelve al principio. */
export function LoopCircle() {
  const pat = { kick: row([0, 7, 10]), snare: row([4, 12]), hihat: row([0, 2, 4, 6, 8, 10, 12, 14]) }
  const loop = usePattern(() => pat)
  const R = 80, C = 100
  return (
    <DemoBox>
      <div className="flex flex-wrap items-center gap-6">
        <svg viewBox="0 0 200 200" className="w-44" role="img" aria-label="Loop de 16 pasos en círculo">
          <circle cx={C} cy={C} r={R} fill="none" stroke="#333" strokeWidth="2" />
          {[...Array(16).keys()].map((i) => {
            const a = (i / 16) * Math.PI * 2 - Math.PI / 2
            const on = pat.kick[i] || pat.snare[i]
            return <circle key={i} cx={C + R * Math.cos(a)} cy={C + R * Math.sin(a)} r={i % 4 === 0 ? 9 : 6}
              fill={loop.active === i ? '#fff' : on ? 'var(--primary)' : '#3a3a3a'} />
          })}
          <text x={C} y={C - 4} textAnchor="middle" fontSize="14" fill="#eee">1 compás</text>
          <text x={C} y={C + 16} textAnchor="middle" fontSize="11" fill="var(--learn)">↻ se repite</text>
        </svg>
        <div className="space-y-2 text-sm text-muted-foreground">
          <PlayButton playing={loop.playing} onClick={loop.toggle} />
          <p>El punto blanco da la vuelta: cuando termina el compás, vuelve al 1 sin cortes.</p>
        </div>
      </div>
    </DemoBox>
  )
}

/** Comparar dos versiones de un patrón (A/B) mientras suena. */
export function ABDemo({ a, b, swing = 0 }) {
  const [which, setWhich] = useState('b')
  const cur = which === 'a' ? a : b
  const ref = useRef(cur); ref.current = cur
  const loop = usePattern(() => ref.current.pattern, () => ref.current.swing ?? swing)
  return (
    <DemoBox title="Compará">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <PlayButton playing={loop.playing} onClick={loop.toggle} />
        <Choice value={which} onChange={setWhich} options={[['a', a.label], ['b', b.label]]} />
      </div>
      <MiniGrid pattern={cur.pattern} active={loop.active} tags={cur.tags} />
      <p className="mt-2 text-sm text-muted-foreground">{cur.note} Cambiá entre las dos mientras suena.</p>
    </DemoBox>
  )
}

const HAT8 = row([0, 2, 4, 6, 8, 10, 12, 14])
export const BackbeatDemo = () => (
  <ABDemo
    a={{ label: 'Caja en 1 y 3', note: 'La caja cae junto con el bombo: suena trabado, sin "cabeceo".',
      pattern: { kick: row([0, 8]), snare: row([0, 8]), hihat: HAT8 } }}
    b={{ label: 'Caja en 2 y 4 (backbeat)', note: 'La caja en los tiempos 2 y 4: ahí bajás la cabeza.',
      pattern: { kick: row([0, 8]), snare: row([4, 12]), hihat: HAT8 }, tags: { snare: [4, 12] } }} />
)
export const SyncopationDemo = () => (
  <ABDemo
    a={{ label: 'Bombo solo en números', note: 'Todo cae en 1, 2, 3, 4: correcto pero predecible.',
      pattern: { kick: row([0, 8]), snare: row([4, 12]), hihat: HAT8 } }}
    b={{ label: 'Bombo sincopado', note: 'Los golpes marcados en celeste caen entre medio: eso es la síncopa.',
      pattern: { kick: row([0, 7, 10]), snare: row([4, 12]), hihat: HAT8 }, tags: { kick: [7, 10] } }} />
)
/** Imagen de apertura del capítulo de groove: máquina vs persona. */
export const GrooveHero = () => (
  <ABDemo
    a={{ label: '🤖 Rígido', note: 'Todo en los números y sin swing: suena a máquina.', swing: 0,
      pattern: { kick: row([0, 8]), snare: row([4, 12]), hihat: row([...Array(16).keys()]) } }}
    b={{ label: '🕺 Con groove', note: 'Bombo sincopado, backbeat y swing: dan ganas de moverse.', swing: 0.35,
      pattern: { kick: row([0, 7, 10]), snare: row([4, 12]), hihat: row([...Array(16).keys()]) }, tags: { kick: [7, 10], snare: [4, 12] } }} />
)

const ZONES = [[0, 'Cuadrado (0)'], [0.35, 'Groove (0.35)'], [0.8, 'Shuffle (0.8)']]

/** Swing: hi-hat en semicorcheas que se corre según el slider, con la línea de tiempo dibujada. */
export function SwingDemo({ initial = 0.35 }) {
  const [swing, setSwing] = useState(initial)
  const sw = useRef(swing); sw.current = swing
  const pat = { kick: row([0, 7, 10]), snare: row([4, 12]), hihat: row([...Array(16).keys()]) }
  const loop = usePattern(() => pat, () => sw.current)
  const zone = swing < 0.15 ? 'cuadrado' : swing <= 0.6 ? 'groove' : 'shuffle'
  const W = 400
  return (
    <DemoBox>
      <svg viewBox={`0 0 ${W} 90`} className="w-full max-w-lg" role="img" aria-label="Dónde cae cada golpe con swing">
        {[0, 1].map((beat) => [0, 1, 2, 3].map((s) => {
          const base = 20 + beat * 190 + s * 45
          const x = base + (s % 2 ? swing * 45 * 0.66 : 0)
          const i = beat * 4 + s
          return (
            <g key={i}>
              {s % 2 === 1 && <line x1={base} x2={base} y1="20" y2="62" stroke="#555" strokeDasharray="3 3" />}
              <line x1={x} x2={x} y1="20" y2="62" stroke={s % 2 ? 'var(--learn)' : '#ddd'} strokeWidth="4"
                opacity={loop.active % 8 === i ? 1 : 0.75} />
              <text x={x} y="80" fontSize="12" textAnchor="middle" fill={s % 2 ? 'var(--learn)' : '#ddd'}>{COUNT16(i)}</text>
            </g>
          )
        }))}
        <text x="0" y="12" fontSize="11" fill="#888">línea punteada = lugar "exacto" · celeste = dónde cae con swing</text>
      </svg>
      <div className="mt-2 space-y-3">
        <Slider min={0} max={1} step={0.01} value={[swing]} onValueChange={([v]) => setSwing(v)} aria-label="Swing" />
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <PlayButton playing={loop.playing} onClick={loop.toggle} />
          <Choice value={swing} onChange={setSwing} options={ZONES} />
          <span>Ahora: <b className="text-learn">{zone}</b></span>
        </div>
      </div>
    </DemoBox>
  )
}

/** El patrón de boom bap de ejemplo, con sus golpes clave marcados. */
export function BoomBapDemo() {
  const loop = usePattern(() => boomBap.tracks, () => boomBap.swing, boomBap.bpm)
  return (
    <DemoBox title="Escuchá un boom bap">
      <MiniGrid pattern={boomBap.tracks} active={loop.active} tags={{ kick: [7, 10], snare: [4, 12] }} />
      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <PlayButton playing={loop.playing} onClick={loop.toggle} />
        <span>{boomBap.bpm} BPM · swing {boomBap.swing} · celeste = backbeat y síncopa</span>
      </div>
    </DemoBox>
  )
}
