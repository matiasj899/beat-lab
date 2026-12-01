# beat-lab

Herramienta web personal para aprender producción musical, empezando por bases de hip hop (boom bap).

Stack: Vite + React + Tone.js + shadcn/ui (Tailwind v4). Sin backend ni cuentas.

```bash
npm install
npm run dev
```

## Publicación

Se publica en [Vercel](https://vercel.com), conectado a este repo:

- Cada **PR** genera una vista previa con su propia URL (Vercel la comenta en el PR).
- Cada **merge a `main`** actualiza el sitio principal.

La configuración está en `vercel.json` (build de Vite y cabeceras: el micrófono solo se permite para el propio sitio).

## Qué hay

- **Estudio**: secuenciador de 16 pasos (kick, snare, hi-hat), BPM, swing y patrón de boom bap de ejemplo. Teclas A/S/D para tocar.
- **Modo aprendizaje**: explicaciones sobre la grilla y glosario clickeable en lenguaje simple.
- **Tarareá una melodía**: grabás con el micrófono y la app la convierte en notas tocadas por guitarra, piano, sintetizador o bajo.
- **Teoría**: capítulos de teoría musical con ilustraciones y ejemplos interactivos, más un glosario A–Z.

## Estructura

- `src/audio/` motor de audio (Tone.js), sin React
- `src/components/` interfaz del Estudio
- `src/pages/` Estudio y Teoría
- `src/learn/` glosario, capítulos y demos de teoría
- `src/patterns/` patrones de referencia en JSON
- `public/samples/` samples libres de derechos

## Plan

- S1 ✅ secuenciador, BPM, swing, modo aprendizaje, teoría
- S2 samples reales + volumen/pan/filtro/compresor
- S3 sampler con chopping
- S4 piano roll + exportar WAV
