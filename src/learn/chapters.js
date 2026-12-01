// Capítulos de la página de teoría. Cada uno cuenta una idea en orden y agrupa términos del glosario.
export const CHAPTERS = [
  {
    id: 'ritmo',
    title: '1. El ritmo: contar el tiempo',
    intro: 'Toda la música se apoya en un {{pulso|pulso}} parejo, como un reloj. Antes de hacer un beat, hay que aprender a contarlo: cuántos golpes por minuto, cómo se agrupan y cómo se parten en pedacitos.',
    terms: ['pulso', 'bpm', 'compas', '4/4', 'corchea', 'semicorchea', 'conteo'],
    try: 'Andá al Estudio, apretá Play con el metrónomo y contá en voz alta "1 e & a 2 e & a…" siguiendo el borde blanco que avanza.',
  },
  {
    id: 'bateria',
    title: '2. La batería: los tres sonidos básicos',
    intro: 'Un beat de hip hop se arma, como mínimo, con tres sonidos de batería. Cada uno cumple un rol: el grave da peso, la caja marca el ritmo y los platillos lo llenan.',
    terms: ['kick', 'snare', 'hihat', 'sample'],
    try: 'Apretá A, S y D (en cualquier página) para escuchar cada uno.',
  },
  {
    id: 'grilla',
    title: '3. La grilla: dónde va cada golpe',
    intro: 'Un secuenciador muestra un {{compas|compás}} como una fila de cuadraditos. Prender un cuadradito es decir "acá suena". Repetido en {{loop|loop}}, eso es un beat.',
    terms: ['paso', 'loop'],
    try: 'En el Estudio, apretá "Limpiar" y prendé solo el kick en 1, 5, 9 y 13: es el pulso más básico.',
  },
  {
    id: 'groove',
    title: '4. El groove: por qué un beat "se mueve"',
    intro: 'Si todos los golpes caen en los números, el ritmo suena rígido. El groove aparece cuando ponés golpes en lugares inesperados y cuando los corrés un poquito del lugar exacto.',
    terms: ['backbeat', 'sincopa', 'swing', 'cuadrado', 'groove', 'shuffle'],
    try: 'Cargá el ejemplo de boom bap y mové el swing de 0 a 0.6 mientras suena.',
  },
  {
    id: 'estilo',
    title: '5. Estilos',
    intro: 'Cada estilo de hip hop tiene su velocidad, su forma de ubicar el bombo y la caja, y su cantidad de swing.',
    terms: ['boombap'],
  },
  {
    id: 'melodia',
    title: '6. La melodía: notas y escalas',
    intro: 'El ritmo dice cuándo suena algo. La melodía agrega qué tan agudo o grave suena. Para que una melodía suene bien, las notas se eligen de una escala.',
    terms: ['melodia', 'nota', 'octava', 'escala', 'tonica', 'pentatonica'],
    try: 'En el panel "Tarareá una melodía", grabá algo y cambiá entre "Libre" y "Pentatónica menor".',
  },
  {
    id: 'produccion',
    title: '7. Herramientas del productor',
    intro: 'Trucos que usan los programas de música para que grabar y tocar sea más fácil.',
    terms: ['metronomo', 'cuantizar'],
  },
  {
    id: 'mezcla',
    title: '8. La mezcla',
    intro: 'Con los sonidos elegidos, falta ubicarlos: qué tan fuerte suena cada uno y de qué lado. Eso es {{mezcla|mezclar}}. Cada fila del Estudio tiene sus controles al final: M, S, volumen, paneo y medidor.',
    terms: ['mezcla', 'volumen', 'decibel', 'paneo', 'estereo', 'mute', 'solo', 'medidor'],
    try: 'En el Estudio, cargá el ejemplo, poné el hi-hat en solo (S) y movele el paneo con auriculares puestos.',
  },
]
