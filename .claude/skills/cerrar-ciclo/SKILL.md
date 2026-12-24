---
name: cerrar-ciclo
description: Cerrar un ciclo terminado: export de la app a exports/ciclo-N-export.json, resumen con pesos pico en HISTORIAL.md (sin contar semanas en casa) y hoja nueva en exports/Historial_Bloques.xlsx con npm run historial.
---

# Cierre de ciclo

### 3.7 Cierre de ciclo

1. En la app: ⚙ → Ciclos → **Cerrar ciclo N**. Verifica que el máximo (peso y reps) de cada ejercicio quede en el historial, descarga el export, guarda el historial, comprueba la escritura y recién ahí borra el ciclo del celular (si algo no verifica, no borra nada). Pedirme ese export → guardarlo en `/exports/ciclo-N-export.json`.
2. Resumir en `HISTORIAL.md`: pesos pico por ejercicio (con las reps de ese pico) y cómo me fue. Las semanas con `home: true` (en casa) **no cuentan como pico**: mencionarlas aparte (qué días fueron en casa y qué se hizo).
3. Agregar **una hoja por ciclo** a `/exports/Historial_Bloques.xlsx` con `npm run historial` (lee `exports/ciclo-N-export.json` y solo agrega las hojas que faltan). Un solo Excel que crece; nada de un archivo por ciclo.

Formato de la entrada de HISTORIAL.md: ver la skill `rutina` (§5).
