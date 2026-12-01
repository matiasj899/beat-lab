import { useState } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { GLOSSARY } from '@/learn/glossary'

/** Palabra subrayada: al hacer clic explica el concepto en lenguaje simple. */
export function Term({ k, children }) {
  const g = GLOSSARY[k]
  const [open, setOpen] = useState(false)
  if (!g) return children ?? k
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className="term">{children ?? k}</button>
      </PopoverTrigger>
      <PopoverContent className="w-80 text-sm leading-relaxed">
        <p className="mb-1 font-semibold text-learn">{g.title}</p>
        <p><RichText text={g.text} /></p>
        <a href={`#/teoria/${encodeURIComponent(k)}`} className="mt-2 inline-block text-xs text-learn underline" onClick={() => setOpen(false)}>
          Ver en la página de teoría →
        </a>
      </PopoverContent>
    </Popover>
  )
}

/** Convierte {{clave}} / {{clave|texto}} en <Term>. */
export function RichText({ text }) {
  const parts = text.split(/(\{\{[^}]+\}\})/g)
  return parts.map((p, i) => {
    const m = p.match(/^\{\{([^}|]+)(?:\|([^}]+))?\}\}$/)
    return m ? <Term key={i} k={m[1]}>{m[2] ?? m[1]}</Term> : p
  })
}
