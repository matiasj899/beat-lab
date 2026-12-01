import { useEffect, useRef, useState } from 'react'
import { RichText } from '../components/Term.jsx'
import { KEYS } from '../components/Sequencer.jsx'
import * as engine from '../audio/engine.js'
import Sequencer from '../components/Sequencer.jsx'
import { DEFAULT_CHANNEL } from '../components/TrackMixer.jsx'
import * as mixer from '../audio/mixer.js'
import Transport from '../components/Transport.jsx'
import HumPanel from '../components/HumPanel.jsx'
import LessonCard from '../components/LessonCard.jsx'
import { GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Toggle } from '@/components/ui/toggle'
import boomBap from '../patterns/boom-bap.json'

const flatMix = () => Object.fromEntries(engine.TRACKS.map((t) => [t, { ...DEFAULT_CHANNEL }]))
const empty = () => Object.fromEntries(engine.TRACKS.map((t) => [t, Array(engine.STEPS).fill(0)]))

export default function Studio({ hidden }) {
  const [pattern, setPattern] = useState(empty)
  const [bpm, setBpm] = useState(90)
  const [swing, setSwing] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [step, setStep] = useState(-1)
  const [totalStep, setTotalStep] = useState(0)
  const [learn, setLearn] = useState(true)
  const [focus, setFocus] = useState(null)
  const [audioHint, setAudioHint] = useState(false)
  const [flash, setFlash] = useState({})
  const [sounds, setSounds] = useState(engine.getSounds)
  const [loading, setLoading] = useState('')
  const [failed, setFailed] = useState([])
  const [mix, setMix] = useState(flatMix)
  const patternRef = useRef(pattern)
  patternRef.current = pattern

  // Cargar los samples al abrir el Estudio. Si alguno falla, esa pista usa el sonido sintetizado.
  useEffect(() => {
    engine.loadSamples((done, total, bad) => setLoading(done < total ? `${done}/${total}` : ''))
      .then((bad) => {
        setFailed(bad)
        const fixed = Object.fromEntries(Object.entries(engine.getSounds()).map(([t, id]) => [t, bad.includes(id) ? 'synth' : id]))
        Object.entries(fixed).forEach(([t, id]) => engine.setSound(t, id))
        setSounds(fixed)
      })
  }, [])

  useEffect(() => mixer.applyMix(mix), [mix])
  const changeMix = (track, patch) => setMix((m) => ({ ...m, [track]: { ...m[track], ...patch } }))

  function changeSound(track, id) { engine.setSound(track, id); setSounds(engine.getSounds()) }

  useEffect(() => engine.setBpm(bpm), [bpm])
  useEffect(() => engine.setSwing(swing), [swing])

  // Teclado: A = kick, S = snare, D = hi-hat. Para tocar encima del beat o practicar sin la grilla.
  useEffect(() => {
    const byKey = Object.fromEntries(Object.entries(KEYS).map(([t, k]) => [k.toLowerCase(), t]))
    function onKey(e) {
      const t = byKey[e.key.toLowerCase()]
      if (e.target.closest?.('input, textarea, select')) return
      if (!t || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      engine.hit(t)
      setAudioHint(true)
      setFlash((f) => ({ ...f, [t]: true }))
      setTimeout(() => setFlash((f) => ({ ...f, [t]: false })), 120)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function onStep(i, total) { setStep(i); setTotalStep(total) }

  async function ensurePlaying() {
    engine.init(() => patternRef.current, onStep)
    if (engine.isPlaying()) return
    engine.setBpm(bpm); engine.setSwing(swing)
    await engine.play()
    setPlaying(true)
  }

  async function togglePlay() {
    engine.init(() => patternRef.current, onStep)
    engine.setBpm(bpm); engine.setSwing(swing)
    if (playing) { engine.stop(); setStep(-1) } else {
      if (!audioHint && learn) setAudioHint(true)
      await engine.play()
    }
    setPlaying(!playing)
  }

  function toggle(track, i) {
    setPattern((p) => ({ ...p, [track]: p[track].map((v, j) => (j === i ? 1 - v : v)) }))
  }

  function loadBoomBap() {
    setPattern(structuredClone(boomBap.tracks))
    setBpm(boomBap.bpm); setSwing(boomBap.swing)
    setMix(Object.fromEntries(engine.TRACKS.map((t) => [t, { ...DEFAULT_CHANNEL, ...boomBap.mix?.[t] }])))
  }

  const hover = learn ? setFocus : () => {}

  return (
    <main className={learn ? 'learning' : ''} hidden={hidden}>
      <header className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Estudio</h2>
        <Toggle variant="outline" pressed={learn} className="data-[state=on]:text-learn data-[state=on]:border-learn"
          onPressedChange={(v) => { setLearn(v); setFocus(null) }}>
          <GraduationCap /> Aprender
        </Toggle>
      </header>
      <Transport playing={playing} onToggle={togglePlay} bpm={bpm} onBpm={setBpm} swing={swing}
        onSwing={setSwing} learn={learn} bpmRange={boomBap.bpmRange} onHover={hover} />
      {loading && <p className="hint">Cargando sonidos {loading}…</p>}
      {learn && audioHint && <p className="hint">🔈 <RichText text={boomBap.lessons.topics.audio} /></p>}
      <div className="workspace">
        <Sequencer pattern={pattern} currentStep={step} onToggle={toggle} flash={flash}
          sounds={sounds} onSound={changeSound} failed={failed} mix={mix} onMix={changeMix}
          learn={learn} lessons={boomBap.lessons} onHover={hover} />
        {learn && <LessonCard focus={focus} currentStep={step} pattern={pattern} lessons={boomBap.lessons} />}
      </div>
      <div className="my-5 flex gap-2">
        <Button variant="secondary" onClick={loadBoomBap}>Cargar ejemplo: {boomBap.name}</Button>
        <Button variant="outline" onClick={() => setPattern(empty())}>Limpiar</Button>
        <Button variant="ghost" onClick={() => setMix(flatMix())}>Mezcla en cero</Button>
      </div>
      <HumPanel learn={learn} ensurePlaying={ensurePlaying} totalStep={totalStep} playing={playing} />
    </main>
  )
}
