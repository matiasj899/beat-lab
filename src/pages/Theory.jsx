import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { RichText } from '../components/Term.jsx'
import { GLOSSARY, plain } from '../learn/glossary.js'
import { CHAPTERS } from '../learn/chapters.js'
import { CHAPTER_HEROES, TERM_DEMOS } from '../learn/demos/index.jsx'

export const termId = (k) => `t-${k.replace('/', '-')}`

function Entry({ k }) {
  const g = GLOSSARY[k]
  const Demo = TERM_DEMOS[k]
  return (
    <article id={termId(k)} className="grid scroll-mt-20 gap-4 rounded-lg border bg-card p-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div>
        <h4 className="mb-1 font-semibold text-learn">{g.title}</h4>
        <p className="leading-relaxed text-card-foreground"><RichText text={g.text} /></p>
      </div>
      {Demo && <div className="min-w-0"><Demo /></div>}
    </article>
  )
}

export default function Theory({ anchor }) {
  const [q, setQ] = useState('')

  useEffect(() => {
    if (!anchor) { window.scrollTo(0, 0); return }
    setQ('')
    requestAnimationFrame(() => {
      const el = document.getElementById(anchor) ?? document.getElementById(termId(anchor))
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      el?.classList.add('flash-target')
      setTimeout(() => el?.classList.remove('flash-target'), 1500)
    })
  }, [anchor])

  const az = useMemo(() => {
    const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    return Object.keys(GLOSSARY)
      .filter((k) => !q || norm(GLOSSARY[k].title + ' ' + plain(GLOSSARY[k].text)).includes(norm(q)))
      .sort((a, b) => GLOSSARY[a].title.localeCompare(GLOSSARY[b].title, 'es'))
  }, [q])

  return (
    <main>
      <h2 className="mb-2 text-2xl font-bold">Teoría musical</h2>
      <p className="mb-6 max-w-2xl text-muted-foreground">
        Todo lo que necesitás para entender un beat, desde cero. Leelo en orden la primera vez; después usá el glosario
        para buscar lo que no recuerdes. Las palabras subrayadas se pueden clickear.
      </p>

      <nav className="mb-8 flex flex-wrap gap-2" aria-label="Capítulos">
        {CHAPTERS.map((c) => (
          <a key={c.id} href={`#/teoria/cap-${c.id}`} className="rounded-full border px-3 py-1 text-sm hover:border-learn hover:text-learn">
            {c.title.replace(/^\d+\.\s*/, '')}
          </a>
        ))}
        <a href="#/teoria/glosario" className="rounded-full border px-3 py-1 text-sm hover:border-learn hover:text-learn">Glosario A–Z</a>
      </nav>

      <div className="space-y-10">
        {CHAPTERS.map((c) => (
          <section key={c.id} id={`cap-${c.id}`} className="scroll-mt-20">
            <h3 className="mb-2 text-xl font-semibold">{c.title}</h3>
            <p className="mb-4 max-w-2xl leading-relaxed"><RichText text={c.intro} /></p>
            {CHAPTER_HEROES[c.id] && (
              <figure className="mb-4 rounded-lg border bg-[#181818] p-4">{CHAPTER_HEROES[c.id]()}</figure>
            )}
            <div className="space-y-3">
              {c.terms.map((k) => <Entry key={k} k={k} />)}
            </div>
            {c.try && (
              <p className="mt-3 rounded-md bg-muted px-4 py-3 text-sm">
                <b>Probalo:</b> {c.try} <a className="text-learn underline" href="#/">Ir al Estudio →</a>
              </p>
            )}
          </section>
        ))}

        <section id="glosario" className="scroll-mt-20">
          <h3 className="mb-3 text-xl font-semibold">Glosario A–Z</h3>
          <label className="mb-4 flex max-w-sm items-center gap-2 rounded-md border bg-background px-3">
            <Search className="size-4 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar: bombo, velocidad, escala…"
              className="h-10 w-full bg-transparent text-sm outline-none" />
          </label>
          <dl className="divide-y rounded-lg border">
            {az.map((k) => (
              <div key={k} className="grid gap-1 p-4 md:grid-cols-[220px_1fr]">
                <dt className="font-semibold"><a href={`#/teoria/${encodeURIComponent(k)}`} className="hover:text-learn">{GLOSSARY[k].title}</a></dt>
                <dd className="text-sm leading-relaxed text-muted-foreground"><RichText text={GLOSSARY[k].text} /></dd>
              </div>
            ))}
            {!az.length && <p className="p-4 text-sm text-muted-foreground">No encontré nada con "{q}".</p>}
          </dl>
        </section>
      </div>
    </main>
  )
}
