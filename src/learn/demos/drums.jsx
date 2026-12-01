import { useState } from 'react'
import { audition, hit } from '@/audio/engine'
import { defaultChoice } from '@/audio/samples'

const PARTS = {
  kick: { label: 'Kick · bombo', key: 'A', sound: '"bum"' },
  snare: { label: 'Snare · caja', key: 'S', sound: '"pa"' },
  hihat: { label: 'Hi-hat · platillos', key: 'D', sound: '"ts"' },
}

/** Dibujo de una batería con las 3 piezas; clic en cada una para escucharla. */
export function DrumKit({ highlight = 'all' }) {
  const [flash, setFlash] = useState(null)
  const on = (p) => highlight === 'all' || highlight === p
  const fill = (p) => (flash === p ? 'var(--learn)' : on(p) ? 'var(--primary)' : '#3a3a3a')
  const stroke = (p) => (on(p) ? '#fff' : '#555')
  function play(p) { hit(p); setFlash(p); setTimeout(() => setFlash(null), 150) }
  const part = (p, children) => (
    <g role="button" tabIndex={0} aria-label={`Tocar ${PARTS[p].label}`} className="cursor-pointer"
      onClick={() => play(p)} onKeyDown={(e) => e.key === 'Enter' && play(p)} opacity={on(p) ? 1 : 0.55}>
      {children}
    </g>
  )
  return (
    <div>
      <svg viewBox="0 0 360 230" className="w-full max-w-md" role="img" aria-label="Batería: bombo, caja y platillos">
        {part('hihat', <>
          <line x1="285" y1="70" x2="285" y2="200" stroke="#777" strokeWidth="3" />
          <line x1="265" y1="200" x2="305" y2="200" stroke="#777" strokeWidth="3" />
          <ellipse cx="285" cy="62" rx="52" ry="9" fill={fill('hihat')} stroke={stroke('hihat')} />
          <ellipse cx="285" cy="72" rx="52" ry="9" fill={fill('hihat')} stroke={stroke('hihat')} opacity="0.85" />
          <text x="285" y="40" textAnchor="middle" fontSize="12" fill="#ddd">{PARTS.hihat.label}</text>
        </>)}
        {part('snare', <>
          <line x1="200" y1="150" x2="200" y2="200" stroke="#777" strokeWidth="3" />
          <rect x="160" y="118" width="80" height="32" fill={fill('snare')} stroke={stroke('snare')} />
          <ellipse cx="200" cy="118" rx="40" ry="10" fill="#e9e9e9" stroke={stroke('snare')} />
          <ellipse cx="200" cy="150" rx="40" ry="10" fill={fill('snare')} stroke={stroke('snare')} />
          <text x="200" y="98" textAnchor="middle" fontSize="12" fill="#ddd">{PARTS.snare.label}</text>
        </>)}
        {part('kick', <>
          <circle cx="90" cy="140" r="68" fill={fill('kick')} stroke={stroke('kick')} strokeWidth="3" />
          <circle cx="90" cy="140" r="52" fill="#1d1d1d" stroke={stroke('kick')} />
          <text x="90" y="146" textAnchor="middle" fontSize="16" fontWeight="700" fill="#eee">bum</text>
          <text x="90" y="226" textAnchor="middle" fontSize="12" fill="#ddd">{PARTS.kick.label}</text>
        </>)}
      </svg>
      <p className="text-sm text-muted-foreground">
        Hacé clic en cada pieza o apretá{' '}
        {Object.entries(PARTS).filter(([p]) => on(p)).map(([p, v]) => (
          <span key={p} className="mr-2"><kbd>{v.key}</kbd> {v.sound}</span>
        ))}
      </p>
    </div>
  )
}

/** Comparar el mismo golpe sintetizado vs. sample (grabación real). */
export function SampleVsSynth() {
  const rows = [['kick', 'Bombo'], ['snare', 'Caja'], ['hihat', 'Platillos']]
  return (
    <div className="space-y-2 rounded-lg border border-dashed border-learn/40 bg-background/60 p-4">
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-learn">🎧 Compará</p>
      {rows.map(([t, name]) => (
        <div key={t} className="flex flex-wrap items-center gap-2 text-sm">
          <span className="w-20">{name}</span>
          <button className="rounded-md border px-3 py-1 hover:border-learn" onClick={() => audition(t, 'synth')}>🤖 Sintetizado</button>
          <button className="rounded-md border px-3 py-1 hover:border-learn" onClick={() => audition(t, defaultChoice()[t])}>🎙️ Sample</button>
        </div>
      ))}
      <p className="text-sm text-muted-foreground">El sintetizado es una imitación hecha con matemática; el sample es la grabación de un tambor de verdad.</p>
    </div>
  )
}
