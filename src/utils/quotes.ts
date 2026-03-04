/**
 * Daily Quote Rotation System.
 *
 * - Sequential rotation: each day shows the next quote.
 * - No repetition until all quotes are shown.
 * - Persistent via localStorage.
 * - Automatic reset to index 0 after full cycle.
 */

const STORAGE_KEY_DATE = 'dailyQuote_lastDate';
const STORAGE_KEY_INDEX = 'dailyQuote_index';

export const QUOTES: readonly string[] = [
    'Trabaja en problemas que realmente importen.',
    'Si algo es lo suficientemente importante, hazlo incluso si las probabilidades no están a tu favor.',
    'El fracaso es una opción; no intentarlo no lo es.',
    'Piensa en términos de primeros principios, no de analogías.',
    'La innovación requiere tolerancia al riesgo.',
    'Construye cosas que el futuro necesite.',
    'Rodéate de personas más inteligentes que tú.',
    'La velocidad es una ventaja competitiva.',
    'Optimiza el producto antes que el marketing.',
    'El progreso nace de cuestionarlo todo.',
    'No sigas tendencias; crea la próxima.',
    'La ingeniería resuelve lo que la opinión complica.',
    'Acepta la crítica técnica; ignora el ruido.',
    'Trabaja más duro que la mayoría, pero con dirección clara.',
    'Divide los problemas grandes en piezas resolubles.',
    'La persistencia supera la falta de recursos.',
    'La claridad de visión reduce el miedo.',
    'Automatiza lo repetitivo; enfócate en lo estratégico.',
    'El futuro no se predice, se construye.',
    'La ambición debe ser proporcional al impacto que quieres generar.',
    'Si vas a hacer algo, hazlo tan grande que nadie pueda ignorarlo.',
    'La obsesión por mejorar cada detalle lo cambia todo.',
    'No pienses en pequeño; piensa en viral.',
    'Cada proyecto es un experimento. Aprende y escala.',
    'Si el resultado no impresiona, vuelve a intentarlo.',
    'El crecimiento es matemática aplicada a la creatividad.',
    'El riesgo inteligente acelera el éxito.',
    'Invierte todo en hacerlo mejor que ayer.',
    'Si nadie lo ha hecho, mejor.',
    'La consistencia construye imperios digitales.',
    'No esperes permiso para crear algo enorme.',
    'El algoritmo recompensa la excelencia, no el esfuerzo promedio.',
    'Reinvertir en calidad es la clave.',
    'La competencia es combustible, no amenaza.',
    'Cada error es data para optimizar.',
    'Piensa en millones aunque empieces con cero.',
    'Si no te asusta un poco, no es suficientemente grande.',
    'La atención es la nueva moneda.',
    'Optimiza todo. Siempre hay margen de mejora.',
    'El éxito extremo es el resultado de una mejora obsesiva.',
    'La disciplina vence al talento cuando el talento no trabaja.',
    'Si vas a entrenar, entrena para dominar.',
    'La mentalidad lo es todo.',
    'No compitas con otros. Supérate a ti mismo.',
    'La presión revela quién eres realmente.',
    'Trabaja en silencio hasta que el resultado hable.',
    'No temas fallar; teme no intentarlo con todo.',
    'Cada detalle importa.',
    'La grandeza se construye en lo invisible.',
    'No hay atajos hacia la excelencia.',
    'El sacrificio es el precio del respeto.',
    'Cuando otros descansan, tú mejoras.',
    'La obsesión correcta produce resultados extraordinarios.',
    'El dolor es parte del proceso, no una excusa.',
    'Entrena tu mente tan fuerte como tu cuerpo.',
    'La consistencia crea campeones.',
    'Si quieres ser diferente, haz lo que otros evitan.',
    'La confianza se gana trabajando.',
    'La meta no es participar; es dominar.',
    'Cada día es una oportunidad para acercarte a tu mejor versión.',
    'El progreso nace de la imaginación disciplinada.',
    'El futuro pertenece a quienes entienden la energía.',
    'No persigas dinero; persigue descubrimientos.',
    'La ciencia es poesía medida con precisión.',
    'La mente humana es el laboratorio más poderoso.',
    'Lo invisible gobierna lo visible.',
    'Cada gran avance fue primero considerado imposible.',
    'La intuición precede al cálculo.',
    'La innovación requiere aislamiento y enfoque profundo.',
    'El genio es paciencia aplicada al misterio.',
    'La energía, la frecuencia y la vibración explican más de lo que imaginas.',
    'El verdadero poder está en comprender la naturaleza.',
    'No temas ser incomprendido; teme no crear nada.',
    'Las ideas valen poco sin ejecución precisa.',
    'El futuro será eléctrico.',
    'La disciplina mental es superior a la fuerza física.',
    'Observa la naturaleza: allí está el diseño perfecto.',
    'La soledad puede ser el terreno de la grandeza.',
    'Visualiza primero; construye después.',
    'El avance humano depende de mentes que se atreven a pensar diferente.',
    'No estás cansado, estás cómodo. Rompe eso.',
    'Tu mente siempre se rinde antes que tu cuerpo. No la escuches.',
    'La disciplina es hacer lo que odias como si lo amaras.',
    'No negocies con tu debilidad.',
    'Si no duele, no estás creciendo.',
    'La mayoría vive en modo excusa. Tú no.',
    'Cada día es una oportunidad para volverte más duro.',
    'No busques motivación. Construye estándares.',
    'El sufrimiento es el laboratorio del carácter.',
    'Nadie viene a salvarte. Hazlo tú.',
    'El talento no importa cuando la voluntad es brutal.',
    'Tu pasado no define tu límite.',
    'La incomodidad es el precio del respeto propio.',
    'Haz una cosa hoy que odies hacer.',
    'Cuando quieras parar, apenas vas al 40%.',
    'El espejo no miente. ¿Estás dando todo?',
    'Si quieres ser raro, trabaja cuando nadie mira.',
    'El dolor es temporal. El orgullo es permanente.',
    'No seas promedio. El promedio es invisible.',
    'La grandeza empieza cuando decides no rendirte.',
] as const;

/**
 * Returns today's date in YYYY-MM-DD format.
 */
function getTodayString(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Gets the daily quote index, advancing it if the day has changed.
 * Persists state in localStorage. Cycles through all quotes before repeating.
 */
export function getDailyQuoteIndex(): number {
    const today = getTodayString();
    const lastDate = localStorage.getItem(STORAGE_KEY_DATE);
    let index = parseInt(localStorage.getItem(STORAGE_KEY_INDEX) || '0', 10);

    if (isNaN(index) || index < 0 || index >= QUOTES.length) {
        index = 0;
    }

    if (lastDate !== today) {
        // Only increment if we've seen a previous date (not first visit)
        if (lastDate !== null) {
            index = (index + 1) % QUOTES.length;
        }
        localStorage.setItem(STORAGE_KEY_DATE, today);
        localStorage.setItem(STORAGE_KEY_INDEX, String(index));
    }

    return index;
}

/**
 * Returns today's quote string.
 */
export function getDailyQuote(): string {
    return QUOTES[getDailyQuoteIndex()];
}
