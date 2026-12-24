# CLAUDE.md — Gym Tracker (PWA personal + generador de rutinas)

> Idioma: español, directo y cercano (voseo). Si un dato no está acá, en las skills ni en HISTORIAL.md, no lo inventes: preguntalo.
> El detalle vive en skills (`.claude/skills/`): **rutina** (generar o cambiar un ciclo: §2 carga y equipo, §3 pautas Bret, §4 formato JSON, §5 pasos), **cerrar-ciclo** (§3.7) y **app** (§6: comportamiento, almacenamiento, trampas, diseño). Cargá la que corresponda antes de trabajar; los comentarios del código citan esas secciones.

## 1. Proyecto

1. **PWA personal (un solo usuario)** para registrar el gimnasio: peso, reps por serie, RPE, notas, fecha, "listo" por ejercicio e historial. Tiene que andar **sin conexión** (en el gym a veces solo hay 3G). Vanilla HTML/CSS/JS en `/app/`, sin frameworks ni bundler; hecha de cero (el artifact original no se usa).
2. **Rutinas de 4 semanas ("ciclos")**: Claude genera cada ciclo como JSON que la app carga, usando `HISTORIAL.md` para decidir qué mantener, rotar y cuánto cargar.

```
/HISTORIAL.md               ← resumen de cada ciclo (leer SIEMPRE antes de generar una rutina)
/app/                       ← la PWA (index.html, css/, js/core.js = lógica pura, js/app.js = interfaz, sw.js, fonts/, icons/)
/rutinas/ciclo-N.json       ← una rutina por ciclo · ciclo-actual.json = copia del vigente (lo que carga la app)
/exports/                   ← exports JSON al cerrar cada ciclo (solo en la compu, ignorados por git) + Historial_Bloques.xlsx (sí se versiona)
/scripts/                   ← build.mjs, validar-rutina.mjs, iconos.mjs, serve.mjs, historial-xlsx.cjs
/tests/                     ← node --test: core.test.mjs (lógica) y app.test.mjs (jsdom)
/dist/                      ← salida del build (no se versiona); es lo único que se publica
```

Comandos: `npm test` · `npm run validar` · `npm run build` · `npm run serve` (prueba local de `dist/`, puerto 8080) · `npm run iconos` · `npm run historial`.

**Publicación:** repo privado en GitHub → Cloudflare Pages (`npm run build`, salida `dist`). El build valida todas las rutinas (si una falla, no publica), copia `app/` + rutinas y versiona el service worker. `CLAUDE.md`, `.claude/`, `HISTORIAL.md` y `exports/` nunca se publican.

**Estado:** ciclo vigente = **5** (desde el 21/12/2026), el primero con **foco + calidad**. Ciclos 1–4 cerrados (exports en `exports/`, resumen en HISTORIAL.md).

## 2. Mi perfil (resumen; carga y equipo en detalle: skill rutina)

- Mujer, nivel intermedio. Objetivo: **resultados físicos**, hipertrofia y fuerza de **glúteo** con la metodología de **Bret Contreras**; también cuádriceps, isquios, pantorrillas y tren superior (bíceps, tríceps, hombros). Dejé los retos genéricos porque no progresaba: quiero **progresión de cargas medible** y de a poco (en ejercicios chicos, primero reps y después peso).
- Referencia (ciclo 1): hip thrust con barra libre 235 lb (100 por lado + barra de mujer), 4–6 reps @RPE9.
- Entreno **lun, mar, mié, jue y sáb** (~60 min: 6 ejercicios + core). Si no puedo el sábado, hago el Día E el viernes; a veces invierto días. Preguntarme tiempo y molestias antes de cada ciclo (lesiones: ninguna reportada).
- **Libras** por defecto; cargo la barra **por lado**. Barra de mujer 35 lb (a veces la de hombre, 45). Discos: 45, 35, 25, 10, 5, 2,5.
- **Hip thrust siempre con barra libre en banco** (las Smith de mi gym no sirven para eso). En casa solo tengo mancuernas, bandas y banca.
- Uso **solo el iPhone** (Safari, app anclada a la pantalla de inicio).
- Estética: azules, celeste y gris, fondo claro, limpia y profesional; modo claro por defecto.

**NO quiero / no puedo** (no incluir sin preguntarme): sentadilla frontal · hip thrust con pies elevados (American) · fondos en paralelas · flexiones diamante · monster walk cargado con banda · curl femoral con balón suizo · pull-through en polea/banda · hip thrust en Smith · puente de glúteo desde el suelo con barra · frog pump en el suelo como principal (solo como alternativa en reps altas) · plancha copenhague como principal (prefiero aducción en máquina) · plancha lateral con abducción de pierna.

**Imprescindibles:** **sentadilla búlgara** ("un must"), hip thrust con barra libre, sentadilla en Smith con pies adelante. También me gustan: zancada reversa, step-ups, hiperextensión 45°, aducción en máquina, kickbacks, y la polea y lo unilateral en espalda, hombros y brazos. Una **alternativa** por ejercicio que dependa de máquina, barra o banco.

## 3. Cómo trabajar conmigo

- **No inventar datos** (fechas, pesos, resultados, precios): si no existen, "no registrado" o preguntar.
- **Verificar antes de decir "listo":** `npm test` + correr la app y comprobar el flujo que cambió (detalle en la skill app). No prometer lo que no se probó; decir qué solo se probó en Chrome y no en el iPhone.
- Antes de cerrar un ciclo nuevo, mostrarme la lista de ejercicios para que marque los que no conozco o no me gustan, y esperar mi OK.
- Si cambio un ejercicio: actualizar juntos el JSON del ciclo, la app y HISTORIAL.md.
- Explicarme el porqué en simple (RPE, descarga, progresión). En la app, nada de jerga.
- Al cambiar la app o las pautas, dejar el comportamiento nuevo en la skill que corresponda (no en este archivo).
- Commit y push solo cuando lo pido.
