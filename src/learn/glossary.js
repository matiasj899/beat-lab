// Glosario para alguien que no sabe nada de música. Lenguaje cotidiano, sin términos sin explicar.
// En los textos de lecciones, {{clave}} o {{clave|texto}} se convierte en un término clickeable.
export const GLOSSARY = {
  pulso: {
    title: 'Pulso y tiempo',
    text: 'Es lo que marcás con el pie o la cabeza sin pensar cuando escuchás una canción. Cada uno de esos golpes parejos se llama "tiempo".',
  },
  bpm: {
    title: 'BPM (beats por minuto)',
    text: 'Es la velocidad de la canción: cuántos {{pulso|tiempos}} entran en un minuto. 60 BPM = un golpe por segundo, como un reloj. 120 BPM = dos por segundo, el doble de rápido. Subí y bajá el control mientras suena para sentir la diferencia.',
  },
  compas: {
    title: 'Compás',
    text: 'Los {{pulso|tiempos}} se agrupan de a 4. Ese grupo es un compás. Por eso los músicos cuentan "1, 2, 3, 4, 1, 2, 3, 4…": cada vez que volvés al 1, empieza un compás nuevo. Toda la grilla es un compás que se repite.',
  },
  '4/4': {
    title: '4/4 ("cuatro cuartos")',
    text: 'Es la forma escrita de decir "compás de 4 tiempos". Para vos alcanza con esto: 4/4 = contar hasta 4 y volver a empezar. Es el compás de casi todo el hip hop, el pop y el rock.',
  },
  semicorchea: {
    title: 'Semicorchea',
    text: 'Cada {{pulso|tiempo}} se puede partir en pedacitos. Si lo partís en 4 pedacitos iguales, cada uno es una semicorchea. 4 tiempos × 4 pedacitos = los 16 cuadraditos de la grilla.',
  },
  corchea: {
    title: 'Corchea',
    text: 'Partir cada {{pulso|tiempo}} en 2 mitades. Cada mitad es una corchea. En la grilla se ve como "un cuadradito sí, uno no".',
  },
  conteo: {
    title: 'Qué significa "1 e & a"',
    text: 'Es la forma de contar en voz alta los 4 pedacitos de cada tiempo. Se lee "uno - i - and - a". El número es el tiempo (1, 2, 3 o 4); "e", "&" y "a" son los 3 pedacitos que vienen después. Probá decir parejo: "1 e & a 2 e & a 3 e & a 4 e & a". Eso es un compás entero.',
  },
  paso: {
    title: 'Paso',
    text: 'Cada cuadradito de la grilla. Si está naranja, en ese momento suena ese instrumento; si está gris, hay silencio. El borde blanco que avanza muestra qué paso está sonando ahora.',
  },
  kick: {
    title: 'Kick (bombo) · tecla A',
    text: 'El tambor más grande de una batería, el que se toca con el pie. Es el sonido grave, el "bum" que sentís en el pecho. Apretá A para escucharlo.',
  },
  snare: {
    title: 'Snare (caja o redoblante) · tecla S',
    text: 'El tambor del medio de la batería. Hace un golpe seco y fuerte, como un "pa" o un "tak". Apretá S para escucharlo.',
  },
  hihat: {
    title: 'Hi-hat (platillos) · tecla D',
    text: 'Dos platillos chicos, uno sobre el otro. Suenan agudo y cortito: "ts ts ts". Suelen llevar el ritmo constante de fondo. Apretá D para escucharlo.',
  },
  backbeat: {
    title: 'Backbeat',
    text: 'Golpes en los tiempos 2 y 4 del {{compas|compás}}. Es donde la gente aplaude en un recital y donde bajás la cabeza al escuchar hip hop. En el hip hop lo marca el {{snare|snare}}.',
  },
  sincopa: {
    title: 'Síncopa',
    text: 'Poner un golpe "entre medio" de los tiempos, en una "e", "&" o "a" en vez de en un número. Sorprende al oído y hace que el ritmo se sienta con movimiento en vez de rígido.',
  },
  swing: {
    title: 'Swing',
    text: 'Atrasar un poquito algunos golpes para que el ritmo "camine" en vez de sonar como un reloj. Acá se atrasan los pedacitos "e" y "a" de cada tiempo. Es lo que hace que un beat suene tocado por una persona y no por una máquina.',
  },
  cuadrado: {
    title: 'Swing "cuadrado"',
    text: 'Swing en 0 o casi: todos los golpes exactamente parejos, como un metrónomo. Suena preciso pero robótico.',
  },
  groove: {
    title: 'Swing "groove"',
    text: 'Swing moderado (entre 0.15 y 0.6): los golpes se atrasan apenas. Suena relajado y dan ganas de mover la cabeza. Es el punto típico del {{boombap|boom bap}}.',
  },
  shuffle: {
    title: 'Swing "shuffle"',
    text: 'Swing alto (más de 0.6): los golpes se atrasan tanto que el ritmo rebota, tipo "ta-ca ta-ca", como un caballo al galope.',
  },
  boombap: {
    title: 'Boom bap',
    text: 'Estilo de hip hop nacido en Nueva York en los 90. El nombre imita el sonido: "boom" es el {{kick|bombo}} y "bap" la {{snare|caja}}. Velocidad tranquila, batería con peso y algo de {{swing|swing}}.',
  },
  loop: {
    title: 'Loop',
    text: 'Un pedazo de música que se repite una y otra vez sin cortes. Esta grilla es un loop de un {{compas|compás}}.',
  },
  sample: {
    title: 'Sample',
    text: 'Una grabación cortita de un sonido real (un golpe de bombo, una caja, una frase de un disco) que después se dispara como si fuera un instrumento. El hip hop nació así: los productores grababan pedacitos de discos y baterías con máquinas como la MPC. Un sonido "sintetizado", en cambio, lo fabrica la computadora desde cero.',
  },
  mezcla: {
    title: 'Mezcla',
    text: 'Ajustar cómo suena cada instrumento junto con los demás: qué tan fuerte ({{volumen|volumen}}), de qué lado ({{paneo|paneo}}) y con qué color. Una buena mezcla hace que todo se escuche claro sin que nada tape a lo demás.',
  },
  volumen: {
    title: 'Volumen',
    text: 'Qué tan fuerte suena una pista. Se mide en {{decibel|decibeles}} (dB). En un beat no todo va igual de fuerte: lo importante (bombo, caja) adelante y el acompañamiento (platillos) más atrás.',
  },
  decibel: {
    title: 'Decibel (dB)',
    text: 'La unidad para medir volumen. 0 dB es "sin cambios"; números negativos bajan (-6 dB se escucha bastante más bajo) y positivos suben. No es lineal: subir 10 dB se siente como "el doble de fuerte".',
  },
  paneo: {
    title: 'Paneo',
    text: 'Dónde se ubica un sonido entre el parlante izquierdo y el derecho. C = centro (sale igual por los dos), I = izquierda, D = derecha. Repartir los sonidos a los costados deja lugar en el centro para lo más importante.',
  },
  estereo: {
    title: 'Estéreo',
    text: 'Sonido con dos canales, izquierdo y derecho, como tus dos oídos. Gracias al estéreo un sonido puede "estar" a un costado. Con auriculares se nota mucho más.',
  },
  mute: {
    title: 'Mute (M)',
    text: 'Silenciar una pista sin borrarla. Lo que programaste sigue ahí; solo deja de sonar hasta que lo vuelvas a activar.',
  },
  solo: {
    title: 'Solo (S)',
    text: 'Escuchar una pista sola, silenciando todas las demás. Si ponés varias en solo, suenan solo esas.',
  },
  medidor: {
    title: 'Medidor de nivel',
    text: 'La barrita que sube y baja con el sonido. Muestra cuánto suena una pista en cada momento. Si llega al rojo, está demasiado fuerte y puede distorsionar.',
  },
  melodia: {
    title: 'Melodía',
    text: 'Una sucesión de {{nota|notas}} una detrás de otra: lo que tarareás o silbás de una canción. El ritmo dice "cuándo"; la melodía dice además "qué tan agudo o grave".',
  },
  nota: {
    title: 'Nota',
    text: 'Un sonido con una altura fija: más agudo o más grave. Tienen nombres: Do, Re, Mi, Fa, Sol, La, Si, y en el medio Do#, Re#… (el # se lee "sostenido" y es un pasito más agudo). El número de al lado ("La3") dice en qué {{octava|octava}} está.',
  },
  octava: {
    title: 'Octava',
    text: 'Después de Si vuelve a aparecer Do, pero más agudo: ese salto es una octava. Un La3 y un La4 son "la misma nota", una más aguda que la otra. Cambiar de octava no cambia la melodía, solo la hace más grave o más aguda.',
  },
  escala: {
    title: 'Escala',
    text: 'Un grupo de {{nota|notas}} que "suenan bien juntas". Si tu melodía usa solo notas de una escala, suena afinada aunque cantes un poco desafinado: por eso la app lleva cada nota a la más cercana dentro de la escala. "Libre" no corrige nada.',
  },
  tonica: {
    title: 'Tónica',
    text: 'La {{nota|nota}} "casa" de una {{escala|escala}}: donde la melodía suena que terminó, que descansa. La app la adivina mirando qué notas cantaste más tiempo.',
  },
  pentatonica: {
    title: 'Pentatónica menor',
    text: 'Una {{escala|escala}} de solo 5 notas, muy usada en hip hop, blues y rock. Como tiene pocas notas y ninguna "choca" con otra, es casi imposible que suene mal: ideal para empezar.',
  },
  cuantizar: {
    title: 'Cuantizar',
    text: 'Acomodar automáticamente lo que tocaste o cantaste a la grilla más cercana. Si cantaste una nota un poquito antes o después del cuadradito, se corre al cuadradito justo. Es lo que hace que suene "a tiempo".',
  },
  metronomo: {
    title: 'Metrónomo',
    text: 'Un "tic tic tic" que marca cada {{pulso|tiempo}} para que no te adelantes ni te atrases. El "tic" del 1 es más agudo, para que sepas dónde empieza el {{compas|compás}}.',
  },
}

/** Quita las marcas {{clave|texto}} y deja solo el texto (para tooltips y lectores de pantalla). */
export const plain = (s) => s.replace(/\{\{([^}|]+)(?:\|([^}]+))?\}\}/g, (_, k, t) => t ?? k)
