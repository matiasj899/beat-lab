import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RichText, Term } from './Term.jsx'
import { countLabel } from './Sequencer.jsx'
import { TRACKS } from '../audio/engine.js'

const TOPIC_TITLES = {
  swing: 'Swing', bpm: 'Velocidad', audio: '¿Por qué hace falta un clic?', conteo: 'El conteo',
  kick: 'Kick', snare: 'Snare', hihat: 'Hi-hat', grid: 'La grilla',
  volumen: 'Volumen', paneo: 'Paneo', mute: 'Mute (M)', solo: 'Solo (S)', medidor: 'Medidor de nivel',
}

function Intro() {
  return (
    <ol className="list-decimal space-y-2 pl-4">
      <li>Apretá <kbd>A</kbd>, <kbd>S</kbd> y <kbd>D</kbd>: son el <Term k="kick">bombo</Term>, la <Term k="snare">caja</Term> y los <Term k="hihat">platillos</Term> de una batería.</li>
      <li>Tocá <b>Cargar ejemplo</b> y después <b>Play</b> para escuchar un beat de <Term k="boombap">boom bap</Term>.</li>
      <li>Cada fila es un instrumento y cada cuadradito un momento del <Term k="compas">compás</Term>. Naranja = suena.</li>
      <li>Las <span className="term">palabras subrayadas</span> se pueden clickear para ver qué significan.</li>
    </ol>
  )
}

export default function LessonCard({ focus, currentStep, pattern, lessons }) {
  let title = 'Empezá por acá'
  let body = null

  if (focus?.topic) {
    title = TOPIC_TITLES[focus.topic]
    body = lessons.topics[focus.topic]
  } else if (focus?.step != null) {
    const l = lessons.steps[focus.track]?.[focus.step]
    const on = pattern[focus.track][focus.step]
    title = `${focus.track} · paso ${focus.step + 1} (“${countLabel(focus.step)}”)`
    body = l && on ? `**${l.tag}.** ${l.text}`
      : on ? `Acá suena el {{${focus.track}|${focus.track}}}. Hacé clic para apagarlo.`
      : `Silencio. Hacé clic para que suene el {{${focus.track}|${focus.track}}} en este {{paso|paso}}.`
  } else if (currentStep >= 0) {
    const hits = TRACKS.filter((t) => pattern[t][currentStep] && lessons.steps[t]?.[currentStep])
    if (hits.length) {
      title = `Sonando: paso ${currentStep + 1} (“${countLabel(currentStep)}”)`
      body = hits.map((t) => `${t} → ${lessons.steps[t][currentStep].tag}`).join(' · ')
    }
  }

  return (
    <Card aria-live="polite" className="gap-2 self-start border-l-4 border-l-learn py-4">
      <CardHeader className="px-4"><CardTitle className="text-sm text-learn">{title}</CardTitle></CardHeader>
      <CardContent className="px-4 text-sm leading-relaxed">
        {body ? <Body text={body} /> : <Intro />}
      </CardContent>
    </Card>
  )
}

function Body({ text }) {
  const m = text.match(/^\*\*(.+?)\*\* (.*)$/s)
  return m ? <><b>{m[1]}</b> <RichText text={m[2]} /></> : <RichText text={text} />
}
