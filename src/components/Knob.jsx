import { useRef } from 'react'
import { cn } from '@/lib/utils'
import { clamp, dragValue, roundTo, toAngle } from '@/lib/knob'

/**
 * Perilla: arrastrá hacia arriba/abajo (Shift = fino), flechas del teclado, doble clic vuelve al valor inicial.
 * bipolar: el arco sale del centro (para paneo).
 */
export default function Knob({ value, onChange, min, max, step = 0.1, defaultValue = 0, label, format, bipolar = false, size = 30, className, onFocus }) {
  const drag = useRef(null)
  const set = (v) => onChange(roundTo(clamp(v, min, max), step))

  function down(e) {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { y: e.clientY, v: value }
  }
  function move(e) {
    if (!drag.current) return
    set(dragValue(drag.current.v, drag.current.y - e.clientY, min, max, e.shiftKey))
  }
  function key(e) {
    const big = (max - min) / 10
    const d = { ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step, PageUp: big, PageDown: -big }[e.key]
    if (d != null) { e.preventDefault(); set(value + d * (e.shiftKey ? 1 : 5)) }
    if (e.key === 'Home') set(min)
    if (e.key === 'End') set(max)
  }

  const r = size / 2 - 3
  const c = size / 2
  const pt = (deg) => [c + r * Math.sin((deg * Math.PI) / 180), c - r * Math.cos((deg * Math.PI) / 180)]
  const arc = (a0, a1) => {
    const [x0, y0] = pt(a0), [x1, y1] = pt(a1)
    return `M${x0} ${y0} A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${x1} ${y1}`
  }
  const a = toAngle(value, min, max)
  const from = bipolar ? 0 : -135
  const [px, py] = pt(a)

  return (
    <div role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}
      aria-valuetext={format ? format(value) : String(value)} title={`${label}: ${format ? format(value) : value} · arrastrá, flechas o doble clic`}
      className={cn('cursor-ns-resize touch-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}
      onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)}
      onDoubleClick={() => set(defaultValue)} onKeyDown={key} onFocus={onFocus} onMouseEnter={onFocus}>
      <svg width={size} height={size} aria-hidden="true">
        <path d={arc(-135, 135)} stroke="#3a3a3a" strokeWidth="3" fill="none" strokeLinecap="round" />
        {Math.abs(a - from) > 0.5 && <path d={arc(Math.min(from, a), Math.max(from, a))} stroke="var(--learn)" strokeWidth="3" fill="none" strokeLinecap="round" />}
        <circle cx={c} cy={c} r={r - 4} fill="#262626" />
        <line x1={c} y1={c} x2={c + (px - c) * 0.7} y2={c + (py - c) * 0.7} stroke="#eee" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  )
}
