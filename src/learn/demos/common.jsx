import { useEffect, useRef, useState } from 'react'
import { Play, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { draw, startLoop, stopDemo } from '@/audio/demo'

/** Estado de una demo que suena en loop: playing, paso activo, start/stop. */
export function useLoop() {
  const [playing, setPlaying] = useState(false)
  const [active, setActive] = useState(-1)
  const token = useRef(null)
  useEffect(() => () => stopDemo(token.current), [])
  async function start(opts) {
    setPlaying(true)
    token.current = await startLoop({
      ...opts,
      onStep: (i, t) => { opts.onStep?.(i, t); draw(() => setActive(i), t) },
      onStop: () => { setPlaying(false); setActive(-1) },
    })
  }
  const stop = () => stopDemo(token.current)
  return { playing, active, start, stop, toggle: (opts) => (playing ? stop() : start(opts)) }
}

export function DemoBox({ title = 'Probalo', children, className }) {
  return (
    <div className={cn('rounded-lg border border-dashed border-learn/40 bg-background/60 p-4', className)}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-learn">🎧 {title}</p>
      {children}
    </div>
  )
}

export function PlayButton({ playing, onClick, children }) {
  return (
    <Button size="sm" variant={playing ? 'secondary' : 'default'} onClick={onClick}>
      {playing ? <Square /> : <Play />} {children ?? (playing ? 'Parar' : 'Escuchar')}
    </Button>
  )
}

export function Choice({ options, value, onChange }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-md bg-muted p-1">
      {options.map(([v, label]) => (
        <button key={String(v)} onClick={() => onChange(v)}
          className={cn('rounded px-2.5 py-1 text-xs', value === v ? 'bg-background text-foreground shadow' : 'text-muted-foreground hover:text-foreground')}>
          {label}
        </button>
      ))}
    </div>
  )
}

export const COUNT16 = (i) => (i % 4 === 0 ? String(i / 4 + 1) : ['e', '&', 'a'][(i % 4) - 1])
