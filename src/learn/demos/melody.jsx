import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { clickAt, draw, drumAt, noteAt, noteNow } from '@/audio/demo'
import { NOTE_NAMES, SCALES, noteName } from '@/audio/melody'
import { Choice, DemoBox, PlayButton, useLoop } from './common.jsx'

const isBlack = (m) => [1, 3, 6, 8, 10].includes(m % 12)
const inScale = (m, root, iv) => iv && iv.includes((((m - root) % 12) + 12) % 12)

/** Teclado de piano en SVG. scale = {root, intervals} resalta notas; active = notas sonando. */
export function Keyboard({ from = 48, to = 71, scale, active = [], onKey = noteNow, labels = true }) {
  const whites = []
  for (let m = from; m <= to; m++) if (!isBlack(m)) whites.push(m)
  const W = 30, H = 110
  const color = (m) => {
    const black = isBlack(m)
    if (active.includes(m)) return 'var(--learn)'
    if (scale && (m - scale.root) % 12 === 0) return black ? '#c27a12' : '#f5c27a'
    if (scale && inScale(m, scale.root, scale.intervals)) return black ? '#2a7f8f' : '#cdeff6'
    return black ? '#1a1a1a' : '#eeeeee'
  }
  const key = (m, x, w, h) => (
    <rect key={m} x={x} y={0} width={w} height={h} rx="3" fill={color(m)} stroke="#555" className="cursor-pointer"
      onClick={() => onKey(m)}><title>{noteName(m)}</title></rect>
  )
  return (
    <svg viewBox={`0 0 ${whites.length * W} ${H + 4}`} className="w-full max-w-xl select-none" role="img" aria-label="Teclado de piano">
      {whites.map((m, i) => key(m, i * W, W - 1, H))}
      {labels && whites.map((m, i) => (
        <text key={'t' + m} x={i * W + W / 2} y={H - 8} fontSize="9" textAnchor="middle" fill="#333" pointerEvents="none">
          {NOTE_NAMES[m % 12]}{m % 12 === 0 ? Math.floor(m / 12) - 1 : ''}
        </text>
      ))}
      {whites.map((m, i) => (isBlack(m + 1) && m + 1 <= to ? key(m + 1, i * W + W * 0.66, W * 0.66, H * 0.6) : null))}
    </svg>
  )
}

/** Imagen de apertura del capítulo de melodía: grave a la izquierda, agudo a la derecha. */
export function PitchHero() {
  const [last, setLast] = useState(null)
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs text-muted-foreground"><span>← más grave</span><span>más agudo →</span></div>
      <Keyboard from={48} to={83} active={last != null ? [last] : []} onKey={(m) => { noteNow(m); setLast(m) }} />
      <p className="text-sm text-muted-foreground">
        Tocá las teclas: cada una es una nota distinta. {last != null && <>Última: <b className="text-learn">{noteName(last)}</b></>}
      </p>
    </div>
  )
}

/** Hook para tocar una secuencia de notas una vez, iluminando la que suena. */
function useSequence() {
  const loop = useLoop()
  const play = (notes, stepSec = 0.35, onStep) => loop.start({
    length: notes.length, once: true, stepDur: () => stepSec,
    onStep: (i, t) => { if (notes[i] != null) noteAt(notes[i], t, stepSec * 0.9); onStep?.(i, t) },
  })
  return { ...loop, play }
}

export function NoteDemo() {
  const [last, setLast] = useState(60)
  return (
    <DemoBox>
      <div className="flex flex-wrap items-center gap-6">
        <Keyboard from={60} to={71} active={[last]} onKey={(m) => { noteNow(m); setLast(m) }} />
        <div className="text-center">
          <div className="text-4xl font-bold text-learn">{NOTE_NAMES[last % 12]}</div>
          <div className="text-xs text-muted-foreground">{noteName(last)}</div>
        </div>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Las teclas negras son los "#": un pasito más agudo que la blanca de su izquierda.</p>
    </DemoBox>
  )
}

export function OctaveDemo() {
  const seq = useSequence()
  const [pair, setPair] = useState([57, 69])
  const run = (p) => { setPair(p); seq.play([p[0], p[1], p[0], p[1]], 0.5) }
  const active = seq.active >= 0 ? [pair[seq.active % 2]] : pair
  return (
    <DemoBox>
      <Keyboard from={48} to={83} active={active} />
      <div className="mt-3 flex flex-wrap gap-2">
        <PlayButton playing={seq.playing} onClick={() => run([57, 69])}>La3 → La4</PlayButton>
        <PlayButton playing={false} onClick={() => run([48, 60])}>Do3 → Do4</PlayButton>
        <PlayButton playing={false} onClick={() => run([60, 72])}>Do4 → Do5</PlayButton>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Las dos teclas iluminadas son la misma nota: una suena "igual pero más aguda".</p>
    </DemoBox>
  )
}

const SCALE_OPTS = Object.entries(SCALES).filter(([k]) => k !== 'libre').map(([k, v]) => [k, v.label])

/** Escala sobre el teclado: tocarla, cambiar tónica, terminar en la tónica, improvisar. */
export function ScaleDemo({ initial = 'mayor', root: initialRoot = 0, mode = 'basic' }) {
  const [scale, setScale] = useState(initial)
  const [root, setRoot] = useState(initialRoot)
  const seq = useSequence()
  const impro = useLoop()
  const [lit, setLit] = useState([])
  const iv = SCALES[scale].intervals
  const base = 60 + root - (root > 6 ? 12 : 0)
  const notes = [...iv.map((x) => base + x), base + 12]
  const ref = useRef({ notes, last: base }); ref.current.notes = notes

  const playScale = () => seq.play(notes, 0.3)
  const ending = (onRoot) => {
    const phrase = [notes[2], notes[1], notes[3], notes[2], notes[1]]
    seq.play([...phrase, onRoot ? notes[0] : notes[1], null], 0.4)
  }
  const improvise = () => impro.toggle({
    length: 16, stepDur: () => 60 / 90 / 4,
    onStep: (i, t) => {
      if (i % 4 === 0) drumAt(i % 8 === 0 ? 'kick' : 'snare', t)
      if (i % 2 === 0) drumAt('hihat', t)
      if (Math.random() < 0.55) {
        const n = ref.current.notes
        const m = n[Math.floor(Math.random() * n.length)]
        noteAt(m, t, 0.2); draw(() => setLit([m]), t)
      }
    },
  })
  const active = seq.active >= 0 && notes[seq.active] != null ? [notes[seq.active]] : impro.playing ? lit : []

  return (
    <DemoBox>
      <div className="mb-3 flex flex-wrap gap-2">
        <Choice value={scale} onChange={setScale} options={SCALE_OPTS} />
        <label className="flex items-center gap-2 text-sm">Tónica
          <select className="h-8 rounded-md border bg-background px-2" value={root} onChange={(e) => setRoot(+e.target.value)}>
            {NOTE_NAMES.map((n, i) => <option key={i} value={i}>{n}</option>)}
          </select>
        </label>
      </div>
      <Keyboard from={55} to={84} scale={{ root, intervals: iv }} active={active} />
      <p className="my-2 text-xs text-muted-foreground">
        <span className="mr-3"><span className="mr-1 inline-block size-3 rounded-sm bg-[#f5c27a]" />tónica</span>
        <span><span className="mr-1 inline-block size-3 rounded-sm bg-[#cdeff6]" />notas de la escala</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <PlayButton playing={seq.playing} onClick={playScale}>Tocar la escala</PlayButton>
        {mode === 'tonica' && <>
          <PlayButton playing={false} onClick={() => ending(true)}>Frase que termina en la tónica</PlayButton>
          <PlayButton playing={false} onClick={() => ending(false)}>Frase que NO termina en la tónica</PlayButton>
        </>}
        {mode === 'impro' && <PlayButton playing={impro.playing} onClick={improvise}>{impro.playing ? 'Parar' : 'Improvisar al azar'}</PlayButton>}
      </div>
      {mode === 'tonica' && <p className="mt-2 text-sm text-muted-foreground">La primera suena "terminada"; la segunda queda en el aire, como una pregunta.</p>}
      {mode === 'impro' && <p className="mt-2 text-sm text-muted-foreground">La app elige notas al azar de la escala... y aun así nunca suena mal.</p>}
    </DemoBox>
  )
}

// "Estrellita, ¿dónde estás?" (canción tradicional): ritmo + altura.
const TWINKLE = [60, 60, 67, 67, 69, 69, 67, null, 65, 65, 64, 64, 62, 62, 60, null]

export function MelodyDemo() {
  const seq = useSequence()
  const lo = 59, hi = 70, W = 22, H = 9
  return (
    <DemoBox>
      <svg viewBox={`0 0 ${TWINKLE.length * W} ${(hi - lo + 1) * H}`} className="w-full rounded bg-[#1a1a1a]" role="img"
        aria-label="Melodía de Estrellita dibujada: más arriba es más agudo">
        {TWINKLE.map((m, i) => m != null && (
          <rect key={i} x={i * W + 2} y={(hi - m) * H} width={W - 4} height={H - 1} rx="2"
            fill={seq.active === i ? '#fff' : 'var(--learn)'} />
        ))}
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <PlayButton playing={seq.playing} onClick={() => (seq.playing ? seq.stop() : seq.play(TWINKLE, 0.38))}>Estrellita</PlayButton>
        <span className="text-sm text-muted-foreground">Cada barrita es una nota: hacia la derecha pasa el tiempo, hacia arriba es más agudo.</span>
      </div>
    </DemoBox>
  )
}

// Ocho golpes "tocados a mano": corridos un poco antes o después de su lugar.
const OFFSETS = [0.3, -0.35, 0.2, -0.25, 0.4, -0.15, 0.25, -0.4]

export function QuantizeDemo() {
  const [q, setQ] = useState(false)
  const qRef = useRef(q); qRef.current = q
  const loop = useLoop()
  const toggle = () => loop.toggle({
    length: 16, stepDur: () => 60 / 90 / 4,
    onStep: (i, t) => {
      if (i % 4 === 0) clickAt(i === 0, t)
      if (i % 2 === 0) drumAt('snare', t + (qRef.current ? 0 : OFFSETS[i / 2] * (60 / 90 / 4)))
    },
  })
  const X = (i) => 20 + i * 46
  return (
    <DemoBox>
      <svg viewBox="0 0 380 80" className="w-full max-w-lg" role="img" aria-label="Golpes antes y después de cuantizar">
        {[...Array(8).keys()].map((i) => (
          <g key={i}>
            <line x1={X(i)} x2={X(i)} y1="10" y2="60" stroke="#444" />
            {!q && <line x1={X(i) + OFFSETS[i] * 23} x2={X(i)} y1="35" y2="35" stroke="var(--learn)" strokeDasharray="2 2" />}
            <circle cx={q ? X(i) : X(i) + OFFSETS[i] * 23} cy="35" r="8"
              fill={loop.active === i * 2 ? '#fff' : 'var(--primary)'} className="transition-all duration-500" />
          </g>
        ))}
        <text x="0" y="76" fontSize="11" fill="#888">líneas grises = la grilla · círculos = tus golpes</text>
      </svg>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <PlayButton playing={loop.playing} onClick={toggle} />
        <Choice value={q} onChange={setQ} options={[[false, 'Como lo tocaste'], [true, 'Cuantizado']]} />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Sin cuantizar, los golpes "tropiezan" con el metrónomo. Cuantizado, cada uno salta a su línea.</p>
    </DemoBox>
  )
}
