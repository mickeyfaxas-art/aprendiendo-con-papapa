import type { LearnerId } from '../types';

export interface StationMeta {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  emoji: string;
  badgeId?: string;
  misconceptionId?: string;
  misconceptionLabel?: string;
  stars: number;
  summary: string;
  papapaIntro: Record<LearnerId, string>;
  keyTakeaway: string;
  reflectionPrompt: string;
  sandboxPreset?: string;
}

export const ELECTRICITY_STATIONS: StationMeta[] = [
  {
    id: 's0',
    number: '0',
    title: 'Exploración: ¿Dónde Vive la Electricidad?',
    shortTitle: 'Exploración',
    emoji: '🏠',
    stars: 10,
    summary:
      'Descubre qué objetos de casa usan electricidad y piensa como científico qué pasa cuando una linterna deja de encender.',
    papapaIntro: {
      tomas:
        '¡Hola Tomás! Soy Papapa. Vamos a tocar juntos los objetos de esta casa que usan electricidad y a revisar una linterna mágica.',
      manuel:
        '¡Hola Manuel, Ensamblador! Antes de armar circuitos, miremos qué cosas usan electricidad y descubramos por qué falló esta linterna.',
      gonzalo:
        '¡Hola Gonzalo, Ingeniero Jefe! Todo buen técnico empieza observando y haciendo hipótesis. Explora la casa y diagnostica esta linterna.',
    },
    keyTakeaway:
      'La electricidad es una forma de energía que hace funcionar luces, motores y aparatos. Pensar como científico significa observar y preguntar "¿por qué?".',
    reflectionPrompt: 'Yo pensaba que la linterna no encendía porque... y al revisar descubrí que...',
  },
  {
    id: 's1',
    number: '1',
    title: 'Prendiendo un Bombillo (Circuito Cerrado)',
    shortTitle: 'Circuito Cerrado',
    emoji: '💡',
    badgeId: 'circuito-cerrado',
    misconceptionId: 'one-wire-myth',
    misconceptionLabel: 'Superó el mito de "basta un solo cable"',
    stars: 15,
    summary:
      'La electricidad necesita un camino completo de ida y vuelta llamado circuito cerrado, con dos puntos de contacto en la pila y dos en el bombillo.',
    papapaIntro: {
      tomas:
        'Tomás, vamos a ayudar al bombillo a prender. Prueba conectar los cables a la pila y mira cuándo prende y cuándo NO prende.',
      manuel:
        'Manuel, prueba distintas formas de conectar la pila y el bombillo. ¡En ciencia, los intentos que NO prenden también nos enseñan muchísimo!',
      gonzalo:
        'Gonzalo, prueba las 4 conexiones clásicas: 1 cable, dos cables en el mismo punto (cortocircuito), circuito abierto y circuito cerrado. Registra lo que pasa.',
    },
    keyTakeaway:
      'Un circuito eléctrico es un camino cerrado completo. Si solo pones un cable o lo dejas abierto, la electricidad no circula. Si juntas los dos polos sin carga ocurre un cortocircuito.',
    reflectionPrompt: 'Todos los montajes donde el bombillo encendió tenían en común que...',
    sandboxPreset: 'simple',
  },
  {
    id: 's2',
    number: '2',
    title: 'Motores, Pitos y Sentido de la Corriente Directa',
    shortTitle: 'Polaridad DC',
    emoji: '🧭',
    badgeId: 'polaridad-pro',
    misconceptionId: 'clashing-currents',
    misconceptionLabel: 'Entendió el flujo en una sola dirección (DC)',
    stars: 15,
    summary:
      'En Corriente Directa (DC) las cargas fluyen en una sola dirección. Descubre cómo reaccionan bombillos, motores y zumbadores al invertir la polaridad.',
    papapaIntro: {
      tomas:
        '¡Mira esa banderita en el motor, Tomás! Toca el botón de voltear la pila y mira cómo cambia de lado. ¡Y escucha el pito!',
      manuel:
        'Manuel, conecta el bombillo, el motor con banderita y el pito. Fíjate en los colores rojo positivo y negro negativo cuando volteas la pila.',
      gonzalo:
        'Gonzalo, aquí desmontamos una gran idea: la electricidad no "choca" en el medio; fluye en un solo sentido (- hacia +). Compara Corriente Directa (pilas) con Corriente Alterna (120V de casa).',
    },
    keyTakeaway:
      'En Corriente Directa (DC), los electrones salen del polo negativo (-) y viajan en un solo sentido hacia el positivo (+). El bombillo prende igual, el motor invierte su giro y el zumbador solo suena en un sentido.',
    reflectionPrompt: 'Al invertir los cables de la pila en el motor y en el zumbador me di cuenta de que...',
    sandboxPreset: 'motor',
  },
  {
    id: 's3',
    number: '3',
    title: 'Conductores y Aislantes (Circuito de Prueba)',
    shortTitle: 'Conductores',
    emoji: '🔍',
    badgeId: 'detective-materiales',
    misconceptionId: 'binary-conductivity',
    misconceptionLabel: 'Comprendió la conductividad como un continuo',
    stars: 15,
    summary:
      'Prueba distintos materiales en un circuito para descubrir cuáles dejan pasar la electricidad fácilmente (conductores) y cuáles la frenan (aislantes).',
    papapaIntro: {
      tomas:
        'Tomás, vamos a ser detectives de materiales. Pon la cuchara, la madera, el borrador y la llave en el puente para ver si el bombillo prende.',
      manuel:
        'Manuel, prueba los materiales en el circuito de prueba y mira qué pasa por dentro de un cable: metal conductor adentro y plástico aislante afuera.',
      gonzalo:
        'Gonzalo, observa que la conductividad no es solo "sí o no": el cobre da luz fuerte, el grafito da luz tenue y la goma aísla casi por completo.',
    },
    keyTakeaway:
      'Los metales como el cobre y el aluminio son buenos conductores (como una pista lisa para una pelota); la madera, goma y plástico son aislantes (pista rugosa) que nos protegen.',
    reflectionPrompt: 'Los materiales que dejaron encender el bombillo tienen en común que...',
  },
  {
    id: 's4',
    number: '4',
    title: 'El Interruptor: Controlando el Camino',
    shortTitle: 'Interruptor',
    emoji: '🎚️',
    badgeId: 'guardian-interruptor',
    misconceptionId: 'local-reasoning',
    misconceptionLabel: 'Superó el razonamiento local de interruptores',
    stars: 15,
    summary:
      'Un interruptor usa piezas conductoras para abrir o cerrar el circuito sin desconectar la pila, y partes aislantes para tocarlo con seguridad.',
    papapaIntro: {
      tomas:
        'Tomás, toca el clip del interruptor para abrir y cerrar el camino. ¡Mira cómo se detienen los puntitos de luz cuando lo abres!',
      manuel:
        'Manuel, prueba poner el interruptor antes del bombillo y después del bombillo. ¿Funciona igual en ambos lugares?',
      gonzalo:
        'Gonzalo, comprueba que un interruptor afecta TODO el circuito a la vez sin importar dónde se ubique en el lazo. Además descubre cómo ahorrar energía en casa.',
    },
    keyTakeaway:
      'Interruptor viene de "interrumpir": al abrirse en cualquier punto de un circuito simple, detiene el flujo en todo el camino.',
    reflectionPrompt: 'Yo pensaba que si ponía el interruptor después del bombillo..., pero al probar vi que...',
  },
  {
    id: 'cp1',
    number: '★1',
    title: 'Reto de Predicción Intermedio',
    shortTitle: 'Reto Predicción',
    emoji: '🧪',
    badgeId: 'cientifico-prediccion',
    stars: 20,
    summary:
      'Antes de probar, predice como un verdadero científico si cada uno de estos 4 montajes encenderá el bombillo y por qué.',
    papapaIntro: {
      tomas:
        '¡Momento de detective, Tomás! Mira cada dibujo y toca SÍ o NO para adivinar si el bombillo va a prender. ¡Luego lo probamos!',
      manuel:
        '¡Muy bien, Manuel! Antes de encender, predice cuáles de estos 4 circuitos van a prender y comprueba tus respuestas.',
      gonzalo:
        'Gonzalo, esta es la evaluación intermedia de Pequeños Científicos: predice si enciende cada montaje y elige la explicación técnica correcta.',
    },
    keyTakeaway:
      'Predecir antes de experimentar y luego verificar con evidencia es la herramienta más poderosa de un científico y un técnico.',
    reflectionPrompt: 'En el reto de predicción acerté porque me fijé en...',
  },
  {
    id: 's5',
    number: '5',
    title: 'Cargas, Resistencias y el Tanque Capacitor',
    shortTitle: 'Resistencias y Capacitor',
    emoji: '🛡️',
    badgeId: 'escudo-resistencia',
    misconceptionId: 'current-consumed',
    misconceptionLabel: 'Entendió resistencia protectora y almacenamiento capacitivo',
    stars: 20,
    summary:
      'Toda carga opone resistencia. Aprende a proteger un LED con una resistencia y a guardar energía rápida en un capacitor.',
    papapaIntro: {
      tomas:
        'Tomás, mira dos piezas mágicas: la resistencia es como un freno que cuida al bombillo LED, y el capacitor es un tanque que guarda chispitas.',
      manuel:
        'Manuel, conecta el LED a una pila fuerte y ponle su resistencia protectora para que no salga humito. Luego carga el tanque del capacitor.',
      gonzalo:
        'Gonzalo, experimenta con voltaje (FEM), resistencias (100Ω, 330Ω, 1kΩ) y carga/descarga de un capacitor que mantiene el LED encendido al abrir la pila.',
    },
    keyTakeaway:
      'La resistencia controla cuánta corriente circula y protege componentes delicados como los LED. El capacitor almacena carga eléctrica temporalmente y la libera cuando se desconecta la pila.',
    reflectionPrompt: 'Descubrí que cuando agrego una resistencia o cargo un capacitor ocurre que...',
    sandboxPreset: 'capacitor',
  },
  {
    id: 's6',
    number: '6',
    title: 'Circuitos en Serie: Un Solo Camino',
    shortTitle: 'En Serie',
    emoji: '🚂',
    misconceptionId: 'distance-dims-bulb',
    misconceptionLabel: 'Comprendió que en serie el voltaje se reparte igual',
    stars: 15,
    summary:
      'Como ir de Casa al Colegio y luego a la Tienda por una sola calle: si quitas un bombillo se apagan todos, y el voltaje se reparte.',
    papapaIntro: {
      tomas:
        'Tomás, estos dos bombillos van en el mismo trencito. Mira qué pasa si quitas uno del camino: ¡el tren se detiene!',
      manuel:
        'Manuel, compara el brillo de 1 bombillo con 2 bombillos en serie y descubre qué pasa al desconectar cualquiera de los dos.',
      gonzalo:
        'Gonzalo, comprueba que en serie todos los bombillos iguales brillan lo mismo (no brilla más el cercano a la pila), pero más suave porque el voltaje se divide.',
    },
    keyTakeaway:
      'En un circuito en serie la electricidad recorre un único camino. Si un elemento se desconecta, todo se apaga; además, los bombillos comparten el voltaje y brillan menos.',
    reflectionPrompt: 'Al comparar 1 bombillo solo contra 2 en serie observé que...',
    sandboxPreset: 'series',
  },
  {
    id: 's7',
    number: '7',
    title: 'Circuitos en Paralelo, Mixtos y la Ciudad',
    shortTitle: 'En Paralelo',
    emoji: '🏙️',
    badgeId: 'arquitecto-caminos',
    misconceptionId: 'constant-current-battery',
    misconceptionLabel: 'Reconoció caminos independientes y voltaje constante en paralelo',
    stars: 20,
    summary:
      'Caminos independientes desde la batería a cada carga: brillan con toda su fuerza y si apagas uno, los demás siguen funcionando, ¡como en nuestra casa!',
    papapaIntro: {
      tomas:
        'Tomás, ahora cada casita tiene su propio camino. Prueba apagar una luz y verás que la otra sigue brillando feliz.',
      manuel:
        'Manuel, construye caminos independientes para iluminar la casa, el colegio y el parque sin que se apaguen entre sí.',
      gonzalo:
        'Gonzalo, compara serie vs. paralelo, diseña la red de "Iluminando la Ciudad" y explora cómo funcionan los circuitos mixtos.',
    },
    keyTakeaway:
      'En paralelo existen varios caminos independientes con el mismo voltaje. Si una rama se abre, las otras siguen encendidas. Un circuito mixto combina serie y paralelo.',
    reflectionPrompt: 'Las casas y ciudades usan circuitos en paralelo porque...',
    sandboxPreset: 'parallel',
  },
  {
    id: 's8',
    number: '8',
    title: 'Diseñando con Circuitos: "¡NO TOCAR!" y Alarma',
    shortTitle: 'Diseñando',
    emoji: '🏆',
    badgeId: 'ingeniero-taller',
    stars: 25,
    summary:
      'Tecnología viene de técne (oficio) + logía (estudio). Pon a prueba tu pulso en el juego "¡NO TOCAR!" y diseña la alarma de puerta.',
    papapaIntro: {
      tomas:
        '¡Última estación, Tomás! Juega a mover el aro por el alambre sin tocarlo. ¡Si lo tocas se cierra el circuito y suena el pito!',
      manuel:
        '¡A jugar con ciencia, Manuel! Supera el reto de pulso firme "¡NO TOCAR!" y ayuda a diseñar una alarma para una puerta.',
      gonzalo:
        '¡Reto final de Ingeniero Jefe, Gonzalo! Supera el recorrido difícil de "¡NO TOCAR!" y diseña el circuito de la alarma de puerta de Julia.',
    },
    keyTakeaway:
      'El conocimiento de circuitos nos permite crear dispositivos útiles: juegos, linternas, alarmas y soluciones reales para ayudar a las personas.',
    reflectionPrompt: 'Con todo lo que aprendí sobre Corriente Directa, el invento que quiero construir con Papapa es...',
  },
];

export const FUTURE_ROUTES = [
  {
    id: 'logica-matematicas',
    emoji: '🧠',
    title: 'Ruta 2: Lógica y Matemáticas del Taller',
    subtitle: 'Conjuntos (Venn), Compuertas AND/OR/NOT, Principio del Palomar, Algoritmos y Topología.',
    color: 'from-indigo-50 to-sky-50 border-indigo-200',
  },
  {
    id: 'mecanica-hidraulica',
    emoji: '🔧',
    title: 'Ruta 3: Herramientas, Engranajes y Agua',
    subtitle: 'Uso seguro de herramientas reales, palancas, poleas, presión de agua y bases de refrigeración.',
    color: 'from-emerald-50 to-teal-50 border-emerald-200',
  },
  {
    id: 'energia-robotica',
    emoji: '☀️',
    title: 'Ruta 4: Energía Solar, Sensores y Robótica',
    subtitle: 'Paneles solares, baterías recargables, diagnóstico con multímetro y puente al robot ESP32.',
    color: 'from-amber-50 to-orange-50 border-amber-200',
  },
];

export const CHECKPOINT1_QUESTIONS = [
  {
    id: 'q1',
    title: 'Montaje A: Dos cables bien conectados',
    description: 'Un cable va del polo (+) a la rosca del bombillo y el otro del polo (-) a la punta inferior.',
    lightsUp: true,
    visualType: 'closed-good' as const,
    explanation: '¡Sí prende! La electricidad recorre un circuito cerrado pasando por los dos puntos de contacto del bombillo.',
    reasonChoices: [
      { id: 'r1', text: 'El circuito está cerrado pasando por ambos puntos de contacto.', correct: true },
      { id: 'r2', text: 'Porque la pila está muy cerca del bombillo.', correct: false },
      { id: 'r3', text: 'Porque solo hace falta un cable para que funcione.', correct: false },
    ],
  },
  {
    id: 'q2',
    title: 'Montaje B: Interruptor con clip abierto',
    description: 'El bombillo está conectado con un interruptor casero de clip, pero el clip está levantado sin tocar el alfiler.',
    lightsUp: false,
    visualType: 'open-switch' as const,
    explanation: 'No prende porque el interruptor está abierto e interrumpe el camino de la corriente.',
    reasonChoices: [
      { id: 'r1', text: 'El interruptor está abierto y rompe el circuito cerrado.', correct: true },
      { id: 'r2', text: 'El clip de metal es un material aislante.', correct: false },
      { id: 'r3', text: 'La batería se descargó instantáneamente.', correct: false },
    ],
  },
  {
    id: 'q3',
    title: 'Montaje C: Ambos cables en el mismo punto',
    description: 'Los dos cables de la batería tocan la misma parte metálica lateral del bombillo sin pasar por la base inferior.',
    lightsUp: false,
    visualType: 'short-same-point' as const,
    explanation: 'No prende (y provoca cortocircuito) porque la corriente no atraviesa el filamento del bombillo.',
    reasonChoices: [
      { id: 'r1', text: 'La corriente toma un atajo sin pasar por el filamento (cortocircuito).', correct: true },
      { id: 'r2', text: 'Los cables están muy largos.', correct: false },
      { id: 'r3', text: 'El bombillo solo enciende si tiene dos baterías.', correct: false },
    ],
  },
  {
    id: 'q4',
    title: 'Montaje D: Puente con lápiz de madera',
    description: 'Un tramo del circuito fue reemplazado por el cuerpo de madera pintada de un lápiz.',
    lightsUp: false,
    visualType: 'wood-insulator' as const,
    explanation: 'No prende porque la madera seca es un aislante y bloquea el paso de la corriente eléctrica.',
    reasonChoices: [
      { id: 'r1', text: 'La madera es un material aislante que impide el flujo eléctrico.', correct: true },
      { id: 'r2', text: 'El lápiz gira la corriente hacia atrás.', correct: false },
      { id: 'r3', text: 'Un circuito nunca puede usar otros materiales.', correct: false },
    ],
  },
];
