---
name: rutina
description: Generar o modificar un ciclo de rutina de 4 semanas (rutinas/ciclo-N.json) con la metodología de Bret Contreras: estructura del ciclo, foco + calidad, progresión de carga, rangos, rotación y catálogo de ejercicios, formato JSON y validación, entrada en HISTORIAL.md. Usar también para cambiar un ejercicio de un ciclo, cargar pasos (how/avoid/home) o revisar pesos de arranque.
---

# Rutinas: cómo generar y cambiar un ciclo

> Antes de proponer nada: leer `HISTORIAL.md` completo y el último `rutinas/ciclo-N.json`. Perfil, "NO quiero" e imprescindibles están en CLAUDE.md.

## 2. Perfil: carga y equipo (detalle)

**Unidades y carga**
- Libras por defecto (la app permite kg). Cargo la barra **por lado** ("90 lb por lado + barra de mujer"), así que la app necesita calculadora por lado/total.
- Discos confirmados: 45, 35, 25, 10, 5 y 2,5 lb (la app sugiere los menos discos posibles). Barras: de mujer 35 lb (la habitual) y de hombre 45 lb (a veces la uso si la otra está ocupada). El salto mínimo en máquinas y mancuernas suele ser de 5 lb.
- **Saltos de carga por equipo** (confirmado 16/11/2026): poleas/cables (incluye jalón, face pull, Pallof, cuerda) de 5 en 5 kg · extensión de cuádriceps y curl femoral sentado de 5 en 5 kg · aductor, abductor y pec deck de 4 en 4 kg (mis registros: 12, 16, 20, 24, 28…) · discos 2,5 lb mínimo por lado (5 lb en total) · mancuernas de 5 en 5 lb hasta 40 y después de 10 en 10 (50, 60…). Con discos (en lb): remo T, curl femoral arrodillado, elevación de talones, prensa, Smith, press de pecho en máquina ("10 lb c/l").
- **Progresar de a poco:** no quiero saltos grandes. En ejercicios chicos (elevación lateral en polea, posteriores, bíceps, tríceps, aperturas) subir de peso cuesta mucho y me puedo lastimar: primero muchas más reps, después el salto.

**Equipo del gimnasio**
- *Confirmado:* barra libre (de mujer), banco, discos, mancuernas (siempre hay), máquina Smith (la uso casi siempre para sentadilla), prensa de piernas, extensión de cuádriceps, curl femoral (sentado y arrodillado unilateral), abducción sentada, aducción, poleas/cables (abducción, patadas, pushdown, cuerda, remo bajo, curl bajo), hiperextensión 45°, bandas de resistencia.
- *Incluido en mis rutinas pero NO confirmado explícitamente:* curl femoral acostado, kickback en máquina de glúteo, reverse pec deck, press de pecho en máquina, jalón al pecho, dominadas, rueda abdominal, elevación de talones de pie y sentado.
- **En casa (22/12/2026):** solo mancuernas, ligas (bandas) y banca; menos opciones y menos peso. Los días que no puedo ir entreno en casa (campo `home` de la rutina, §4). Pesos de las mancuernas de casa: no registrados.
- **Limitación clave:** las Smith de mi gym **no sirven para hip thrust** → el hip thrust siempre es con **barra libre en banco**.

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
