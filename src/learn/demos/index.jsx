// Qué ilustración/ejemplo interactivo acompaña a cada concepto y a cada capítulo.
import { BarDemo, PulseDemo, RhythmLayers, SubdivisionDemo, TimeSignature } from './rhythm.jsx'
import { DrumKit, SampleVsSynth } from './drums.jsx'
import { BackbeatDemo, BoomBapDemo, GridAnatomy, GrooveHero, LoopCircle, StepDemo, SwingDemo, SyncopationDemo } from './groove.jsx'
import { MelodyDemo, NoteDemo, OctaveDemo, PitchHero, QuantizeDemo, ScaleDemo } from './melody.jsx'

export const TERM_DEMOS = {
  pulso: () => <PulseDemo />,
  bpm: () => <PulseDemo slider />,
  compas: () => <BarDemo />,
  '4/4': () => <TimeSignature />,
  corchea: () => <SubdivisionDemo initial={2} />,
  semicorchea: () => <SubdivisionDemo initial={4} />,
  conteo: () => <SubdivisionDemo initial={4} />,
  kick: () => <DrumKit highlight="kick" />,
  snare: () => <DrumKit highlight="snare" />,
  hihat: () => <DrumKit highlight="hihat" />,
  sample: () => <SampleVsSynth />,
  paso: () => <StepDemo />,
  loop: () => <LoopCircle />,
  backbeat: () => <BackbeatDemo />,
  sincopa: () => <SyncopationDemo />,
  swing: () => <SwingDemo initial={0.35} />,
  cuadrado: () => <SwingDemo initial={0} />,
  groove: () => <SwingDemo initial={0.35} />,
  shuffle: () => <SwingDemo initial={0.8} />,
  boombap: () => <BoomBapDemo />,
  melodia: () => <MelodyDemo />,
  nota: () => <NoteDemo />,
  octava: () => <OctaveDemo />,
  escala: () => <ScaleDemo initial="mayor" />,
  tonica: () => <ScaleDemo initial="mayor" mode="tonica" />,
  pentatonica: () => <ScaleDemo initial="pentaMenor" root={9} mode="impro" />,
  metronomo: () => <BarDemo title="Escuchá un metrónomo" />,
  cuantizar: () => <QuantizeDemo />,
}

export const CHAPTER_HEROES = {
  ritmo: () => <RhythmLayers />,
  bateria: () => <DrumKit highlight="all" />,
  grilla: () => <GridAnatomy />,
  groove: () => <GrooveHero />,
  melodia: () => <PitchHero />,
}
