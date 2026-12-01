import { useEffect, useRef, useState } from 'react'
import { Mic, Square, Volume2, VolumeX, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Term } from './Term.jsx'
import * as engine from '../audio/engine.js'
import * as mic from '../audio/mic.js'
import { framesToNotes, freqToMidi, noteName, NOTE_NAMES, SCALES } from '../audio/melody.js'

const sel = 'h-9 rounded-md border border-input bg-background px-2 text-sm'

export default function HumPanel({ learn, ensurePlaying, totalStep, playing }) {
  const [phase, setPhase] = useState('idle') // idle | countin | rec
  const [bars, setBars] = useState(2)
  const [count, setCount] = useState(0)
  const [progress, setProgress] = useState(0)
  const [live, setLive] = useState(null)
  const [error, setError] = useState(null)
  const [instrument, setInstrument] = useState('guitarra')
  const [scale, setScale] = useState('pentaMenor')
  const [root, setRoot] = useState('auto')
  const [octave, setOctave] = useState(0)
  const [metro, setMetro] = useState(true)
  const [muted, setMuted] = useState(false)
  const [take, setTake] = useState(null) // { frames, t0, stepSec, length }
  const [result, setResult] = useState({ notes: [], root: null })
  const stopRef = useRef(null)

  useEffect(() => engine.setInstrument(instrument), [instrument])
  useEffect(() => engine.setMelodyMuted(muted), [muted])

  // Recalcula las notas cuando cambia la escala, tónica u octava (sin volver a grabar).
  useEffect(() => {
    if (!take) return
    const r = framesToNotes(take.frames, { ...take, scale, root, octave })
    setResult(r)
    engine.setMelody(r.notes, take.length)
  }, [take, scale, root, octave])

  useEffect(() => () => { stopRef.current?.(); mic.closeMic() }, [])

  async function record() {
    setError(null)
    try { await mic.openMic() } catch {
      setError('No pude usar el micrófono. Revisá que el navegador tenga permiso (ícono del candado en la barra de direcciones).')
      return
    }
    await ensurePlaying()
    engine.setMetronome(metro)
    const frames = []
    const stopListen = mic.listen((f) => {
      frames.push(f)
      const ok = f.clarity > 0.85 && f.rms > 0.01 && f.freq > 65 && f.freq < 1100
      setLive(ok ? Math.round(freqToMidi(f.freq)) : null)
    })
    const stepSec = engine.stepSeconds()
    const length = bars * 16
    const recSec = length * stepSec
    let t0 = null
    const wait = engine.atNextBar((time) => { t0 = time })
    const begin = performance.now() + wait * 1000
    setPhase('countin')
    const ui = setInterval(() => {
      const left = (begin - performance.now()) / 1000
      if (left > 0) { setCount(Math.ceil(left / (stepSec * 4))); return }
      setPhase('rec'); setProgress(Math.min(1, -left / recSec))
    }, 50)
    const end = setTimeout(finish, (wait + recSec + 0.2) * 1000)
    function finish() {
      clearInterval(ui); clearTimeout(end); stopListen()
      engine.setMetronome(false)
      setPhase('idle'); setLive(null); setProgress(0)
      if (t0 != null) setTake({ frames, t0, stepSec, length })
      stopRef.current = null
    }
    stopRef.current = finish
  }

  function clear() { setTake(null); setResult({ notes: [], root: null }); engine.setMelody([], 16) }

  const length = take?.length ?? bars * 16
  const playhead = playing && take ? totalStep % length : -1
  const busy = phase !== 'idle'

  return (
    <Card className="mt-6 gap-3 py-4">
      <CardHeader className="px-4">
        <CardTitle className="text-base">🎤 Tarareá una {learn ? <Term k="melodia">melodía</Term> : 'melodía'}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 px-4 text-sm">
        {learn && !take && (
          <ol className="list-decimal space-y-1 pl-4 text-muted-foreground">
            <li>Usá auriculares si podés, así el beat no se mete en el micrófono.</li>
            <li>Apretá <b>Grabar</b>. Vas a escuchar un {<Term k="metronomo">metrónomo</Term>} y una cuenta regresiva de 4 tiempos.</li>
            <li>Cuando diga "¡Ahora!", tarareá con "na-na" o "du-du". Una sola voz, sin letra.</li>
            <li>La app detecta cada {<Term k="nota">nota</Term>}, la acomoda a la grilla ({<Term k="cuantizar">cuantizar</Term>}) y la toca con el instrumento que elijas.</li>
          </ol>
        )}

        <div className="flex flex-wrap items-center gap-3">
          {busy ? (
            <Button variant="destructive" onClick={() => stopRef.current?.()}><Square /> Parar</Button>
          ) : (
            <Button onClick={record}><Mic /> {take ? 'Grabar de nuevo' : 'Grabar'}</Button>
          )}
          <label className="flex items-center gap-2">Largo
            <select className={sel} value={bars} disabled={busy} onChange={(e) => setBars(+e.target.value)}>
              {[1, 2, 4].map((b) => <option key={b} value={b}>{b} compás{b > 1 ? 'es' : ''}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={metro} disabled={busy} onChange={(e) => setMetro(e.target.checked)} />
            {learn ? <Term k="metronomo">Metrónomo</Term> : 'Metrónomo'}
          </label>
          <span className="ml-auto min-w-40 text-right">
            {phase === 'countin' && <b className="text-2xl text-primary">{count > 0 ? count : '¡Ahora!'}</b>}
            {phase === 'rec' && <><span className="text-red-400">● grabando</span> <b className="text-xl">{live != null ? noteName(live) : '—'}</b></>}
          </span>
        </div>

        {phase === 'rec' && (
          <div className="h-1 overflow-hidden rounded bg-muted">
            <div className="h-full bg-red-400" style={{ width: `${progress * 100}%` }} />
          </div>
        )}
        {error && <p className="text-destructive">{error}</p>}

        {take && (
          <>
            <PitchRoll notes={result.notes} length={length} playhead={playhead} onNote={engine.playNote} />
            <p className="text-muted-foreground">
              {result.notes.length
                ? `${result.notes.length} notas: ${result.notes.map((n) => noteName(n.midi)).join(' · ')}`
                : 'No detecté notas. Probá más fuerte, más cerca del micrófono o en un lugar con menos ruido.'}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2">Instrumento
                <select className={sel} value={instrument} onChange={(e) => setInstrument(e.target.value)}>
                  {Object.entries(engine.INSTRUMENTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </label>
              <label className="flex items-center gap-2">{learn ? <Term k="escala">Escala</Term> : 'Escala'}
                <select className={sel} value={scale} onChange={(e) => setScale(e.target.value)}>
                  {Object.entries(SCALES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </label>
              {scale !== 'libre' && (
                <label className="flex items-center gap-2">{learn ? <Term k="tonica">Tónica</Term> : 'Tónica'}
                  <select className={sel} value={root} onChange={(e) => setRoot(e.target.value === 'auto' ? 'auto' : +e.target.value)}>
                    <option value="auto">Auto{root === 'auto' && result.root != null ? ` (${NOTE_NAMES[result.root]})` : ''}</option>
                    {NOTE_NAMES.map((n, i) => <option key={i} value={i}>{n}</option>)}
                  </select>
                </label>
              )}
              <label className="flex items-center gap-2">{learn ? <Term k="octava">Octava</Term> : 'Octava'}
                <select className={sel} value={octave} onChange={(e) => setOctave(+e.target.value)}>
                  {[-1, 0, 1, 2].map((o) => <option key={o} value={o}>{o > 0 ? `+${o}` : o}</option>)}
                </select>
              </label>
              <Button variant="outline" size="icon" aria-label={muted ? 'Activar melodía' : 'Silenciar melodía'} onClick={() => setMuted(!muted)}>
                {muted ? <VolumeX /> : <Volume2 />}
              </Button>
              <Button variant="outline" size="icon" aria-label="Borrar melodía" onClick={clear}><Trash2 /></Button>
            </div>
            {learn && scale === 'pentaMenor' && (
              <p className="text-muted-foreground">Estás usando la <Term k="pentatonica">pentatónica menor</Term>: probá cambiar a "Libre" para escuchar lo que cantaste sin corregir.</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

/** Mini piano roll: cada barra es una nota; más arriba = más agudo. Clic en una nota para escucharla. */
function PitchRoll({ notes, length, playhead, onNote }) {
  const mids = notes.map((n) => n.midi)
  const lo = Math.min(...mids, 60) - 2
  const hi = Math.max(lo + 12, Math.max(...mids, 60) + 2)
  const rows = hi - lo + 1
  const W = 12, H = 10, L = 34
  return (
    <svg viewBox={`0 0 ${L + length * W} ${rows * H}`} className="w-full rounded bg-[#1a1a1a]" role="img"
      aria-label={`Melodía de ${notes.length} notas`}>
      {[...Array(rows).keys()].map((r) => {
        const midi = hi - r
        const black = [1, 3, 6, 8, 10].includes(midi % 12)
        return (
          <g key={r}>
            <rect x={L} y={r * H} width={length * W} height={H} fill={black ? '#161616' : '#1f1f1f'} />
            {midi % 12 === 0 || midi % 12 === 9 ? (
              <text x={2} y={r * H + H - 2} fontSize="8" fill="#888">{noteName(midi)}</text>
            ) : null}
          </g>
        )
      })}
      {[...Array(length + 1).keys()].filter((i) => i % 4 === 0).map((i) => (
        <line key={i} x1={L + i * W} x2={L + i * W} y1={0} y2={rows * H} stroke={i % 16 === 0 ? '#555' : '#2e2e2e'} />
      ))}
      {notes.map((n, i) => (
        <rect key={i} x={L + n.step * W + 1} y={(hi - n.midi) * H + 1} width={n.dur * W - 2} height={H - 2} rx="2"
          fill={playhead >= n.step && playhead < n.step + n.dur ? '#fff' : 'var(--learn)'}
          className="cursor-pointer" onClick={() => onNote(n.midi)}>
          <title>{noteName(n.midi)}</title>
        </rect>
      ))}
      {playhead >= 0 && <rect x={L + playhead * W} y={0} width={W} height={rows * H} fill="#ffffff14" />}
    </svg>
  )
}
