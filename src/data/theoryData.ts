export interface AudioExample {
  label: string;
  notes: string[];
  playType: 'sequence' | 'chord';
}

export interface TheoryTopic {
  id: string;
  category: 'Fundamentos' | 'Ritmo' | 'Escalas' | 'Armonía' | 'Composición' | 'Expresión';
  level: 'Básico' | 'Intermedio' | 'Avanzado';
  title: string;
  subtitle: string;
  readTime: string;
  summary: string;
  clef?: 'treble' | 'bass';
  staveNotes?: { note: string; duration?: '1' | '2' | '4' | '8' | 'whole' | 'half' | 'quarter' | 'eighth' }[];
  audioExamples?: AudioExample[];
  sections: {
    heading: string;
    content?: string;
    highlightBox?: string;
    bulletPoints?: string[];
  }[];
}

export const THEORY_TOPICS: TheoryTopic[] = [
  // ==========================================
  // FUNDAMENTOS
  // ==========================================
  {
    id: 'el-pentagrama-y-claves',
    category: 'Fundamentos',
    level: 'Básico',
    title: 'El Pentagrama, las Claves y el Do Central',
    subtitle: 'La cuadrícula universal donde nace la música escrita',
    readTime: '4 min',
    summary: 'El pentagrama consta de cinco líneas horizontales y cuatro espacios que se cuentan siempre de abajo hacia arriba. Las claves fijan el nombre exacto de cada línea.',
    clef: 'treble',
    staveNotes: [{ note: 'C4' }, { note: 'E4' }, { note: 'G4' }, { note: 'B4' }, { note: 'D5' }, { note: 'F5' }],
    audioExamples: [
      { label: 'Do Central (C4)', notes: ['C4'], playType: 'sequence' },
      { label: 'Líneas Clave de Sol (Mi-Sol-Si-Re-Fa)', notes: ['E4', 'G4', 'B4', 'D5', 'F5'], playType: 'sequence' },
      { label: 'Espacios Clave de Sol (Fa-La-Do-Mi)', notes: ['F4', 'A4', 'C5', 'E5'], playType: 'sequence' }
    ],
    sections: [
      {
        heading: '¿Cómo se lee el Pentagrama?',
        content: 'La palabra proviene del griego penta (cinco) y gramma (línea). Cuanto más arriba esté dibujada una nota, más agudo será su sonido; cuanto más abajo, más grave.',
        highlightBox: 'Regla de oro: Las líneas y espacios se numeran SIEMPRE de abajo hacia arriba (Línea 1 es la inferior, Línea 5 es la superior).'
      },
      {
        heading: 'Las Tres Claves Principales',
        content: 'Una clave al inicio del pentagrama actúa como un mapa: le dice al músico qué nota corresponde a una línea de referencia.',
        bulletPoints: [
          'Clave de Sol (𝄞): Nace en la 2ª línea y fija allí la nota Sol4. Para piano (mano derecha), guitarra, violín, flauta y voz aguda.',
          'Clave de Fa (𝄢): Sus dos puntos rodean la 4ª línea y fijan allí la nota Fa3. Para piano (mano izquierda), bajo eléctrico, violonchelo y trombón.',
          'Clave de Do (𝄡): Fija el Do Central (C4) en la 3ª línea (viola) o 4ª línea (registro tenor).'
        ]
      },
      {
        heading: 'El Gran Pentagrama y Líneas Adicionales',
        content: 'Cuando una nota es muy aguda o muy grave y se sale de las 5 líneas, se dibujan pequeñas líneas adicionales (ledger lines). El Do Central (C4) vive en la 1ª línea adicional debajo de la Clave de Sol, y también en la 1ª línea adicional arriba de la Clave de Fa: ¡es el puente perfecto entre ambas claves!'
      }
    ]
  },
  {
    id: 'alteraciones-y-armaduras',
    category: 'Fundamentos',
    level: 'Básico',
    title: 'Alteraciones, Enarmonía y Armaduras de Clave',
    subtitle: 'Sostenidos (♯), bemoles (♭), becuadros (♮) y el orden secreto',
    readTime: '5 min',
    summary: 'Las alteraciones modifican la altura de una nota en medio tono. Aprender cómo funcionan te abre las puertas a las 12 notas de la música occidental.',
    clef: 'treble',
    staveNotes: [{ note: 'C4' }, { note: 'C#4' }, { note: 'D4' }, { note: 'Eb4' }, { note: 'E4' }, { note: 'F#4' }],
    audioExamples: [
      { label: 'Escuchar Do → Do♯ → Re', notes: ['C4', 'C#4', 'D4'], playType: 'sequence' },
      { label: 'Escuchar Mi → Mi♭ → Re', notes: ['E4', 'Eb4', 'D4'], playType: 'sequence' }
    ],
    sections: [
      {
        heading: 'Los 3 Símbolos de Alteración',
        content: 'Siempre se dibujan a la izquierda de la cabeza de la nota en el pentagrama (aunque al hablar los digamos después, como "Fa sostenido").',
        bulletPoints: [
          'Sostenido (♯): Sube la nota 1 semitono (medio tono hacia la derecha en el piano).',
          'Bemol (♭): Baja la nota 1 semitono (medio tono hacia la izquierda).',
          'Becuadro (♮): Cancela cualquier sostenido o bemol previo y devuelve la nota a su estado natural.'
        ]
      },
      {
        heading: 'Enarmonía: Distinto nombre, mismo sonido',
        content: 'Si subes medio tono desde Do obtienes Do♯. Si bajas medio tono desde Re obtienes Re♭. En el piano moderno, ambos tocan exactamente la misma tecla negra. A esto se le llama enarmonía.',
        highlightBox: 'Tip práctico: Las alteraciones accidentales dentro de un compás duran hasta la barra divisoria del siguiente compás.'
      },
      {
        heading: 'Armaduras de Clave',
        content: 'En lugar de escribir sostenidos o bemoles en cada compás, el compositor los agrupa al inicio junto a la clave. Siempre aparecen en el mismo orden:',
        bulletPoints: [
          'Orden de Sostenidos: Fa - Do - Sol - Re - La - Mi - Si',
          'Orden de Bemoles (el inverso exacto): Si - Mi - La - Re - Sol - Do - Fa'
        ]
      }
    ]
  },

  // ==========================================
  // RITMO
  // ==========================================
  {
    id: 'ritmo-y-metricas',
    category: 'Ritmo',
    level: 'Básico',
    title: 'Figuras, Silencios y Compases Simples',
    subtitle: 'El árbol matemático del tiempo musical',
    readTime: '5 min',
    summary: 'El ritmo organiza la duración de los sonidos y los silencios. Cada figura dura exactamente la mitad que la anterior.',
    clef: 'treble',
    staveNotes: [
      { note: 'C4', duration: 'whole' },
      { note: 'E4', duration: 'half' },
      { note: 'G4', duration: 'quarter' },
      { note: 'C5', duration: 'eighth' }
    ],
    sections: [
      {
        heading: 'El Árbol de Figuras Musicales (en 4/4)',
        content: 'Memoriza estas proporciones binarias:',
        bulletPoints: [
          'Redonda (𝅝) = 4 tiempos (llena un compás entero de 4/4)',
          'Blanca (𝅗𝅥) = 2 tiempos',
          'Negra (𝅘𝅥) = 1 tiempo (el pulso estándar)',
          'Corchea (𝅘𝅥𝅮) = 1/2 tiempo (2 corcheas = 1 negra)',
          'Semicorchea (𝅘𝅥𝅯) = 1/4 tiempo (4 semicorcheas = 1 negra)'
        ]
      },
      {
        heading: '¿Qué significa la cifra de compás?',
        content: 'La fracción al principio (4/4, 3/4, 2/4) organiza los pulsos en grupos iguales separados por barras verticales.',
        highlightBox: 'El número de arriba indica CUÁNTOS pulsos caben por compás. El número de abajo (4) indica QUÉ figura vale un pulso (4 = Negra).'
      },
      {
        heading: 'Compases Simples más usados',
        bulletPoints: [
          '4/4 (Compasillo): 4 negras por compás. Estándar en Pop, Rock, Jazz y Música Clásica.',
          '3/4: 3 negras por compás (1-2-3, 1-2-3). El clásico ritmo de Vals.',
          '2/4: 2 negras por compás (1-2, 1-2). Típico de marchas y polkas.'
        ]
      }
    ]
  },
  {
    id: 'ritmo-avanzado-compuesto',
    category: 'Ritmo',
    level: 'Intermedio',
    title: 'Compás 6/8, Puntillo, Tresillos y Síncopa',
    subtitle: 'Cómo crear ritmos con groove, balanceo y sorpresa',
    readTime: '6 min',
    summary: 'Más allá del 4/4 básico: descubre el puntillo, la diferencia entre ligadura de unión y expresión, el compás compuesto 6/8 y la síncopa.',
    sections: [
      {
        heading: 'El Puntillo y la Ligadura',
        content: 'Para conseguir duraciones que no existen en el árbol binario (como 3 tiempos o 1.5 tiempos), usamos dos herramientas:',
        bulletPoints: [
          'Puntillo (.): Colocado a la derecha de una figura, le suma la MITAD de su propio valor. Ej: Blanca (2T) + puntillo = 3T; Negra (1T) + puntillo = 1.5T.',
          'Ligadura de prolongación: Línea curva que une dos notas de la MISMA altura sumando sus duraciones sin volver a tocar la segunda.'
        ]
      },
      {
        heading: 'Compases Compuestos: El famoso 6/8',
        content: 'En 6/8 caben 6 corcheas por compás, pero no se siente como 6 golpes aislados, sino como 2 pulsos grandes divididos en tresillo (UN-dos-tres, DOS-dos-tres). Es el ritmo de "Nothing Else Matters" o "We Are the Champions".',
        highlightBox: 'Truco rápido: Si el número superior es 6, 9 o 12, estás ante un compás compuesto con subdivisión ternaria.'
      },
      {
        heading: 'Tresillos y Síncopa',
        bulletPoints: [
          'Tresillo: Meter 3 notas iguales en el tiempo donde normalmente cabrían 2.',
          'Síncopa: Acentuar o iniciar una nota en un tiempo débil (o entre pulsos) y prolongarla sobre el tiempo fuerte. Es el secreto del Funk, Jazz, Salsa y Reggae.'
        ]
      }
    ]
  },

  // ==========================================
  // ESCALAS Y MODOS
  // ==========================================
  {
    id: 'intervalos-musicales',
    category: 'Escalas',
    level: 'Básico',
    title: 'Intervalos: Midiendo la Distancia Sonora',
    subtitle: 'Segundas, Terceras, Quintas, Octavas y el Tritono',
    readTime: '6 min',
    summary: 'Un intervalo mide la distancia exacta en altura entre dos notas. Reconocerlos de oído es la clave para sacar canciones sin partitura.',
    clef: 'treble',
    staveNotes: [{ note: 'C4' }, { note: 'D4' }, { note: 'E4' }, { note: 'F4' }, { note: 'G4' }, { note: 'C5' }],
    audioExamples: [
      { label: '3ª Menor (Do-Mi♭)', notes: ['C4', 'Eb4'], playType: 'sequence' },
      { label: '3ª Mayor (Do-Mi)', notes: ['C4', 'E4'], playType: 'sequence' },
      { label: '5ª Justa (Do-Sol)', notes: ['C4', 'G4'], playType: 'sequence' },
      { label: 'Tritono (Fa-Si)', notes: ['F4', 'B4'], playType: 'chord' }
    ],
    sections: [
      {
        heading: 'Tonos y Semitonos',
        content: 'El semitono es la distancia más corta en el teclado (de una tecla a la inmediata contigua, blanca o negra). Dos semitonos equivalen a 1 Tono entero.',
        highlightBox: 'Recuerda siempre: Entre Mi-Fa y entre Si-Do NO hay tecla negra, ¡así que ya son semitonos naturales!'
      },
      {
        heading: 'Tabla de Intervalos Esenciales (desde Do)',
        bulletPoints: [
          '2ª Menor (1 semitono, Do-Do♯): Tensión máxima (tema de "Tiburón").',
          '2ª Mayor (2 semitonos / 1 tono, Do-Re): Inicio de "Cumpleaños Feliz".',
          '3ª Menor (3 semitonos, Do-Mi♭): Melancólico ("Smoke on the Water").',
          '3ª Mayor (4 semitonos, Do-Mi): Luminoso ("La Primavera" de Vivaldi).',
          '4ª Justa (5 semitonos, Do-Fa): Abierto ("Marcha Nupcial").',
          'Tritono (6 semitonos / 3 tonos, Do-Fa♯): Diabolus in Musica (tema de "Los Simpson").',
          '5ª Justa (7 semitonos, Do-Sol): Heroico y puro ("Star Wars").',
          '8ª Justa (12 semitonos, Do4-Do5): Misma nota al doble de frecuencia.'
        ]
      }
    ]
  },
  {
    id: 'escala-mayor-formula',
    category: 'Escalas',
    level: 'Básico',
    title: 'La Escala Mayor y su Fórmula Universal',
    subtitle: 'Tono - Tono - Semitono - Tono - Tono - Tono - Semitono',
    readTime: '4 min',
    summary: 'La escala mayor es el patrón más importante de la música occidental. Con una sola fórmula puedes construirla empezando en cualquiera de las 12 notas.',
    clef: 'treble',
    staveNotes: [
      { note: 'C4' }, { note: 'D4' }, { note: 'E4' }, { note: 'F4' },
      { note: 'G4' }, { note: 'A4' }, { note: 'B4' }, { note: 'C5' }
    ],
    audioExamples: [
      { label: 'Escala de Do Mayor', notes: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], playType: 'sequence' },
      { label: 'Escala de Sol Mayor (con Fa♯)', notes: ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5'], playType: 'sequence' }
    ],
    sections: [
      {
        heading: 'La Fórmula T - T - S - T - T - T - S',
        content: 'Do Mayor es la única escala mayor que usa solo teclas blancas porque sus semitonos naturales (Mi-Fa y Si-Do) caen exactamente entre los grados 3-4 y 7-8.',
        highlightBox: 'Si empiezas en Sol (G), al llegar al 7º grado necesitas subir Fa a Fa♯ para mantener el semitono final antes de volver a Sol.'
      },
      {
        heading: 'Los 7 Grados de la Escala',
        content: 'Cada nota dentro de la escala tiene un nombre funcional: 1. Tónica, 2. Supertónica, 3. Mediante, 4. Subdominante, 5. Dominante, 6. Superdominante y 7. Sensible (porque "siente" atracción por resolver medio tono arriba hacia la tónica).'
      }
    ]
  },
  {
    id: 'las-tres-escalas-menores',
    category: 'Escalas',
    level: 'Intermedio',
    title: 'Las 3 Escalas Menores: Natural, Armónica y Melódica',
    subtitle: 'Por qué existen tres variantes del modo menor',
    readTime: '6 min',
    summary: 'Mientras que solo hay una escala mayor común, la música menor evoluciona en tres sabores distintos para lograr mejor resolución armónica y fluidez al cantar.',
    clef: 'treble',
    staveNotes: [
      { note: 'A3' }, { note: 'B3' }, { note: 'C4' }, { note: 'D4' },
      { note: 'E4' }, { note: 'F4' }, { note: 'G#4' }, { note: 'A4' }
    ],
    audioExamples: [
      { label: 'La Menor Natural', notes: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'], playType: 'sequence' },
      { label: 'La Menor Armónica (Sol♯)', notes: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G#4', 'A4'], playType: 'sequence' },
      { label: 'La Menor Melódica (Fa♯ y Sol♯)', notes: ['A3', 'B3', 'C4', 'D4', 'E4', 'F#4', 'G#4', 'A4'], playType: 'sequence' }
    ],
    sections: [
      {
        heading: '1. Escala Menor Natural (Relativa)',
        content: 'Toda escala mayor tiene una "hermana" menor que usa exactamente las mismas notas, empezando 3 semitonos abajo (su 6º grado). Por ejemplo, La menor es la relativa de Do Mayor: solo teclas blancas de La a La.',
        bulletPoints: ['Fórmula: T - S - T - T - S - T - T', 'Sonoridad: Suave, melancólica y folclórica.']
      },
      {
        heading: '2. Escala Menor Armónica',
        content: 'En la menor natural, entre el 7º grado (Sol) y la tónica (La) hay un tono entero, lo que resta fuerza al acorde Dominante. Los compositores clásicos subieron el 7º grado medio tono (Sol♯) para crear una sensible magnética.',
        highlightBox: 'El salto de 1.5 tonos entre Fa y Sol♯ le da ese toque exótico, dramático y neoclásico tan reconocible.'
      },
      {
        heading: '3. Escala Menor Melódica',
        content: 'Para suavizar el salto exótico entre el 6º y 7º grado al cantar o hacer solos de jazz, también se sube el 6º grado (Fa♯ y Sol♯) al subir. En música clásica, al descender vuelve a la escala menor natural.'
      }
    ]
  },
  {
    id: 'modos-griegos-pentatonica',
    category: 'Escalas',
    level: 'Avanzado',
    title: 'Los 7 Modos Griegos, Pentatónica y Escala de Blues',
    subtitle: 'Colores cinematográficos, jazz y solos de guitarra',
    readTime: '7 min',
    summary: 'Si tocas las teclas blancas del piano empezando en cada nota distinta de Do, obtienes los 7 modos griegos, cada uno con una emoción cinematográfica única.',
    clef: 'treble',
    staveNotes: [
      { note: 'D4' }, { note: 'E4' }, { note: 'F4' }, { note: 'G4' },
      { note: 'A4' }, { note: 'B4' }, { note: 'C5' }, { note: 'D5' }
    ],
    audioExamples: [
      { label: 'Dórico (Re a Re)', notes: ['D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5'], playType: 'sequence' },
      { label: 'Lidio (Fa a Fa)', notes: ['F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5'], playType: 'sequence' },
      { label: 'Pentatónica Mayor (Do)', notes: ['C4', 'D4', 'E4', 'G4', 'A4', 'C5'], playType: 'sequence' },
      { label: 'Escala de Blues (La)', notes: ['A3', 'C4', 'D4', 'Eb4', 'E4', 'G4', 'A4'], playType: 'sequence' }
    ],
    sections: [
      {
        heading: 'Los 7 Modos (usando solo teclas blancas)',
        bulletPoints: [
          'Jónico (Do a Do): La escala mayor alegre estándar.',
          'Dórico (Re a Re): Menor con 6ª mayor. Épico, medieval y funk (Santana, Zelda).',
          'Frigio (Mi a Mi): Menor con 2ª menor. Flamenco, español y oscuro.',
          'Lidio (Fa a Fa): Mayor con 4ª aumentada. Soñador, mágico y espacial (Los Simpson, E.T.).',
          'Mixolidio (Sol a Sol): Mayor con 7ª menor. Rock clásico, blues y música celta.',
          'Eólico (La a La): La escala menor natural triste.',
          'Locrio (Si a Si): Con 5ª disminuida. Extremadamente inestable y tenso.'
        ]
      },
      {
        heading: 'Pentatónica y Blue Note',
        content: 'La escala pentatónica tiene solo 5 notas (en Do Mayor elimina Fa y Si, quitando los semitonos chocantes). Si a la pentatónica menor le agregas una nota de paso cromática (la 5ª disminuida o "Blue Note"), obtienes la escala de Blues.',
        highlightBox: 'Curiosidad: Si tocas únicamente las 5 teclas negras del piano en cualquier orden, ¡estás tocando automáticamente una escala pentatónica!'
      }
    ]
  },

  // ==========================================
  // ARMONÍA
  // ==========================================
  {
    id: 'acordes-y-armonia',
    category: 'Armonía',
    level: 'Básico',
    title: 'Tríadas: Mayores, Menores, Disminuidas y Aumentadas',
    subtitle: 'El cimiento armónico apilando terceras',
    readTime: '5 min',
    summary: 'Una tríada es un acorde de 3 notas apiladas por saltos de tercera (Fundamental, Tercera y Quinta). Cambiar la distancia entre ellas cambia por completo la emoción.',
    clef: 'treble',
    staveNotes: [{ note: 'C4' }, { note: 'E4' }, { note: 'G4' }],
    audioExamples: [
      { label: 'Do Mayor (C)', notes: ['C4', 'E4', 'G4'], playType: 'chord' },
      { label: 'Do menor (Cm)', notes: ['C4', 'Eb4', 'G4'], playType: 'chord' },
      { label: 'Do Disminuido (C°)', notes: ['C4', 'Eb4', 'Gb4'], playType: 'chord' },
      { label: 'Do Aumentado (C+)', notes: ['C4', 'E4', 'G#4'], playType: 'chord' }
    ],
    sections: [
      {
        heading: 'Los 4 Tipos de Tríadas (contando semitonos)',
        bulletPoints: [
          'Mayor (4 + 3 semitonos): Do - Mi - Sol. Alegre, firme y brillante.',
          'Menor (3 + 4 semitonos): Do - Mi♭ - Sol. Melancólico, serio o íntimo.',
          'Disminuido (3 + 3 semitonos): Do - Mi♭ - Sol♭. Suspenso, terror o tensión (contiene un tritono).',
          'Aumentado (4 + 4 semitonos): Do - Mi - Sol♯. Misterioso, onírico o flotante.'
        ],
        highlightBox: 'Truco visual en el piano: Para pasar cualquier acorde Mayor a Menor, simplemente baja la nota del medio (la 3ª) medio tono.'
      }
    ]
  },
  {
    id: 'septimas-e-inversiones',
    category: 'Armonía',
    level: 'Intermedio',
    title: 'Acordes de Séptima (Maj7, m7, 7) e Inversiones',
    subtitle: 'Añadiendo color jazz/pop y suavizando el bajo',
    readTime: '6 min',
    summary: 'Añadir una cuarta nota por tercera crea acordes de séptima llenos de matices. Invertir un acorde cambia qué nota va en el bajo para que tus manos casi no salten.',
    audioExamples: [
      { label: 'Do Maj7 (C-E-G-B)', notes: ['C4', 'E4', 'G4', 'B4'], playType: 'chord' },
      { label: 'Sol 7 Dominante (G-B-D-F)', notes: ['G4', 'B4', 'D5', 'F5'], playType: 'chord' },
      { label: 'La m7 (A-C-E-G)', notes: ['A3', 'C4', 'E4', 'G4'], playType: 'chord' },
      { label: 'Do en 1ª Inversión (E-G-C)', notes: ['E4', 'G4', 'C5'], playType: 'chord' }
    ],
    sections: [
      {
        heading: 'Los Acordes de Séptima Principales',
        bulletPoints: [
          'Mayor 7 (Maj7): Tríada Mayor + 7ª Mayor (ej. C-E-G-B). Suave, nostálgico y elegante (Bossa Nova, Lo-Fi).',
          'Menor 7 (m7): Tríada Menor + 7ª Menor (ej. A-C-E-G). Cálido y sofisticado (R&B, Soul).',
          'Dominante 7 (7): Tríada Mayor + 7ª Menor (ej. G-B-D-F). Tensión fuerte que pide resolver a C (Blues, Rock, Clásico).'
        ]
      },
      {
        heading: 'Inversiones de Acordes',
        content: 'No tienes que tocar siempre la fundamental en la nota más grave:',
        bulletPoints: [
          'Estado Fundamental: Do - Mi - Sol (Do es el bajo).',
          '1ª Inversión (C/E): Mi - Sol - Do (Mi es el bajo).',
          '2ª Inversión (C/G): Sol - Do - Mi (Sol es el bajo).'
        ],
        highlightBox: 'Por qué usarlas: Permiten enlazar acordes moviendo los dedos lo mínimo posible y creando líneas de bajo que caminan paso a paso.'
      }
    ]
  },
  {
    id: 'cadencias-musicales',
    category: 'Armonía',
    level: 'Intermedio',
    title: 'Cadencias: La Puntuación de la Música',
    subtitle: 'Comas, puntos finales y giros sorpresa en una frase',
    readTime: '5 min',
    summary: 'Así como el lenguaje escrito usa comas y puntos para respirar y cerrar ideas, la música usa cadencias armónicas al final de cada frase.',
    audioExamples: [
      { label: 'Cadencia Perfecta (G7 → C)', notes: ['G4', 'B4', 'D5', 'F5'], playType: 'chord' },
      { label: 'Resolución a Tónica (C)', notes: ['C4', 'E4', 'G4'], playType: 'chord' },
      { label: 'Acorde Plagal (F)', notes: ['F4', 'A4', 'C5'], playType: 'chord' }
    ],
    sections: [
      {
        heading: 'Las 4 Cadencias que debes conocer',
        bulletPoints: [
          'Cadencia Perfecta (V → I): De Dominante a Tónica. Es el punto final definitivo de una obra.',
          'Cadencia Plagal (IV → I): De Subdominante a Tónica. Suena pacífica y espiritual; es la famosa cadencia del "A-mén" en los coros.',
          'Semicadencia (cualquier acorde → V): Termina en la Dominante. Es como una coma o un signo de interrogación: deja la frase en suspenso.',
          'Cadencia Rota o Engañosa (V → vi): Cuando esperabas el reposo en I (Do), el compositor salta al vi menor (La menor), estirando la emoción.'
        ]
      }
    ]
  },

  // ==========================================
  // COMPOSICIÓN
  // ==========================================
  {
    id: 'composicion-progresiones',
    category: 'Composición',
    level: 'Básico',
    title: 'Progresiones de Acordes y el Blues de 12 Compases',
    subtitle: 'Cómo encadenar acordes y usar los números romanos',
    readTime: '6 min',
    summary: 'Aprende el sistema de grados romanos para transportar cualquier canción a otra tonalidad en segundos y domina las progresiones más exitosas.',
    audioExamples: [
      { label: 'Grado I (C)', notes: ['C4', 'E4', 'G4'], playType: 'chord' },
      { label: 'Grado V (G)', notes: ['G4', 'B4', 'D5'], playType: 'chord' },
      { label: 'Grado vi (Am)', notes: ['A3', 'C4', 'E4'], playType: 'chord' },
      { label: 'Grado IV (F)', notes: ['F4', 'A4', 'C5'], playType: 'chord' }
    ],
    sections: [
      {
        heading: 'El Código de los Números Romanos',
        content: 'En análisis armónico, las MAYÚSCULAS indican acordes Mayores (I, IV, V) y las minúsculas indican acordes menores (ii, iii, vi). En Do Mayor, los 7 acordes naturales de la escala son: C (I) - Dm (ii) - Em (iii) - F (IV) - G (V) - Am (vi) - B° (vii°).',
        highlightBox: 'Si sabes que una canción es I - V - vi - IV, puedes tocarla en C (C-G-Am-F), en G (G-D-Em-C) o en cualquier tono sin memorizar acordes sueltos.'
      },
      {
        heading: 'El Blues de 12 Compases',
        content: 'Es la estructura base del Blues y el Rock & Roll clásico usando solo los grados I, IV y V:',
        bulletPoints: [
          'Compases 1-4: I - I - I - I (4 compases en Tónica)',
          'Compases 5-8: IV - IV - I - I (2 en Subdominante, 2 en Tónica)',
          'Compases 9-12: V - IV - I - V (tensión, bajada, hogar y vuelta a empezar)'
        ]
      }
    ]
  },
  {
    id: 'melodia-modulacion-contrapunto',
    category: 'Composición',
    level: 'Avanzado',
    title: 'Melodía, Fraseo, Contrapunto y Modulación',
    subtitle: 'El arte de contar una historia con curvas sonoras',
    readTime: '7 min',
    summary: 'Una buena canción equilibra repetición y sorpresa. Descubre cómo funcionan los motivos, la pregunta/respuesta y el cambio de tonalidad.',
    sections: [
      {
        heading: 'Pregunta y Respuesta (Antecedente y Consecuente)',
        content: 'Las melodías memorables suelen dividirse en frases de 4 u 8 compases que dialogan entre sí: la primera mitad ("pregunta") termina en una nota inestable sobre el acorde V; la segunda ("respuesta") retoma la idea y aterriza en la tónica sobre I.'
      },
      {
        heading: 'Conducción de Voces y Contrapunto',
        content: 'Cuando combinas una melodía con una línea de bajo, procura equilibrar tres tipos de movimiento:',
        bulletPoints: [
          'Movimiento Contrario (el favorito): Mientras la melodía sube, el bajo baja. Suena rico e independiente.',
          'Movimiento Oblicuo: Una voz se queda quieta en una nota pedal mientras la otra se mueve.',
          'Movimiento Paralelo: Ambas suben o bajan juntas (muy útil por 3as y 6as, pero evita demasiadas 5as u 8as paralelas seguidas).'
        ]
      },
      {
        heading: 'Modulación (Cambiar de Tonalidad)',
        content: 'Modular es viajar a un nuevo "hogar" musical. La forma más suave es usar un acorde pivote (un acorde que pertenezca tanto a la tonalidad vieja como a la nueva, como Am en Do Mayor pasando a Sol Mayor), o simplemente subir medio tono de golpe en el último estribillo para dar un subidón épico.'
      }
    ]
  },

  // ==========================================
  // EXPRESIÓN
  // ==========================================
  {
    id: 'dinamicas-articulacion-tempo',
    category: 'Expresión',
    level: 'Básico',
    title: 'Dinámicas, Articulaciones y Tempos Italianos',
    subtitle: 'Cómo pasar de tocar notas robóticas a hacer música con alma',
    readTime: '4 min',
    summary: 'Las notas y el ritmo son el esqueleto, pero el volumen (dinámica), la forma de atacar cada nota (articulación) y la velocidad (tempo) son el corazón de la interpretación.',
    sections: [
      {
        heading: 'Mapa de Dinámicas (Volumen)',
        bulletPoints: [
          'pp (Pianissimo): Muy suave, casi un susurro.',
          'p (Piano): Suave.',
          'mp / mf (Mezzopiano / Mezzoforte): Medio suave / Medio fuerte (volumen natural).',
          'f (Forte) / ff (Fortissimo): Fuerte / Muy fuerte y potente.',
          'Crescendo (<) y Diminuendo (>): Subir o bajar el volumen poco a poco.'
        ]
      },
      {
        heading: 'Articulaciones Básicas',
        bulletPoints: [
          'Legato: Notas conectadas y fluidas sin respiraciones entre ellas (ligadura de expresión).',
          'Staccato (punto sobre la nota): Notas cortas, picadas y saltarinas.',
          'Tenuto (raya horizontal): Sostener la nota todo su valor con peso expresivo.',
          'Calderón o Fermata (𝄐): Mantener la nota o silencio más tiempo del escrito, a criterio del músico.'
        ]
      },
      {
        heading: 'Diccionario Rápido de Tempo',
        content: 'Tradicionalmente se escriben en italiano arriba del primer compás:',
        highlightBox: 'Largo (40-60 BPM, muy lento) → Adagio (66-76, pausado) → Andante (76-108, al paso) → Moderato (108-120) → Allegro (120-156, alegre y rápido) → Presto (168+, muy veloz).'
      }
    ]
  }
];
