import Pad from './Pad.jsx'
import { Term } from './Term.jsx'
import TrackHeader from './TrackHeader.jsx'
import TrackMixer from './TrackMixer.jsx'
import { plain } from '@/learn/glossary'
import { TRACKS } from '../audio/engine.js'

const COUNT = ['e', '&', 'a']
export const countLabel = (i) => (i % 4 === 0 ? String(i / 4 + 1) : COUNT[(i % 4) - 1])
export const KEYS = { kick: 'A', snare: 'S', hihat: 'D' }

export default function Sequencer({ pattern, currentStep, onToggle, learn, lessons, onHover, flash, sounds, onSound, failed, mix, onMix }) {
  const anySolo = Object.values(mix).some((c) => c.solo)
  return (
    <div className="seq-grid">
      {learn && (
        <div className="row ruler" onMouseEnter={() => onHover({ topic: 'conteo' })}>
          <span className="text-left"><Term k="conteo">¿1 e & a?</Term></span>
          {[...Array(16).keys()].map((i) => (
            <span key={i} className={i % 4 === 0 ? 'beatnum' : ''}>{countLabel(i)}</span>
          ))}
          <span className="mix-head"><span>M S</span><Term k="volumen">Vol</Term><Term k="paneo">Pan</Term></span>
        </div>
      )}
      {TRACKS.map((t) => (
        <div className="row" key={t}>
          <TrackHeader track={t} keyName={KEYS[t]} sound={sounds[t]} onSound={onSound} failed={failed}
            flash={flash[t]} learn={learn} onHover={onHover} />
          {pattern[t].map((on, i) => {
            const lesson = learn && on ? lessons.steps[t]?.[i] : null
            return (
              <Pad key={i} active={!!on} current={i === currentStep} beat={i % 4 === 0}
                lesson={lesson && { tag: lesson.tag, text: plain(lesson.text) }}
                label={`${t}, paso ${i + 1}, ${on ? 'activo' : 'vacío'}`}
                onClick={() => onToggle(t, i)}
                onHover={() => learn && onHover({ track: t, step: i })} />
            )
          })}
          <TrackMixer track={t} ch={mix[t]} anySolo={anySolo} learn={learn} onHover={onHover}
            onChange={(patch) => onMix(t, patch)} />
        </div>
      ))}
    </div>
  )
}
