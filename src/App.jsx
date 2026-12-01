import { useEffect, useState } from 'react'
import { AudioLines, BookOpen } from 'lucide-react'
import { cn } from '@/lib/utils'
import Studio from './pages/Studio.jsx'
import Theory from './pages/Theory.jsx'

// Rutas con hash (#/ y #/teoria/<ancla>): sin servidor ni dependencias extra.
function parseHash() {
  const [, page = '', anchor = ''] = window.location.hash.split('/')
  return { page: page === 'teoria' ? 'teoria' : 'estudio', anchor: decodeURIComponent(anchor) }
}

export default function App() {
  const [route, setRoute] = useState(parseHash)
  useEffect(() => {
    const on = () => setRoute(parseHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const link = (page) => cn('flex items-center gap-2 rounded-md px-3 py-1.5 text-sm',
    route.page === page ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground')

  return (
    <>
      <nav className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1240px] items-center gap-2 px-4 py-3">
          <a href="#/" className="mr-4 text-xl font-bold tracking-tight">beat-lab</a>
          <a href="#/" className={link('estudio')}><AudioLines className="size-4" /> Estudio</a>
          <a href="#/teoria" className={link('teoria')}><BookOpen className="size-4" /> Teoría</a>
        </div>
      </nav>
      {/* El Estudio queda montado (oculto) para que el beat siga sonando mientras leés teoría. */}
      <Studio hidden={route.page !== 'estudio'} />
      {route.page === 'teoria' && <Theory anchor={route.anchor} />}
    </>
  )
}
