# CLAUDE.md — Gym Tracker (PWA personal + generador de rutinas)

> Instrucciones permanentes del proyecto. Leelas completas antes de hacer cualquier cosa.
> Idioma de trabajo: español, directo y cercano. Si un dato no está en este archivo ni en HISTORIAL.md, no lo inventes: preguntalo.

---

## 1. Contexto del proyecto

Este repo tiene dos partes:

1. **Una PWA personal (un solo usuario)** para registrar mis entrenamientos del gimnasio: pesos, reps por serie, notas, fechas y "completado" por ejercicio, más un historial. Tiene que funcionar **sin conexión**: en mi gimnasio la señal es inestable (en algunas zonas solo hay 3G).
2. **La generación de rutinas de 4 semanas ("ciclos")**: Claude Code genera cada ciclo nuevo como un JSON que la app importa, apoyándose en `HISTORIAL.md` para decidir qué mantener, qué rotar y cuánto cargar.

La app nació como un *artifact* de claude.ai, pero **la PWA se hizo de cero** (decisión del 21/10/2026): el artifact no está en el repo ni se usa como base. La sección 6 describe el comportamiento esperado. Código en `/app/` (HTML/CSS/JS vanilla, sin frameworks ni bundler).

Estructura del repo:

```
/CLAUDE.md                  ← este archivo
/HISTORIAL.md               ← resumen de cada ciclo (leer SIEMPRE antes de generar una rutina)
/app/                       ← la PWA (index.html, css/, js/core.js = lógica pura, js/app.js = interfaz, sw.js, manifest, icons/)
/rutinas/ciclo-N.json       ← una rutina por ciclo
/rutinas/ciclo-actual.json  ← copia del ciclo vigente (es lo que carga la app)
/exports/                   ← exports JSON de la app al cerrar cada ciclo (solo en la compu, ignorados por git) + Historial_Bloques.xlsx (sí se versiona)
/scripts/                   ← build.mjs, validar-rutina.mjs, iconos.mjs, serve.mjs
/tests/                     ← node --test: core.test.mjs (lógica) y app.test.mjs (jsdom)
/dist/                      ← salida del build (no se versiona); es lo único que se publica
```

Comandos: `npm test` · `npm run validar` · `npm run build` · `npm run serve` (prueba local de `dist/`) · `npm run iconos` · `npm run historial` (Excel de ciclos).

**Publicación:** repo privado en GitHub → Cloudflare Pages (build command `npm run build`, output `dist`). El build valida todas las rutinas (si alguna falla, no publica), copia `app/` + `rutinas/ciclo-actual.json` y versiona el service worker. `CLAUDE.md`, `HISTORIAL.md` y `exports/` nunca se publican.

Estado: ciclo vigente = **5** (desde el 21/12/2026), el primero con **foco + calidad** (§3.1). Ciclos 1–4 cerrados: exports en `exports/` y resumen en HISTORIAL.md.

---

## 2. Mi perfil

**Persona y objetivo**
- Mujer. Entreno con barra de mujer (35 lb / ~15 kg).
- Objetivo principal: **resultados físicos** (no me interesa la comunidad ni los "retos"). Hipertrofia y fuerza de **glúteo**, con énfasis en tren inferior y metodología de **Bret Contreras**. También quiero **buenos cuádriceps, isquios y pantorrillas**, y **sin descuidar el tren superior** (bíceps, tríceps y hombros bien trabajados).
- Por qué cambié de método: durante años hice los retos genéricos de RichFitTips (3 por año, ejercicios que cambian cada semana, sin personalizar) y **no progresé en pesos**. Quiero **progresión de cargas medible**.

**Nivel:** intermedio. Años entrenando, pero sin progresión estructurada. Referencia de fuerza (ciclo 1): hip thrust con barra libre, 100 lb por lado + barra de mujer (235 lb en total), series de 4–6 reps @RPE9.

**Disponibilidad**
- 5 días por semana: **lunes, martes, miércoles, jueves y sábado**. Descanso: **viernes y domingo**.
- Si no puedo el sábado, hago el Día E el viernes. A veces invierto días (una vez hice D y C intercambiados): la app debe permitir elegir el día a mano.
- Tiempo por sesión: **~60 min** (20/12/2026): 6 ejercicios + core por día. Preguntarme igual antes de cada ciclo.
- Actividad extra: meta de 8.000–10.000 pasos diarios; camino ~10 min en walking pad en casa por la tarde-noche. A veces hago el ejercicio de abdomen en casa, de noche: es válido.

**Unidades y carga**
- Libras por defecto (la app permite kg). Cargo la barra **por lado** ("90 lb por lado + barra de mujer"), así que la app necesita calculadora por lado/total.
- Discos confirmados: 45, 35, 25, 10, 5 y 2,5 lb (la app sugiere los menos discos posibles). Barras: de mujer 35 lb (la habitual) y de hombre 45 lb (a veces la uso si la otra está ocupada). El salto mínimo en máquinas y mancuernas suele ser de 5 lb.
- **Saltos de carga por equipo** (confirmado 16/11/2026): poleas/cables (incluye jalón, face pull, Pallof, cuerda) de 5 en 5 kg · extensión de cuádriceps y curl femoral sentado de 5 en 5 kg · aductor, abductor y pec deck de 4 en 4 kg (mis registros: 12, 16, 20, 24, 28…) · discos 2,5 lb mínimo por lado (5 lb en total) · mancuernas de 5 en 5 lb hasta 40 y después de 10 en 10 (50, 60…). Con discos (en lb): remo T, curl femoral arrodillado, elevación de talones, prensa, Smith, press de pecho en máquina ("10 lb c/l").
- **Progresar de a poco:** no quiero saltos grandes. En ejercicios chicos (elevación lateral en polea, posteriores, bíceps, tríceps, aperturas) subir de peso cuesta mucho y me puedo lastimar: primero muchas más reps, después el salto.

**Lesiones / limitaciones:** ninguna reportada. Sudo mucho y los días de pierna pesada el cansancio "pega" (probé electrolitos; sin mareos ni calambres). Preguntarme por molestias al iniciar cada ciclo.

**Dispositivo:** solo el celular (iPhone, Safari, app anclada a la pantalla de inicio).

**Estética de la app:** tonos azules, celeste y gris; fondo blanco o gris muy claro; limpia y profesional. Modo claro por defecto (no seguir el modo oscuro del sistema salvo que yo lo elija). Tarjetas plegables (resumen por defecto, formulario al tocar).

**Equipo del gimnasio**
- *Confirmado:* barra libre (de mujer), banco, discos, mancuernas (siempre hay), máquina Smith (la uso casi siempre para sentadilla), prensa de piernas, extensión de cuádriceps, curl femoral (sentado y arrodillado unilateral), abducción sentada, aducción, poleas/cables (abducción, patadas, pushdown, cuerda, remo bajo, curl bajo), hiperextensión 45°, bandas de resistencia.
- *Incluido en mis rutinas pero NO confirmado explícitamente:* curl femoral acostado, kickback en máquina de glúteo, reverse pec deck, press de pecho en máquina, jalón al pecho, dominadas, rueda abdominal, elevación de talones de pie y sentado.
- **En casa (22/12/2026):** solo mancuernas, ligas (bandas) y banca; menos opciones y menos peso. Los días que no puedo ir entreno en casa (campo `home` de la rutina, §4). Pesos de las mancuernas de casa: no registrados.
- **Limitación clave:** las Smith de mi gym **no sirven para hip thrust** → el hip thrust siempre es con **barra libre en banco**.

**NO quiero / no puedo / no me convencen** (no volver a incluir sin preguntarme):
- Sentadilla frontal · hip thrust con pies elevados (American) · fondos en paralelas · flexiones diamante · monster walk cargado con banda · curl femoral con balón suizo · pull-through en polea/banda.
- Hip thrust en Smith · puente de glúteo desde el suelo con barra (incómodo de montar).
- Frog pump en el suelo como ejercicio principal (no puedo cargar suficiente peso; solo sirve como *alternativa* en reps altas).
- Plancha copenhague como principal (prefiero aducción en máquina; queda como alternativa).

**Imprescindibles / preferidos**
- **Sentadilla búlgara** ("un must"), hip thrust con barra libre, sentadilla en Smith con pies adelante.
- También me gustan: zancada reversa, step-ups, hiperextensión 45°, aducción en máquina, kickbacks.
- Una **alternativa por ejercicio** si la máquina/barra está ocupada (las de mancuerna no la necesitan).

**Cómo quiero que trabajes conmigo**
- Antes de cerrar un ciclo nuevo, mostrame la lista de ejercicios para que marque cuáles no conozco o no me gustan.
- No me digas que algo está listo sin haberlo probado (me pasó con la app; ver sección 6).
- Explicame el porqué de las recomendaciones de forma simple (RPE, deload, progresión).
- Si cambio un ejercicio, actualizá todo junto: JSON del ciclo + app + HISTORIAL.md.

---

## 3. Pautas para generar rutinas

### 3.1 Estructura del ciclo (4 semanas)

| Semana | Fase | Esfuerzo | Series y notas |
|---|---|---|---|
| S1 | Adaptación | RPE 7 (3 reps en reserva) | Plan completo. Calibrar el peso con la primera serie. |
| S2 | Intensificación | RPE 8 (2 en reserva) | Plan completo; subir peso donde el target diga "(+peso)". |
| S3 | Pico | RPE 9 (1 en reserva) en los básicos | 3–4 series pesadas de menos reps; hip thrust del Día A suma 1 serie de rematado 15–20 reps. |
| S4 | Descarga (deload) | RPE 5–6 | 2 series, ~50–60% del peso de S3 (la app sugiere 55%). Sin pulsos ni rematado. |

- En descarga puedo hacer 3 series si quiero (2 se me hace poco): no es problema mientras el peso siga liviano y termine con 4+ reps en reserva.

**Foco + calidad (desde el ciclo 5, decidido el 20/12/2026).** Progresar en todos los ejercicios a la vez no se sostiene en un año (Bret prioriza un par de ejercicios por bloque), y la app me pedía más peso sin haber mejorado en reps, sobre todo con mancuernas. Por eso:
- **2 ejercicios foco por bloque** (`"focus": true`, estrella en la app). Solo estos siguen la tabla de arriba (S1 RPE 7 → S2 RPE 8 con "(+peso)" → S3 RPE 9 con récord). Rotan cada bloque (ciclo 5: búlgara en Smith y jalón con agarre neutro), así cada patrón tiene su turno en el año.
- **El resto va en calidad:** mismo rango en S1–S3, S1 @RPE7 y S2–S3 @RPE8, **sin "(+peso)", sin pico y sin fallo**. S4 = descarga igual que siempre.
- No marcar como foco ejercicios chicos (laterales, bíceps, tríceps, aperturas): ahí la progresión es por reps.
- La descarga usa los **mismos ejercicios** del ciclo (cambia carga y volumen, no el movimiento).

### 3.2 Semana tipo

| Día | Clave | Enfoque |
|---|---|---|
| Lunes | A | Glúteo #1 — sesgo vertical |
| Martes | B | Tren superior — empuje |
| Miércoles | C | Glúteo #2 — sesgo unilateral |
| Jueves | D | Tren superior — tirón |
| Viernes | — | Descanso (o Día E si no pude el sábado) |
| Sábado | E | Glúteo #3 — metabólico / lockout |
| Domingo | — | Descanso |

### 3.3 Metodología Bret Contreras ("regla de tercios")

- Los 3 días de pierna son **días de glúteo completos**: cada uno trabaja los 4 patrones — **thrust/bridge, squat/lunge, hinge/pull y abducción** — rotando la variante de cada patrón entre sesiones. No hay días separados de "cuádriceps" o "isquios" (el volumen que viene después de un patrón que te fríe las piernas se vuelve volumen basura).
- Reparto semanal aproximado: 1/3 patrones verticales, 1/3 horizontales, 1/3 abducción (lateral/rotacional).
- Variantes dentro de cada patrón: thrust (rango completo + trabajo de lockout: pausas, pulsos, barra + banda) · squat/lunge (bilateral + unilateral) · hinge (vertical + horizontal: RDL, hipers) · abducción (plano frontal + transverso).
- Volumen orientativo: ~4 ejercicios de glúteo por sesión × 3 sesiones ≈ 36 series semanales de glúteo. Cuádriceps e isquios reciben ~9 series cada uno de forma indirecta, más un accesorio dedicado (extensión de cuádriceps / curl femoral) para reforzarlos.
- **El hip thrust cambia de variante en cada día de glúteo:** Día A pesado con pausa de 2 s arriba → Día C más liviano (≈15–20% menos peso que el Día A) con pulsos → Día E unilateral / B-stance. Siempre con barra libre. En el ciclo 4 el Día C usa el **Kas glute bridge** (rango corto, 1 s arriba) como trabajo de lockout en lugar de los pulsos.
- **Pulsos:** se hacen **al final de la serie** (después de la última repetición, quedándose arriba), no en cada rep. 10 pulsos en S1–S2, 15 en S3. Ninguno en descarga.
- Tren superior: 2 días de ~7 ejercicios. Empuje con **2 ejercicios de tríceps**; tirón con **2 de bíceps**; hombro lateral y posterior; core.
- Frecuencias mínimas por semana: pantorrillas 2×, curl femoral 2×, cuádriceps accesorio 1–2×, aducción 1×.
- **Core:** 1 ejercicio por día de entrenamiento (~15 series semanales), variando el tipo: anti-extensión (planchas, rueda), anti-rotación (bird dog, dead bug, Pallof) y flexión (elevaciones de piernas). Son `noWeight` (no exigen peso). Puedo hacerlos en casa de noche.
- Activación previa en días de pierna (bandas: monster walk, clamshell, sentadilla o puente con banda). En tren superior: movilidad + series de aproximación.

### 3.4 Progresión de carga

- El esfuerzo se guía por **RPE**, no por números fijos. Los pesos de las tablas son estimaciones: manda la primera serie.
- **Doble progresión** en accesorios y en máquinas de saltos de 5 lb: primero subir reps dentro del rango; al llegar al techo en todas las series, subir 5 lb y volver al piso del rango. Es normal quedarse 2–3 semanas con el mismo peso.
- "(+peso)" en un target = subir peso respecto de la semana anterior (la app sugiere +5 lb). **Desde el ciclo 5, solo en los foco.**
- **Calidad = doble progresión pura** (la app lo aplica sola a todo lo que no es foco): el peso sube solo con el techo del rango en **todas** las series y si el RPE marcado no fue más alto que el pedido; de a un escalón. No sube por el ciclo anterior, por el +5% de S1 ni por un RPE marcado bajo. Si el siguiente peso es un salto de **10% o más** (mancuerna 30 → 35 lb, polea 5 → 10 kg), primero 2 reps por encima del techo en todas (2 a 6 en saltos de 20%+, una más en ejercicios chicos).
- Entre ciclos se compara **S1 contra S1** (mismo RPE y rango), nunca la S1 nueva contra el pico de la S3. Peso de arranque: S1 del ciclo anterior **+5–10%** en compuestos grandes (+5–10 lb) y +2,5–5 lb en tren superior; en accesorios, primero reps.
- Ejercicio que vuelve tras una o más rotaciones de ausencia: tomar como referencia su **último peso pico registrado** (HISTORIAL.md / exports) y arrancar igual o apenas más alto; confirmar con el RPE de la primera serie.
- Si en S1 un peso se siente RPE 8–9 (más pesado de lo previsto): bajar 10–15 lb en la sesión siguiente, o dejarlo y reutilizarlo en S2 (que pide RPE 8).
- Serie de rematado (S3, hip thrust del Día A): 1×15–20 con ~40–50% menos del peso de las series pesadas.
- Descarga: 50–60% del peso de S3, RPE 5–6.

### 3.5 Rangos de series, reps y descanso

- Compuestos pesados: 3–4 series. Reps por semana: S1 8–10 · S2 6–8 · S3 4–6. Peso muerto (sumo/convencional): 4×6–8 → 4×5–6 → 3×3–5.
- Unilaterales: 3×8–12 por pierna/lado.
- Accesorios: 3×12–15. Abducción/aducción 3×15–20 (20–25 en S3). Gemelos 3–4×12–25.
- Core: reps o segundos según el ejercicio, 3 series (2 en descarga).
- **Descanso sugerido** (orientativo; ajusto según cómo me sienta): peso muerto pesado 120–150 s · compuestos principales 90–120 s · unilaterales/moderados 75–90 s · accesorios 45–60 s · core 30–45 s.

### 3.6 Cómo elegir y rotar ejercicios

- Cada ciclo nuevo **rota variantes dentro de cada patrón** (estímulo fresco) y conserva los "imprescindibles" de la sección 2. Respetar siempre la lista de "NO quiero".
- Rotar, no reinventar: se mantienen la estructura de días, el orden de patrones, la progresión y el descanso; cambian las variantes.
- **Nombres (criterio acordado el 22/10/2026):** `name` identifica el ejercicio y se escribe **igual en todos los ciclos** (historial, récord y sugerencias agrupan por nombre exacto). **Van en el nombre** el implemento, el agarre, la posición de pies, la postura y la banda (todo lo que cambia el ejercicio o su carga): "Jalón al pecho" ≠ "Jalón al pecho con agarre neutro", "Sentadilla en Smith" ≠ "Sentadilla en Smith con pies adelante", "Abducción en máquina sentada" ≠ "… con torso inclinado", "Hip thrust con barra libre + pulsos" ≠ "… + banda + pulsos". **Van en `protocol`** (solo descriptivo, con tiempo o reps si hace falta) la pausa, los pulsos y el apoyo: "Hip thrust con barra libre" con o sin "Pausa 2 s arriba" es el mismo ejercicio. Los pulsos que bajan mucho la carga también separan: "Hip thrust con barra libre + pulsos" (Día C, ~15–20% más liviano) es distinto de "Hip thrust con barra libre" (Día A). Nunca poner opciones en el nombre ("X o Y", "X / Y"): una va en `name` y la otra en `alt`. Si el implemento cambia la carga (barra vs. mancuerna, máquina vs. polea), es otro ejercicio y lleva otro nombre.
- **Alternativas (22/10/2026):** `alt` puede ser un texto o una lista de **hasta 2**, *solo si aplica*: otro ejercicio y/o **el mismo con otro accesorio** (mancuerna, polea, máquina, disco). Ej.: `"alt": ["Remo con barra", "Remo sentado en máquina"]`. Todo ejercicio que dependa de máquina, barra o banco fijo lleva al menos una; los de mancuerna o peso corporal pueden llevar `null` si no hay una alternativa útil. La alternativa se escribe con el nombre completo de ese ejercicio (mismo criterio de nombres), porque su peso se registra bajo ese nombre.
- Se pueden reutilizar variantes de ciclos anteriores después de 1–2 ciclos, usando el peso de referencia registrado.
- Catálogo por patrón (`[C1]` / `[C2]` = ya usado en ciclo 1 / ciclo 2):
  - **Thrust/Bridge:** hip thrust barra libre con pausa 2 s [C2] · barra + banda + pulsos [C1] · barra + pulsos, más liviano [C2] · unipodal / puente a 1 pierna [C1] · B-stance [C2, C4] · pirámide de Bret [C3] · Kas glute bridge con barra libre [C4] · alternativas: con mancuerna en banco, en máquina (sin confirmar), frog pump con mancuerna en reps altas.
  - **Squat/Lunge:** sentadilla en Smith (trasera [C1], pies adelante [C2]) · prensa de piernas (alt.) · búlgara [C1 alt., C2] · step-up [C1 alt., C2] · zancada reversa con déficit [C2] · zancada caminando [C1 alt.] · split squat y goblet (alt.) · búlgara en Smith [C4] · zancada reversa en Smith [C4].
  - **Hinge:** RDL bilateral [C1] · RDL a una pierna [C2] · peso muerto convencional [C1] · peso muerto sumo [C2] · hiperextensión 45° [C1] · buenos días [C2] · RDL con barra [C3, molestó la espalda] · RDL búlgaro con mancuerna (pie de atrás en banco, carga contralateral) [C4] · sumo con mancuerna [C4] · versiones con mancuernas (alt.).
  - **Abducción/rotación:** máquina sentada [C1] · de pie en cable [C2] · máquina sentada con torso inclinado [C2] · kickback en polea [C1] · kickback en máquina de glúteo [C2] · patada en polea en diagonal 45° [C4] · banda de pie (alt.) · abducción acostada de lado con mancuerna (Bret) [C4].
  - **Aducción:** máquina [C1, C2] · plancha copenhague (alt.).
  - **Cuádriceps accesorio:** extensión de cuádriceps [C1] · extensión unilateral (la hice en lugar de la zancada en el ciclo 2).
  - **Isquios accesorio:** curl femoral sentado [C1] · arrodillado a una pierna [C2] · acostado [C2, C4] · sentado a una pierna [C4] · puente de isquios con talones en banco (alt.).
  - **Pantorrillas:** de pie [C1, C2] · sentado [C2].
  - **Empuje:** press banca plano [C1] · inclinado con mancuernas [C2] · press militar con mancuernas [C1] · Arnold [C2] · press de pecho en máquina [C2] · laterales con mancuerna [C1] / en polea [C2] · tríceps: pushdown [C1], overhead con cuerda [C2], press francés o copa [C1, C2, C3], extensión con cuerda [C4], sobre la cabeza a una mano en polea [C4], patada en polea [C4].
  - **Tirón:** dominadas/jalón [C1] · jalón agarre neutro [C2] · remo con barra [C1] · remo en polea baja [C2] · remo unilateral con mancuerna [C1, C2] · face pull [C1] · reverse pec deck [C2] · curl barra/mancuerna [C1] · curl en polea baja [C2] · martillo/inclinado [C1] · concentrado [C2] · pullover en polea [C4] · elevación posterior a una mano en polea [C4] · curl bayesiano en polea [C4].
- **Variedad (23/11/2026):** punto intermedio. Rotar lo que se repitió 2–3 ciclos seguidos con variantes conocidas (otro ángulo, polea, unilateral); mantener lo que tiene progresión. Le gustan la polea y lo unilateral en espalda, hombros y brazos. No reinventar la rutina entera.
  - **Core:** elevación de piernas colgado [C1] · plancha con elevación de pierna [C2] · plancha lateral [C1] · plancha con toque de hombro [C2] · plancha con desplazamiento [C2] · Pallof [C1] · rueda abdominal [C2] · dead bug [C1] · bird dog [C2] · crunch en polea [C3, C4] · leñador en polea [C4] · elevación de piernas acostada [C4]. No le gusta: plancha lateral con abducción de pierna.
- Usados en el ciclo 5: ver su entrada en HISTORIAL.md.
- Antes de guardar el ciclo: mostrarme la lista final de ejercicios para que la apruebe o la cambie.

### 3.7 Cierre de ciclo

1. En la app: ⚙ → Ciclos → **Cerrar ciclo N**. Verifica que el máximo (peso y reps) de cada ejercicio quede en el historial, descarga el export, guarda el historial, comprueba la escritura y recién ahí borra el ciclo del celular (si algo no verifica, no borra nada). Pedirme ese export → guardarlo en `/exports/ciclo-N-export.json`.
2. Resumir en `HISTORIAL.md`: pesos pico por ejercicio (con las reps de ese pico) y cómo me fue. Las semanas con `home: true` (en casa) **no cuentan como pico**: mencionarlas aparte (qué días fueron en casa y qué se hizo).
3. Agregar **una hoja por ciclo** a `/exports/Historial_Bloques.xlsx` con `npm run historial` (lee `exports/ciclo-N-export.json` y solo agrega las hojas que faltan). Un solo Excel que crece; nada de un archivo por ciclo.

---

## 4. Formato JSON de una rutina

Cada ciclo es un archivo `rutinas/ciclo-N.json`. Se basa en el arreglo `DAYS` del artifact (campos marcados *original*) más metadatos nuevos (*nuevo*).

### Ejemplo corto

```json
{
  "schemaVersion": 1,
  "cycle": 3,
  "name": "Programa Glúteo — Ciclo 3",
  "startDate": "2026-11-02",
  "unitDefault": "lb",
  "weeks": ["Semana 1", "Semana 2", "Semana 3", "Semana 4"],
  "weekShort": ["S1", "S2", "S3", "S4 (Deload)"],
  "notes": "Texto libre: qué cambió respecto del ciclo anterior.",
  "days": [
    {
      "key": "A",
      "label": "Lun · A",
      "dayName": "Lunes",
      "weekday": 1,
      "title": "Glúteo #1 — Sesgo Vertical",
      "type": "lower",
      "warmup": "Banda en tobillos: monster walk 2x15 pasos + clamshell 2x15 c/lado",
      "exercises": [
        {
          "pattern": "Thrust/Bridge",
          "name": "Hip thrust con barra libre (pausa 2s arriba)",
          "alt": "Hip thrust con mancuerna en banco",
          "rest": "90-120s",
          "targets": ["4x8-10 @RPE7", "4x6-8 @RPE8", "3x4-6 @RPE9 + 1x15-20", "2x10 @RPE6"],
          "sets": [4, 4, 4, 2]
        },
        {
          "pattern": "Core",
          "name": "Plancha con elevación de pierna alterna",
          "alt": null,
          "rest": "30-45s",
          "noWeight": true,
          "targets": ["3x10 c/lado", "3x10 c/lado", "3x12 c/lado", "2x8 c/lado"],
          "sets": [3, 3, 3, 2]
        }
      ]
    }
  ]
}
```

### Referencia de campos

| Campo | Tipo | Origen | Descripción |
|---|---|---|---|
| `schemaVersion` | número | nuevo | Versión del formato (hoy 1). |
| `cycle` | número | nuevo | N del ciclo; coincide con el nombre del archivo. |
| `name`, `notes` | texto | nuevo | Nombre del ciclo y notas libres. |
| `startDate` | `"YYYY-MM-DD"` o `null` | nuevo | Inicio real del ciclo. |
| `unitDefault` | `"lb"` o `"kg"` | nuevo | Unidad por defecto. |
| `weeks`, `weekShort` | 4 textos | original | Etiquetas de semana (constantes `WEEKS`, `WEEK_SHORT`). |
| `days[].key` | `"A"`–`"E"` | original | Identificador fijo del día (parte de la clave de almacenamiento). |
| `days[].label`, `dayName`, `title` | texto | original | Etiqueta corta, nombre del día y título. |
| `days[].weekday` | 0–6 (domingo = 0) | **nuevo** | Día real para la autodetección. En el artifact estaba fijo en el código `{1:0, 2:1, 3:2, 4:3, 6:4}`: la app nueva debe leerlo de acá. |
| `days[].type` | `"lower"` o `"upper"` | original | Define el color (pierna / tren superior). |
| `days[].warmup` | texto | original | Activación del día. |
| `exercises[].pattern` | texto o `null` | original | Patrón de Contreras; `null` en tren superior salvo `"Core"`. |
| `exercises[].name` | texto | original | Nombre mostrado. |
| `exercises[].alt` | texto, `null` o lista de 1–2 textos | original | Alternativa(s) si el equipo está ocupado. En la app, "Usar esta semana" guarda `altUsed` + `altIdx` (cuál). |
| `exercises[].rest` | texto | original | Descanso sugerido, ej. `"90-120s"`. |
| `exercises[].ramp` | `true`/`false` (opcional) | **nuevo (22/12/2026)** | Series de aproximación en la hoja. Por defecto salen solas en el **primer ejercicio del día si va con barra o discos**; `true` las agrega a otro, `false` las saca. |
| `exercises[].home` | texto (opcional) | **nuevo (22/12/2026)** | Qué hacer **en casa** (solo mancuernas, bandas y banca). La app lo propone al pasar el ejercicio o el día a "en casa"; si falta, propone el mismo `name`. No hace falta en los que ya se hacen igual en casa (core, mancuernas). Cargarlo en cada ciclo nuevo. |
| `exercises[].protocol` | texto (opcional) | **nuevo** | Cómo se hace en este ciclo: `"Pausa 2 s arriba en cada rep"`, `"Pulsos al final de la serie"`, `"Pies adelante"`. Se muestra en la hoja del ejercicio (pestaña "Cómo se hace"). **Solo descriptivo:** el mismo `name` es el mismo ejercicio para historial, récord y sugerencias. |
| `exercises[].how`, `avoid` | lista de textos + texto (opcionales) | **nuevo (23/11/2026)** | Pasos para hacerlo bien (3–5, cortos) y el error a evitar. Se muestran en "Cómo se hace". Solo descriptivos. Cargarlos en cada ejercicio de un ciclo nuevo. |
| `exercises[].noWeight` | `true` (opcional) | original | No exige peso para guardar o completar (core / peso corporal). |
| `exercises[].perSetWeight`, `setLabels` | `true` + lista de textos (opcional) | **nuevo** | Un peso distinto en cada serie (pirámide): en la tarjeta hay una fila por serie con su etiqueta, peso y reps. El registro guarda `setWeights`; el récord usa la serie más pesada con sus reps. |
| `exercises[].equip` | texto (opcional) | **nuevo** | Equipo: `barbell` (barra) · `plates` (máquina con discos, Smith) · `dumbbell` · `cable` (polea 5 kg) · `machine5` · `machine4` (aductor/abductor/pec deck). Define saltos, unidad y discos. Si falta, la app lo deduce del nombre; en la tarjeta se cambia (y queda guardado por nombre de ejercicio). |
| `exercises[].unit`, `step` | `"lb"`/`"kg"` + número (opcional) | **nuevo** | Unidad por defecto de ese ejercicio y paso de su pila (poleas y máquinas: `"unit": "kg", "step": 5`). El − / + va de a `step`, y sugerencias, descarga y "qué falta para el récord" caen siempre en un casillero de la pila. `step` necesita `unit`. Si cambio la tarjeta a la otra unidad, vuelve al paso normal. |
| `exercises[].focus` | `true` (opcional) | **nuevo (20/12/2026)** | Ejercicio foco del bloque (§3.1): estrella en la fila y chip "Foco" en la hoja; sigue la progresión de siempre. Si la rutina tiene **algún** foco, los demás ejercicios con peso pasan a **calidad** (chip "Calidad", doble progresión pura, §3.4). Rutinas sin foco (ciclos 1–4) usan la lógica anterior. No va con `noWeight`. |
| `exercises[].fixedLoad` | `true` (opcional) | **nuevo** | Peso fijo todo el ciclo (pirámide de Bret): la sugerencia siempre es "mismo peso, más reps" y la S4 no necesita marca de descarga. |
| `exercises[].targets` | **4 textos** | original | Objetivo por semana (S1–S4). |
| `exercises[].sets` | **4 números** | original | Series de trabajo por semana = casilleros de reps en la app. |

### Reglas del formato

- `weeks`, `weekShort`, `targets` y `sets` tienen **exactamente 4 elementos**.
- `sets[i]` debe coincidir con el primer número de `targets[i]` (`"4x8 @RPE7"` → 4). Si hay serie de rematado se suma: `"3x4-6 @RPE9 + 1x15-20"` → 4.
- **Convenciones de texto que la app interpreta** en `targets`:
  - `(+peso)` → sugiere subir ~5 lb respecto de la semana anterior.
  - `(liviano)` (o cualquier paréntesis que contenga "liviano", ej. `(liviano/asistido)`, `(asistido o liviano)`), `@RPE5-6` o `@RPE6` → semana de descarga: sugiere ~55% del peso de la semana previa.
  - La S4 de cualquier ejercicio sin `noWeight` **debe** incluir una de esas marcas, o la sugerencia de descarga no se activa.
  - `c/pierna`, `c/lado` y `+ N pulsos` son solo descriptivos.
- Las claves de día son `A`–`E` y no cambian. El orden de los ejercicios dentro de un día **es parte de la clave de almacenamiento** (`A_0_w0` = día A, ejercicio 0, semana 1): no reordenar ni insertar ejercicios a mitad de un ciclo. Un ciclo nuevo usa un espacio de almacenamiento nuevo.
- Antes de guardar un JSON, validarlo con un script (parsea, 4 elementos, `sets` vs `targets`, marca de descarga).

---

## 5. Reglas de trabajo

Al generar una rutina nueva:

1. **Leer `HISTORIAL.md` completo** (y el último `rutinas/ciclo-N.json`) antes de proponer nada.
2. Preguntarme lo que falte: tiempo por sesión, molestias, cambios de equipo, ejercicios que quiero cambiar.
3. Proponer la lista de ejercicios y esperar mi OK (sección 3.6).
4. Guardar la rutina en **`/rutinas/ciclo-N.json`** (N = último ciclo + 1) y copiarla a `rutinas/ciclo-actual.json`.
5. Validar el JSON (sección 4).
6. **Agregar una entrada nueva a `HISTORIAL.md`** (formato abajo) y actualizar "Notas para el próximo ciclo".

Siempre:

- **No inventar datos** (fechas, pesos, resultados): si no existen, escribir "no registrado".
- Si cambio un ejercicio a pedido: actualizar el JSON del ciclo, `HISTORIAL.md` y la app juntos.
- **Verificar antes de decir "listo"**: `npm test` + ejecutar la app (smoke test) y comprobar el flujo que cambió. No prometer funciones que no se hayan probado.

**Formato de entrada en HISTORIAL.md** (una por ciclo, del más viejo al más nuevo):

```
## Ciclo N — <nombre> (<fechas aproximadas>)
- Estado: completado | en curso
- Enfoque:
- Estructura:
- Ejercicios principales:
- Cómo me fue:
- Cambios y por qué:
- Archivos: rutinas/ciclo-N.json, exports/...
```

---

## 6. La app: qué conservar, trampas conocidas y pendientes

### 6.1 Comportamiento esperado (heredado del artifact, implementado de cero)

- **Navegación:** pestañas "Rutina" / "Historial" en una barra inferior; arriba, botón ⓘ (glosario) y ⚙ (ajustes). En Rutina: selector de **semana** arriba y de **día** abajo (orden pedido por mí). Autodetecta el día por la fecha real (lun–jue y sáb); viernes y domingo respetan el último día visto.
- **Lista del día compacta + hoja de detalle (23/11/2026, pedido: "que no sea tan grueso"; eligió la opción A del prototipo):** cada ejercicio es una **fila**: círculo de completar · nombre (una línea) · objetivo y ⏱ descanso · a la derecha el **sugerido** (peso y píldora de % por color) o lo **registrado** (peso y reps, en azul; en verde si está listo) y el **máximo** (🏆 peso × reps). Colores sutiles: fila lista con degradé verde, "No hecho" rayado gris. Tocar la fila abre una **hoja que sube desde abajo** con 3 pestañas: **Registrar** (todo el formulario: el porqué de la sugerencia con "Usar N lb", alternativa, renombrar, no lo hice, equipo, peso con − / +, lb | kg, 🧮, discos, mancuernas, reps —**iguales por defecto**—, RPE, nota, "Guardar y marcar listo" / "Solo guardar") · **Cómo se hace** (protocolo, pasos `how`, `avoid`, alternativas) · **Historial** (máximo, gráfico, últimas sesiones y "Ver historial completo"). Al guardar, la hoja baja y la fila destella. La hoja se cierra con ✕, tocando afuera o arrastrando hacia abajo desde el encabezado.
- **Validación:** no se puede guardar sin peso, salvo `noWeight`. **Para marcar listo hacen falta peso y reps** (23/11/2026: "no tiene sentido peso sin reps"). El círculo completa solo si el registro ya tiene peso y reps (o es `noWeight`); si falta algo, abre la hoja en Registrar.
- **No lo hice:** en cada ejercicio, con motivo (Sin tiempo, Máquina ocupada, Cansancio, Molestia, Otro); queda como "No hecho" (`skipped`, `skipReason`), cuenta como resuelto para el día y va al export/Excel. Se deshace, y cargar peso lo saca de "no hecho".
- **Discos por lado:** debajo de cada serie de la pirámide (con selector de barra 35 | 45 lb) y en la calculadora de barra: "Por lado 107,5 → 45 + 35 + 25 + 2,5", con los discos confirmados (45, 35, 25, 10, 5, 2,5), usando los menos discos posibles; si un peso no se arma, avisa cuánto falta.
- **Unidad por defecto de una tarjeta:** la elegida en la tarjeta › la de la rutina (`unit`) › la de mi último registro de ese ejercicio › la del equipo › la preferida.
- **Equipo en la tarjeta:** arriba del registro, "Equipo": Barra · Máquina con discos · Mancuernas · Polea (5 kg) · Máquina (5 kg) · Máquina (4 kg) · Otro. Lo deduce del nombre (también el de la alternativa) y se cambia a mano; queda guardado por nombre (`gluteo_equip`, va en el respaldo). Define el − / + (siguiente peso que existe: mancuernas 35 → 40 → 50), la unidad por defecto (polea y máquinas en kg) y los discos.
- **Discos debajo del peso:** con equipo Barra (35 | 45) o Máquina con discos (Sin barra | 35 | 45) y en lb, debajo del peso aparecen los discos por lado; se actualizan al escribir o con − / +.
- **Mancuernas (17/11/2026):** con equipo Mancuernas se anota el peso de **una** ("Peso · de una mancuerna") y la cantidad (1 | 2; por defecto la del último registro de ese ejercicio, si no por el nombre: "con mancuernas" = 2, "con mancuerna"/unilateral/goblet = 1). Se guarda `weight` = una mancuerna + `dbCount`; la tarjeta y el historial muestran "40 lb c/u · total 80 lb". Sugerencias, récords y saltos comparan por mancuerna (escalera 35 → 40 → 50). Migración única `db1` (marca en `meta.migr`): en el ciclo 3, el peso muerto con mancuernas (C_2, anotado como total 70/80/80) pasó a 35/40/40 × 2.
- **RPE real (opcional):** "¿Cómo se sintió?" 6–10 al registrar (`rpe` en el registro, el historial y el export). La sugerencia siguiente lo usa en vez del RPE del plan.
- **Notas:** el campo crece con el texto (hasta ~10 líneas, después scroll), también al reabrir la tarjeta.
- **Reps por serie:** un casillero por serie, o "todas las series fueron iguales" (un solo campo).
- **Calculadora de barra:** barra Mujer (35 lb / 15 kg), Hombre (45 lb / 20 kg) o personalizada; modo "por lado" o "total"; muestra el total o el equivalente por lado (y los discos); "Usar este peso" lo vuelca al campo.
- **Calculadora de discos suelta:** botón del encabezado (junto a ⓘ y ⚙), sin ejercicio: discos por lado + barra → total, o total → discos por lado; lb | kg (en kg no sugiere discos). Con barra "Otra" también da los discos; con 0 sirve para máquinas que se cargan con discos sin barra (ej. elevación de talones de pie: 120 → 60 por lado → 35 + 25). Recuerda lo último mientras la app está abierta.
- **Editar ejercicio:** reemplaza el nombre del ejercicio en ese espacio (todas las semanas); "Restablecer" vuelve al original.
- **Sugerencias:** siempre dicen en simple qué se espera: "Más peso, menos reps", "Mismo peso, más reps", "Más peso y más reps", "Menos peso", etc. (no usar jerga como "doble progresión"), con el % contra la referencia. Reglas: descarga → 55% de la semana previa · **cambio de rango de reps** (8-10 @RPE7 → 4-6 @RPE9) → fuerza estimada con lo que hiciste (Epley: peso × (1 + (reps + reps en reserva)/30); reps en reserva = 10 − RPE; sin RPE escrito, el de la fase: S1 7 · S2 8 · S3 9) y el peso para el techo del nuevo rango, redondeado hacia abajo a 5 lb (validado con el ciclo 2: 215×10 → 230 en S2; 255×6 → 260 en S3, lo que hice). Si el rango baja, al menos +5 lb; si sube en un accesorio sin RPE escrito, mismo peso y más reps · "(+peso)" → anterior + 5 (o la fuerza estimada si da más) · si falta registrar la semana anterior, estima desde la última registrada y lo avisa · **misma semana del ciclo anterior** (S3 contra S3): si la superaría, apunta a superarla, sin saltar más de ~10% sobre lo de este ciclo · **récord:** debajo del porqué dice si con ese peso ya se supera; en la semana pico (RPE 9), qué hace falta (mismo peso + 1 rep o +5 lb); en S1–S2, que el récord se busca en la semana pico · si no llegó al techo del rango en todas las series → mismo peso, más reps; si llegó → +5 lb · S1 → S1 del ciclo anterior +5% (o mismo peso si allí no llegó al techo) · sin referencia → ~90% del máximo ("Calibrá el peso"). La semana anterior solo cuenta si fue el mismo ejercicio (no la alternativa). **Calidad (desde el ciclo 5):** en una rutina con foco, todo ejercicio sin `focus` ignora "(+peso)", la misma semana del ciclo anterior, el +5% de S1 y el RPE marcado bajo: mismo peso y más reps hasta el techo del rango que hiciste en todas las series; después un escalón (con 2+ reps extra si el salto es de 10% o más). El récord no se busca ("Este bloque va en calidad"), salvo que el peso sugerido ya lo iguale o supere. **Saltos (16–17/11/2026, ajustado con el respaldo real del ciclo 3):** todo cae en un peso que existe para ese equipo. Varios escalones de golpe (fuerza estimada, ciclo anterior): no más de ~10% por semana, pero el escalón siguiente nunca queda bloqueado por eso. Un escalón de **20% o más** pide antes reps por encima del techo en todas las series: round(salto × 10) entre 2 y 6, +1 en ejercicios que progresan lento (laterales, posteriores, face pull, bíceps, tríceps, aperturas). Con mis datos del ciclo 3, casi todos los saltos ≥ 20% no salieron en el rango (aperturas 20 → 25 kg, lateral 10 → 15 lb, aducción 20 → 24 kg, jalón unilateral 20 → 25 kg, curl arrodillado 15 → 20 lb) y los de ~15% sí (extensión, curl femoral). Si baja el rango de reps, solo sube un escalón si es ≤ 10%; si no, manda la fuerza estimada (al peso posible de abajo, salvo que esté en el último cuarto del escalón). Un ejercicio marcado "No lo hice" nunca cuenta como marca (aunque tenga un peso anotado). **RPE real:** si lo marqué más alto que el pedido no sube (y con "(+peso)" espera si costó 2+ más); si lo marqué 2+ más bajo, sube aunque no haya llegado al techo. **Récord:** en S3 (o RPE 9) dice qué falta; con el mismo peso que el récord, "con X × reps+1 superás tu récord".
- **Fechas y días no completados:** en la tarjeta del día, chip con la fecha (tocar para cambiarla, por ej. Día E hecho el viernes) y "No pude hacerlo" (motivo con atajos: Enfermedad, Cansancio, Trabajo, Viaje, Molestia o lesión, Otro). El día queda marcado en la tira de días y en el export (`days[].sessions`). Inicio del ciclo: ⚙ → Ciclos.
- **Ciclos publicados:** el build publica todos los `rutinas/ciclo-N.json` y `rutinas/index.json`; en ⚙ → Ciclos aparecen los que no están en el celular para cargarlos con un toque (no cambia el ciclo activo).
- **Historial:** lista de ejercicios de **todos los ciclos**, con buscador (ignora tildes) y filtros Todos / Pierna / Superior / Core, en **orden alfabético agrupado por letra como los contactos** (la letra queda fija arriba mientras se recorre su grupo). Cada fila muestra solo el máximo actual (peso × reps) y su fecha. Al tocar: máximo actual, **récords anteriores** (cada vez que se superó el máximo: más peso, o mismo peso con más reps) y todas las sesiones con sus notas.
- **Progresión e historial desde la hoja (17/11/2026; desde el 23/11 en la pestaña Historial de la hoja):** "Ver historial completo" abre el detalle de ese ejercicio en la pestaña Historial (el nombre que se hace esa semana, alternativa incluida); "‹ Rutina" vuelve con la hoja abierta en Historial. El detalle muestra, debajo del máximo, un gráfico de línea con el peso de cada sesión en orden (una serie, sin leyenda de series; récord = punto grande, descarga = punto hueco, separador por ciclo; con mancuernas, por mancuerna); tocar un punto muestra su detalle (arranca en el último récord). Después, "Récords del último hacia atrás" y todas las sesiones.
- **Unir ejercicios:** en el detalle de un ejercicio del historial, "Unir con otro ejercicio": elegís el otro y queda **su** nombre. En ciclos abiertos crea un override de nombre (`mergedFrom`, reversible con Renombrar → Restablecer); en ciclos cerrados cambia `exercise` de cada sesión y guarda `originalExercise`. Para nombres que difieren entre rutinas, preferir corregir los JSON (§3.6).
- **Alternativa:** "Usar esta semana" marca `altUsed` en ese registro (el peso cuenta para la alternativa, no para el original); "Usar en todo el ciclo" crea un override de nombre; desde el 23/12/2026 la hoja lo muestra ("En todo el ciclo hacés la alternativa") con **Volver a …** para deshacerlo ahí mismo. Con la alternativa en uso, **Cómo se hace** muestra los pasos de la alternativa (buscados en las rutinas cargadas, donde sea ejercicio principal) o avisa que no hay pasos cargados; nunca los del original.
- **En casa (22/12/2026, pedido: "en casa solo tengo mancuernas, ligas, banca… igual debe contar el entreno, pero no debería afectar el historial"):** en la tarjeta del día, "Entreno en casa" pasa a casa todos los ejercicios de esa semana que no se hayan registrado ya en el gimnasio; en la hoja, Registrar → **En casa** pasa uno solo. Se guarda `home: true` + `homeName` (lo que se hizo; propone `home` de la rutina o el mismo nombre, y se edita en la hoja). En casa: peso y reps **opcionales**, el círculo completa directo y **cuenta para el día** (anillo, x/7); no hay sugerencia, récord, equipo, calculadora, RPE ni alternativa. **No entra en récords, sugerencias (ni como semana anterior), historial ni gráfico**; al cerrar el ciclo la sesión queda en `gluteo_historial` con `home`/`homeName` (excluida de máximos) y en el export. "Volver a …" / tocar "En casa ✓" otra vez **borra** lo anotado en casa (con confirmación), para que no se cuele como marca del gimnasio. Con 4 herramientas en la hoja, van en 2 × 2. **Se destaca en turquesa** (pedido 22/12/2026, variables `--home*`): si el día tiene algo en casa, la tarjeta del día pasa a degradé turquesa con casita de fondo y la etiqueta "En casa" (o "Parte en casa"), el círculo del día en la tira lleva borde turquesa y una casita, y cada fila en casa tiene borde izquierdo turquesa y "Casa" a la derecha.
- **Series de aproximación (22/12/2026, pedido: "en hip thrust hago series de aprox porque es pesado y es el primer ejercicio: que me diga qué hacer"):** en Registrar, arriba del registro, una escalera hacia el peso escrito (o el sugerido si no hay): **2 escalones cortos**: ~50% × 6 · ~75% × 3 (ajustado el 22/12/2026: "4 de aprox + 4 efectivas es mucho"; sin barra sola ni aproximación en la descarga), con los discos por lado de cada escalón y la barra elegida (35 | 45 | sin barra). Cerca de cada porcentaje (−8% / +5%) elige el peso que se carga con **menos discos** (245 → 125 [45] · 175 [45+25]); saca escalones a menos de 10 lb del anterior o del de trabajo. Se actualiza al escribir el peso. Solo en lb; no sale en casa ni en pirámides. Lógica en `rampSets` (core.js).
- **Hoja: registro primero (22/12/2026, opción elegida entre ideas):** Alternativa, En casa, Renombrar y No lo hice pasaron al botón **⋯** del encabezado de la hoja (junto a ✕; menú 2 × 2 que se cierra al elegir). Arriba solo queda lo activo (en casa, alternativa en uso, no hecho), después la sugerencia, la **aproximación plegada** (el título resume la escalera: "125 → 175"; abierta a mano, sigue abierta tras un re-render) y el registro.
- **Hoja estilo C "con aire" (22/12/2026, elegido entre maquetas tras varias vueltas: "demasiada info", "no se ve organizado", "siguen pesados", "ahora todo gigante", "todo junto sin aire"):** fondo celeste muy claro, letra **Plus Jakarta Sans** (`app/fonts/plus-jakarta-sans-latin.woff2`, OFL), variables `--c-*` (claro y oscuro). Encabezado: título + una línea de datos ("**4×8-10 · RPE 8** · 90-120s · Calidad"), sin chips; pestañas subrayadas en celeste. **Sugerido** sin caja: objetivo (ⓘ, tocarlo muestra el porqué y qué falta para el récord) + botón **Usar 235 lb**; debajo, chico, 🏆 Récord 235 × 10 y una **pastilla de aproximación** ("105 → 175") que despliega las series ahí mismo (sin flechitas, a pedido); sin peso escrito ni sugerido la pastilla no aparece. Sin sugerido no hay línea de objetivo: "Calibrá con la 1ª serie" va chico debajo de "Peso". La hoja tiene **alto fijo** (92% de la pantalla): no cambia de tamaño según la pestaña. **Registro** en un solo grupo blanco: Peso (− / + y 🧮; subtítulo con los discos "45 + 45 + 10 por lado", "De una · total 60 lb" o "≈ 115 lb"), Mancuernas 1 | 2 (si aplica), Reps, RPE, Nota. Debajo, "⚙ Barra de 35 lb · lb" con un **lápiz**: abre el panel (Equipo en **menú desplegable**, Barra 35 | 45, Unidad) y el lápiz pasa a un **check verde** que lo cierra. Botones píldora "Solo guardar" / "Guardar y marcar listo".
- **Toda la app en estilo C (22/12/2026, "seguí con el resto"):** las variables base (`--bg`, `--surface`, `--text*`, `--body`, `--display`) apuntan a las `--c-*`, así que Plus Jakarta Sans va en todo, también en los números (Barlow queda sin usar). Tarjeta del día **clara** (blanca, anillo celeste; en casa, turquesa claro; no hecho, gris claro), día activo en celeste liso, segmentados con pastilla blanca sobre celeste, lista y grupos blancos de radio 18 con sombra apenas, máximo del historial en tarjeta clara con trofeo dorado, títulos y números más chicos, botones píldora. Bloque al final de `styles.css`.
- **Deslizar entre días (22/12/2026):** en la Rutina, deslizar a la izquierda = día siguiente, a la derecha = anterior (sin dar la vuelta). Solo gestos claramente horizontales (≥ 60 px, más horizontal que vertical); no con una hoja abierta ni empezando en un campo o en las semanas.
- **Cambiar ejercicios entre días (22/12/2026, pedido: "la máquina de talones de pie estaba ocupada e hice sentada; no hice las búlgaras el miércoles, hice la zancada en Smith que me tocaba el sábado… afectan los mismos músculos, siguiendo la lógica de Bret"):** en la hoja, ⋯ → **Otro día**. Muestra **solo ejercicios del mismo grupo muscular** (decisión de ella) de otros días de **esa semana**: el patrón sin la variante ("Squat/Lunge (unilateral)" = "Squat/Lunge (vertical)"; "Abducción (frontal)" = "Abducción/rotación"; "Accesorio pantorrillas" con pantorrillas); en tren superior, por el nombre (bíceps, tríceps, espalda, pecho, hombro, lateral, posterior). "Hacerlo hoy" **intercambia** los dos (decisión de ella): el otro pasa a este día y este al otro. Se guarda en `meta.swaps` (simétrico, por semana); cada registro sigue en el espacio de **su** ejercicio (peso, récord y sugerencias bajo el nombre correcto), la fila lo muestra en el otro día con la etiqueta "del sábado" y el círculo punteado, cuenta para el día en que se hizo, y su fecha es la de ese día. "Deshacer cambio" vuelve cada uno a su día. **No ofrece ejercicios ya hechos** en su día (completados, con peso, no hechos o en casa): sería repetirlos (23/12/2026). En el cierre y el export va `doneOn` (día en que se hizo); el Excel lo anota.
- **Glosario:** solo desde el botón ⓘ del encabezado (se sacó de cada tarjeta a pedido). Incluye RPE, reps en reserva, rango, semanas, descarga, (+peso), sugerido, máximo, pulsos, rematado, c/lado, por lado/total, alternativa, en casa. Textos sacados de la sección 3; si se agrega un término nuevo a las rutinas, sumarlo a `GLOSSARY` en app.js.
- **Ajustes:** apariencia (Claro por defecto / Oscuro / Automático), unidad **por defecto** lb/kg; cada ejercicio tiene su selector lb | kg junto al peso: al cambiarlo convierte el peso cargado (1 kg = 2,20462 lb, **redondeo a entero**: 33,1 → 33; 33,5 → 34), recuerda la elección, y siempre muestra la equivalencia ("≈ 97,5 kg"). Máximos, récords y sugerencias comparan en lb aunque se mezclen unidades; la calculadora usa la barra en la unidad del ejercicio (35 lb / 15 kg) y exportar datos.
- **Sin zoom en los campos (23/12/2026):** en el iPhone un campo con letra de menos de 16 px hace zoom al tocarlo y la app queda agrandada. Todos los campos de texto van en 16 px y el viewport lleva `maximum-scale=1`.
- **Aviso flotante ("toast")** al guardar: tiene que sobrevivir al re-render.
- **Offline primero:** todo se guarda al instante en el dispositivo.

### 6.2 Esquema de almacenamiento (localStorage)

Todos los valores se guardan como JSON (`JSON.stringify`).

- `gluteo_tracker_ciclo-<N>` → un objeto por ciclo con:
  - `"<día>_<idxEjercicio>_w<semana0-3>"` → `{ weight (string, peso total), weightMode ("perSide"|"total"), perSideDisplay (número o null), note, completed (bool), reps (array de strings), repsSame (bool), repsSameValue, altUsed (bool, se hizo la alternativa esa semana), home (bool, hecho en casa: cuenta para el día, no para récords/sugerencias/historial) + homeName (texto), rpe (6–10, opcional), dbCount (1 | 2, con mancuernas: weight es el de una), unit ("lb"|"kg": la del peso guardado; si falta, `unitDefault` de la rutina), savedAt (ISO o null) }`
  - `"meta"` → `{ startDate (inicio del ciclo editado en ⚙; manda sobre el del JSON), dayDates: { "E_w0": "YYYY-MM-DD" } (fecha real editada de un día), dayStatus: { "A_w2": { status: "skipped", reason, savedAt } } (día no completado), swaps: { "C_0_w0": "E_0_w0", "E_0_w0": "C_0_w0" } (cambio entre días: la fila C_0 muestra el ejercicio E_0 esa semana, y al revés) }`. La fecha de un registro es la del día (editada o calculada desde el inicio); si no hay, la de guardado. Récords y sesiones se ordenan por ciclo y semana primero.
  - `"unit_<día>_<idxEjercicio>"` → `"lb"` | `"kg"`: unidad elegida para ese ejercicio en el ciclo (si no hay, la unidad por defecto).
  - `"ovr_<día>_<idxEjercicio>"` → `{ name, savedAt }` (`name: null` = override borrado).
- `gluteo_historial` → `{ version: 1, cycles: [{ cycle, name, startDate, closedAt, sessions }], sessions: [{ cycle, week, weekShort, day, exercise, pattern, type, noWeight, target, date, weight, unit, reps, repsSame, repsSameValue, note, completed, altUsed }], skipped: [{ cycle, week, day, date, reason }] }`: ciclos cerrados. Historial, máximos, récords y sugerencias (S1 contra S1) leen de acá además de los ciclos abiertos. Un ciclo cerrado no se vuelve a cargar desde el servidor. Va incluido en el respaldo completo.
- `gluteo_rutinas` → `{ "<N>": rutina }`: cada rutina cargada (del servidor o importada) queda guardada, así se pueden consultar ciclos anteriores sin conexión. `gluteo_ciclo_activo` → N.
- `gluteo_equip` → `{ "<nombre normalizado>": equipo }` elegido en la tarjeta (`"other"` = ninguno). En el respaldo va en `prefs.equip`.
- `gluteo_unit` (`lb`/`kg`) · `gluteo_theme` (`light`/`dark`/`auto`; por defecto `light`) · `gluteo_last_day` · `gluteo_last_week` (`{ cycle, week }`) · `gluteo_last_backup` (ISO).
- Al arrancar, la app trae `rutinas/ciclo-actual.json` (en el service worker: red primero con tope de 4 s, después caché). Si es un ciclo mayor al activo, pasa a ese ciclo sola.
- **Export de ciclo** (`gluteo-ciclo-N-FECHA.json`): `{ exportedAt, type: "gluteo-cycle-export", cycle, cycleName, unit, days: [{ day, title, exercises: [{ name (editado), originalName, pattern, weeks: [{ week, target, weight, weightMode, perSide, reps, repsText, note, completed, date }] }] }] }`. Es el que va a `/exports/ciclo-N-export.json`.
- **Respaldo completo** (`gluteo-respaldo-FECHA.json`): `{ type: "gluteo-backup", version: 1, exportedAt, prefs, routines, data: { "<N>": {...} } }`. Se restaura desde ⚙. La app avisa si pasaron 7 días o más sin respaldo.
- En iOS, exportar y respaldar abren la hoja de compartir ("Guardar en Archivos"). Si no está disponible, se usa una descarga `<a download>`.

### 6.3 Trampas conocidas (bugs reales que tuvimos)

1. **Selector solapado:** `card.querySelector(".use-btn:not(.save-btn)")` agarraba el botón "Guardar nombre" y le pisaba su `onclick` con el de la calculadora. Resultado: guardar el nombre no guardaba nada y se colaba un peso. Usar clases únicas por botón.
2. **Ediciones fallidas en silencio:** un cambio que supuestamente agregaba la sincronización nunca llegó al archivo; el resto de la página quedó llamando a una función inexistente. Después de cada cambio, comprobar que el archivo realmente lo contiene.
3. **Referencias a elementos inexistentes:** un `getElementById(...)` sobre un botón que no estaba en el HTML cortó todo el script y la app quedó en blanco. Verificar que cada id/clase referenciada exista.
4. **Feedback que desaparece:** mostrar "Guardado ✓" dentro de la tarjeta y volver a renderizar al instante lo borraba. Usar un toast global.
6. **Safari ≠ app anclada (22/10/2026):** cargué la semana 1 del ciclo 1 en Safari y después anclé la app al inicio: la app anclada arrancó vacía porque en iOS **no comparten almacenamiento**. Recuperación: en Safari → ⚙ Respaldo completo → en la app anclada ⚙ Restaurar respaldo. La app ahora avisa cuando se usa desde el navegador del celular. Ese mismo día apareció otro bug: al abrir, la app saltaba al ciclo vigente y al volver a un ciclo anterior mostraba una semana vacía (corregido: cada ciclo recuerda su semana).
5. **Sin prueba no hay "listo":** el smoke test se hizo con jsdom (cargar la página, abrir una tarjeta, editar nombre, guardar peso, usar la calculadora, restablecer) y comprobar que no haya errores en consola.

### 6.4 Decisiones de implementación

- Estilo (pedido: limpia, intuitiva, moderna, con efectos): estética de app de fitness iOS. Superficies sin bordes con sombras suaves, tarjeta del día con anillo de progreso (desde el 22/12/2026, clara: ver estilo C), tira de días tipo calendario, peso con − / +, interruptor "Todas iguales", recuadro "Sugerido para hoy". Letra Plus Jakarta Sans en todo (antes: sistema + Barlow Condensed en números); íconos SVG en línea (no emojis). Animaciones solo en lo que cambia (entrada de vista, apertura de tarjeta, pop del check, brillo de nuevo récord, hoja que sube), vía clases `fx-*` que se consumen en cada render; respetan "reducir movimiento".
- **Efectos de la lista y la hoja (23/11/2026, pedido: "efectos bonitos y modernos, colores sutiles que ayuden"):** la hoja sube con resorte y baja con View Transition (`sheet-close`); la píldora de la pestaña se desliza (spring) y el contenido entra desde el lado de la pestaña elegida; los pasos aparecen en cascada; al completar, un brillo verde recorre la fila; al guardar, destello azul; récord, brillo dorado + confeti; filas con respuesta al toque. Arrastrar el encabezado hacia abajo cierra la hoja. Verificado con capturas reales de Chrome por CDP (390×844, claro y oscuro).
- **Movimiento (17/11/2026, pedido: "no tiene efectos bonitos, no se siente moderna"):** View Transitions (Safari 18+/Chrome) vía `navigate(kind, update)`: semana/día → el contenido sale y entra desde el costado según la dirección (primero sale lo viejo, después entra lo nuevo: no se cruzan textos), la pastilla de la semana y el círculo del día se deslizan, encabezado/pestañas/barras quedan quietos; abrir/cerrar tarjeta → se despliega revelando el contenido y las de abajo se acomodan (sin fundir el resto); pestañas → sube con fundido. Anillo del día animado desde el valor anterior + salto del número; confeti al completar el día (con aviso) y dorado en récord nuevo (`burst`, sin librerías); el check se dibuja; el gráfico de progresión se dibuja y los puntos aparecen en orden; botones con respuesta al toque. Sin soporte o con "reducir movimiento": cambio directo y nada queda invisible. Verificado con screencast de Chrome (las capturas sueltas de Chrome headless dibujan mal las capas de la transición: no sirven para revisarla).
- Clics resueltos por `data-action` con un único manejador (evita la trampa 1). Los formularios abiertos guardan un **borrador en memoria**, así que un re-render (por ejemplo, completar otra tarjeta) no borra lo que estaba escrito.
- Sin sincronización en la nube (solo uso el celular). El resguardo es el respaldo JSON.
- `npm test` cubre: validación de rutinas, sugerencias, calculadora, máximo entre ciclos, export con nombre editado, respaldo y, en jsdom, los flujos de la sección 6.3 (guardar/completar sin peso, editar/restablecer nombre, calculadora, toast, borradores, historial, ajustes, persistencia, ids y `data-action` existentes).
- Probado también en Chrome real (390×844): el service worker se activa, la app recarga **sin conexión** con los datos y no hay errores de consola. **Falta probarla en el iPhone real** (Safari + pantalla de inicio).

### 6.5 Pendientes

1. Probar en el iPhone real lo que todavía solo se probó en Chrome (modo avión con la app anclada, exportar a Archivos).

### 6.6 Paleta de la app (variables CSS del artifact)

Claro: `--bg #F7F8FA` · `--surface #FFFFFF` · `--surface-2 #F0F2F5` · `--text #1A2433` · `--text-2 #68758A` · `--border #E1E5EB` · `--primary #1F3C56` · `--lower #2E6DA4` (pierna) · `--upper #5FA8D3` (tren superior) · `--danger #C0392B` · `--ok #2E8B57`.
Oscuro: `--bg #10141C` · `--surface #1A212E` · `--primary #7FB3DE` · `--lower #5B9BD5` · `--upper #9CCDEB`.