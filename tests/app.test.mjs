// Prueba de humo de la app en jsdom (CLAUDE.md §6.3 #5): carga, tarjetas, guardar, nombre, calculadora, historial.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM, VirtualConsole } from "jsdom";

const APP = new URL("../app/", import.meta.url);
const read = (p) => readFileSync(new URL(p, APP), "utf8");
const FIXTURE = JSON.parse(readFileSync(new URL("./fixtures/rutina-test.json", import.meta.url), "utf8"));

function inlineHTML() {
  let html = read("index.html");
  for (const src of ["js/core.js", "js/app.js"]) {
    const tag = `<script src="${src}"></script>`;
    assert.ok(html.includes(tag), `index.html debe cargar ${src}`);
    html = html.replace(tag, () => `<script>${read(src)}</script>`);
  }
  return html;
}

async function boot({ storage = {}, routine = FIXTURE, published = [] } = {}) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", (e) => errors.push(e.message));
  vc.on("error", (...a) => errors.push(a.join(" ")));
  const downloads = []; downloads.names = [];
  const dom = new JSDOM(inlineHTML(), {
    url: "https://gluteo.test/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(win) {
      for (const [k, v] of Object.entries(storage)) win.localStorage.setItem(k, v);
      // Red simulada: ciclo-actual.json, el índice de ciclos publicados y cada ciclo-N.json.
      const ok = (body) => ({ ok: true, json: async () => structuredClone(body) });
      const fail = { ok: false, json: async () => ({}) };
      win.fetch = async (url) => {
        if (!routine) return fail;
        if (/index\.json$/.test(url)) return ok({ cycles: published.map((r) => ({ cycle: r.cycle, name: r.name })) });
        const m = /ciclo-(\d+)\.json$/.exec(url);
        if (m) { const r = published.find((x) => x.cycle === Number(m[1])); return r ? ok(r) : fail; }
        return ok(routine);
      };
      win.confirm = () => true;
      win.scrollTo = () => {};
      win.URL.createObjectURL = (blob) => { downloads.push(blob); return "blob:test"; };
      win.URL.revokeObjectURL = () => {};
      // jsdom no implementa la navegación del <a download>: registramos el nombre del archivo.
      win.HTMLAnchorElement.prototype.click = function () { downloads.names.push(this.download); };
    },
  });
  const w = dom.window;
  await w.GluteoApp.ready;
  const $ = (s) => w.document.querySelector(s);
  const $$ = (s) => [...w.document.querySelectorAll(s)];
  const click = (s) => { const el = typeof s === "string" ? $(s) : s; assert.ok(el, `no existe ${s}`); el.click(); };
  const type = (s, value) => {
    const el = $(s); assert.ok(el, `no existe ${s}`);
    el.value = value; el.dispatchEvent(new w.Event("input", { bubbles: true }));
  };
  const data = () => JSON.parse(w.localStorage.getItem(`gluteo_tracker_ciclo-${FIXTURE.cycle}`) || "{}");
  const toast = () => $("#toast").textContent;
  const goTo = (week, day) => { click(`.week-btn[data-week="${week}"]`); click(`.day-btn[data-day="${day}"]`); };
  const openCard = (idx) => click($$(".card-head")[idx]);
  // opciones de la hoja (alternativa, en casa, renombrar, no lo hice): viven en el menú ⋯ del encabezado
  const tool = (s) => { if (!$(s)) click(".more-btn"); click(s); };
  // equipo, unidad y barra: en el panel que abre el lápiz (se cierra con el check)
  const setup = () => { const b = $("#sheet .setup-btn:not(.on)"); if (b) click(b); };
  return { w, $, $$, click, type, data, toast, goTo, openCard, errors, downloads, tool, setup };
}

test("arranca sin errores, en modo claro, con la rutina del JSON", async () => {
  const t = await boot();
  assert.deepEqual(t.errors, []);
  assert.equal(t.w.document.documentElement.getAttribute("data-theme"), "light");
  assert.equal(t.$$(".week-btn").length, 4);
  assert.equal(t.$$(".day-btn").length, 2);
  assert.equal(t.$("#cycleChip").textContent, "Ciclo 9");
  t.goTo(0, "A");
  assert.equal(t.$$(".card").length, 3);
  assert.match(t.$(".warmup").textContent, /monster walk/);
  assert.equal(JSON.parse(t.w.localStorage.getItem("gluteo_rutinas"))[9].name, "Rutina de prueba");
});

test("sin rutina disponible muestra el estado vacío", async () => {
  const t = await boot({ routine: null });
  assert.deepEqual(t.errors, []);
  assert.match(t.$("#root").textContent, /No hay ninguna rutina cargada/);
});

test("no guarda ni completa sin peso; guarda con peso y reps", async () => {
  const t = await boot();
  t.goTo(0, "A");
  t.click(t.$$(".done-btn")[0]);
  assert.match(t.toast(), /Anotá el peso y las reps/);
  assert.ok(t.$("#sheet .ex-sheet .weight-input"), "el círculo abre el detalle para registrar");
  t.click(".save-entry-btn");
  assert.match(t.toast(), /Cargá el peso/);
  assert.deepEqual(t.data(), {});

  t.type(".weight-input", "215");
  assert.ok(t.$(".reps-same-check").checked, "reps iguales por defecto");
  assert.equal(t.$$(".rep-input").length, 0);
  t.$(".reps-same-check").checked = false;
  t.$(".reps-same-check").dispatchEvent(new t.w.Event("change", { bubbles: true }));
  t.$$(".rep-input").forEach((el, i) => { el.value = String(10 - i); el.dispatchEvent(new t.w.Event("input", { bubbles: true })); });
  t.type(".note-input", "  bastante pesadito ");
  t.click(".save-entry-btn");
  const rec = t.data().A_0_w0;
  assert.equal(rec.weight, "215");
  assert.deepEqual(rec.reps, ["10", "9", "8", "7"]);
  assert.equal(rec.note, "bastante pesadito");
  assert.equal(rec.completed, false);
  assert.match(t.toast(), /Guardado ✓/);  // el toast sobrevive al re-render
  assert.match(t.$(".ex-weight").textContent, /215 lb/);

  t.click(t.$$(".done-btn")[0]);
  assert.equal(t.data().A_0_w0.completed, true);
  assert.equal(t.$$(".done-btn")[0].getAttribute("aria-pressed"), "true");
  assert.match(t.$('.day-btn[data-day="A"] small').textContent, /1\/3/);
  assert.deepEqual(t.errors, []);
});

test("reps 'todas iguales' usan un solo campo", async () => {
  const t = await boot();
  t.goTo(0, "A");
  t.openCard(1);
  t.$(".reps-same-check").checked = true;
  t.$(".reps-same-check").dispatchEvent(new t.w.Event("change", { bubbles: true }));
  assert.equal(t.$$(".rep-input").length, 0);
  t.type(".reps-same-input", "12");
  t.type(".weight-input", "30");
  t.click(".save-entry-btn");
  const rec = t.data().A_1_w0;
  assert.deepEqual(rec.reps, ["12", "12", "12"]);
  assert.equal(rec.repsSame, true);
});

test("core (noWeight) se completa directo, sin peso", async () => {
  const t = await boot();
  t.goTo(0, "A");
  t.click(t.$$(".done-btn")[2]);
  assert.equal(t.data().A_2_w0.completed, true);
  assert.match(t.toast(), /Completado/);
});

test("editar nombre guarda el override y no toca el peso (trampa §6.3 #1)", async () => {
  const t = await boot();
  t.goTo(0, "A");
  t.openCard(0);
  t.type(".weight-input", "200");
  t.click(".save-entry-btn");
  t.openCard(0);
  t.tool(".edit-btn");
  t.type('[data-field="editName"]', "Hip thrust con banda");
  t.click(".save-name-btn");
  const d = t.data();
  assert.equal(d.ovr_A_0.name, "Hip thrust con banda");
  assert.equal(d.A_0_w0.weight, "200");
  assert.match(t.$(".ex-name").textContent, /Hip thrust con banda/);
  t.goTo(2, "A");
  assert.match(t.$(".ex-name").textContent, /Hip thrust con banda/, "el nombre aplica a todas las semanas");

  t.openCard(0);
  t.tool(".edit-btn");
  t.click(".reset-name-btn");
  assert.equal(t.data().ovr_A_0.name, null);
  assert.equal(t.$(".ex-name").textContent.trim(), "Hip thrust con barra libre (pausa 2s arriba)");
  assert.deepEqual(t.errors, []);
});

test("calculadora: 90 por lado + barra de mujer = 215", async () => {
  const t = await boot();
  t.goTo(0, "A");
  t.openCard(0);
  t.click(".calc-toggle-btn");
  t.type(".calc-value-input", "90");
  assert.match(t.$(".calc-result").textContent, /Total: 215 lb/);
  t.click('.calc-mode-btn[data-mode="total"]');
  assert.equal(t.$(".calc-value-input").value, "215");
  assert.match(t.$(".calc-result").textContent, /Por lado: 90 lb/);
  t.click('.calc-bar-btn[data-bar="men"]');
  assert.match(t.$(".calc-result").textContent, /Por lado: 85 lb/);
  t.click('.calc-bar-btn[data-bar="women"]');
  t.click(".use-calc-btn");
  assert.equal(t.$(".weight-input").value, "215");
  t.click(".save-entry-btn");
  const rec = t.data().A_0_w0;
  assert.equal(rec.weightMode, "perSide");
  assert.equal(rec.perSideDisplay, 90);
  assert.match(t.$(".ex-weight").textContent, /215 lb · 90\/lado/);
});

test("sugerencias: (+peso) en S2 y 55% en descarga", async () => {
  const t = await boot();
  t.goTo(0, "A"); t.openCard(0); t.type(".weight-input", "215"); t.click(".save-entry-btn");
  t.goTo(1, "A");
  // cabecera: cada dato con su etiqueta (HOY · SUGERIDO · RÉCORD)
  const head = () => t.$$(".card")[0];
  assert.match(head().querySelector(".row-meta").textContent, /4×6-8 · RPE 8 \(\+peso\)/);
  // 215 × 10 a RPE 7 → para 6-8 a RPE 8 corresponde ~230 (no un +5 fijo)
  assert.match(head().querySelector(".cs-sug").textContent, /Sugerido\s*230 lb \S*\+7% · Más peso/);
  assert.match(head().querySelector(".row-max").textContent, /Récord\s*215/);
  t.openCard(0);
  assert.match(t.$(".use-sug-btn").textContent, /Usar 230 lb/);
  assert.match(t.$(".sug .sug-goal").textContent, /Más peso, menos reps/);
  assert.match(t.$(".sug-meta").textContent, /Récord 215/, "el récord en la línea chica");
  t.click(".ins-goal-btn");
  assert.match(t.$(".sug .ins-rec").textContent, /Con este peso ya superás tu récord/);
  t.click(".use-sug-btn");
  assert.equal(t.$(".weight-input").value, "230");
  t.click(".save-entry-btn");
  assert.match(head().querySelector(".cs-reg").textContent, /Registrado\s*230 lb/, "registrado reemplaza a sugerido");
  t.goTo(2, "A"); t.openCard(0); t.type(".weight-input", "235"); t.click(".save-entry-btn");
  t.goTo(3, "A");
  assert.match(t.$(".ex-max").textContent, /235/);
  assert.match(t.$(".ex-sug").textContent, /130 lb −45% · Menos peso/);
  t.openCard(0);
  assert.match(t.$(".use-sug-btn").textContent, /Usar 130 lb/);
  t.click(".ins-goal-btn");
  assert.match(t.$(".sug .why").textContent, /Descarga/);
});

test("borradores sobreviven al re-render de otra tarjeta", async () => {
  const t = await boot();
  t.goTo(0, "A");
  t.openCard(0);
  t.type(".weight-input", "180");
  t.click(t.$$(".done-btn")[2]);              // completar el core re-renderiza todo
  assert.equal(t.$(".weight-input").value, "180");
});

test("historial: lista con máximo, buscador, filtros y detalle con récords", async () => {
  const t = await boot();
  t.goTo(0, "A"); t.openCard(0);
  t.type(".weight-input", "215"); t.type(".note-input", "pausa bien marcada");
  t.click(".save-entry-btn");
  t.goTo(1, "A"); t.openCard(0); t.type(".weight-input", "225"); t.click(".save-entry-btn");
  t.click('.tab[data-tab="historial"]');
  const items = () => t.$$(".hist-item");
  assert.equal(items().length, 4);
  assert.match(items()[0].textContent, /225 lb/);
  const search = t.$(".search-input");
  t.type(".search-input", "bulgara");                       // sin tilde
  assert.equal(items().length, 1);
  assert.match(items()[0].textContent, /Sentadilla búlgara/);
  assert.equal(t.$(".search-input"), search, "buscar no re-renderiza el campo (no se pierde el foco)");
  t.type(".search-input", "");
  t.click('.hist-filter-btn[data-filter="core"]');
  assert.equal(items().length, 1);
  t.click('.hist-filter-btn[data-filter="all"]');
  t.click(items()[0]);
  assert.match(t.$(".pr-hero").textContent, /225 lb/);
  assert.equal(t.$$(".pr-row").length, 2);                  // 215 → 225
  assert.equal(t.$$(".sess-row").length, 2);
  assert.match(t.$(".sess-note").textContent, /pausa bien marcada/);
  t.click(".hist-back-btn");
  assert.ok(t.$(".search-input"));
  assert.deepEqual(t.errors, []);
});

test("alternativa: usar esta semana, volver, y usar en todo el ciclo", async () => {
  const t = await boot();
  t.goTo(1, "A"); t.openCard(0);
  t.tool(".alt-btn");
  t.click(".use-alt-btn");
  assert.equal(t.data().A_0_w1.altUsed, true);
  assert.match(t.$(".ex-name").textContent, /Hip thrust con mancuerna en banco · alternativa/);
  t.type(".weight-input", "60"); t.click(".save-entry-btn");
  assert.equal(t.data().A_0_w1.altUsed, true, "guardar conserva la alternativa");
  t.goTo(0, "A");
  assert.match(t.$(".ex-name").textContent, /pausa 2s/, "las otras semanas siguen con el original");
  t.goTo(1, "A"); t.openCard(0); t.tool(".alt-btn"); t.click(".undo-alt-btn");
  assert.equal(t.data().A_0_w1.altUsed, false);
  t.tool(".alt-btn"); t.click(".use-alt-cycle-btn");
  assert.equal(t.data().ovr_A_0.name, "Hip thrust con mancuerna en banco");
  t.goTo(3, "A");
  assert.match(t.$(".ex-name").textContent, /Hip thrust con mancuerna en banco · editado/);
  // en todo el ciclo: la hoja lo dice y se deshace ahí mismo (23/12/2026: "no puedo deshacer el cambio")
  t.openCard(0);
  assert.match(t.$("#sheet .state-line").textContent, /Alternativa en todo el ciclo/);
  t.click(".undo-alt-cycle-btn");
  assert.equal(t.data().ovr_A_0.name, null);
  assert.match(t.$("#sheet h2").textContent, /Hip thrust con barra libre/);
  assert.equal(t.$(".undo-alt-cycle-btn"), null);
  assert.deepEqual(t.errors, []);
});

test("Cómo se hace con la alternativa: no muestra los pasos del original", async () => {
  const routine = structuredClone(FIXTURE);
  routine.days[0].exercises[0].how = ["Paso del original"];
  // otra rutina (u otro día) con la alternativa como ejercicio principal y sus pasos
  routine.days[1].exercises.push({ ...structuredClone(routine.days[0].exercises[0]), name: "Hip thrust con mancuerna en banco", alt: null, how: ["Paso de la alternativa"], protocol: undefined });
  const t = await boot({ routine });
  t.goTo(0, "A"); t.openCard(0);
  t.click('#sheet [data-tab="how"]');
  assert.match(t.$("#sheet .ex-pane").textContent, /Paso del original/);
  t.click('#sheet [data-tab="reg"]'); t.tool(".alt-btn"); t.click(".use-alt-btn");
  t.click('#sheet [data-tab="how"]');
  const how = t.$("#sheet .ex-pane").textContent;
  assert.match(how, /Hacés la alternativa/);
  assert.match(how, /Paso de la alternativa/);
  assert.doesNotMatch(how, /Paso del original/);
  // sin pasos cargados para la alternativa: lo avisa (y tampoco muestra los del original)
  const t2 = await boot();
  t2.goTo(0, "A"); t2.openCard(0); t2.tool(".alt-btn"); t2.click(".use-alt-btn");
  t2.click('#sheet [data-tab="how"]');
  assert.match(t2.$("#sheet .ex-pane").textContent, /no hay pasos cargados para esta alternativa/);
  assert.deepEqual(t.errors, []); assert.deepEqual(t2.errors, []);
});

test("glosario: solo desde el botón ⓘ del encabezado", async () => {
  const t = await boot();
  t.click(".glossary-top-btn");
  assert.ok(t.$$(".gl-item").length >= 10);
  assert.match(t.$("#sheet").textContent, /RPE/);
  t.click(".close-settings-btn");
  assert.ok(t.$("#sheet").hidden);
  t.goTo(2, "A"); t.openCard(0);
  assert.equal(t.$(".glossary-btn"), null, "las tarjetas ya no tienen botón de glosario");
  // registro primero: las opciones viven en el menú ⋯ y aparecen al tocarlo
  assert.equal(t.$$(".tools .tool-btn").length, 0, "menú cerrado al abrir la hoja");
  t.click(".more-btn");
  assert.equal(t.$$(".tools .tool-btn").length, 4, "alternativa, en casa, renombrar y no lo hice");
  assert.equal(t.$(".more-btn").getAttribute("aria-expanded"), "true");
  t.click(".more-btn");
  assert.equal(t.$(".more-menu"), null);
  assert.deepEqual(t.errors, []);
});

test("ejercicio con barra libre: discos por lado debajo del peso (barra 35 | 45)", async () => {
  const t = await boot();
  t.goTo(0, "A"); t.openCard(0);
  t.type(".weight-input", "215");
  assert.equal(t.$(".ex-plate-hint").textContent, "45 + 45 por lado");
  t.click(".step-up-btn");
  assert.equal(t.$(".ex-plate-hint").textContent, "45 + 45 + 2,5 por lado");
  t.setup(); t.click('.ex-plates-row .calc-bar-btn[data-bar="men"]');
  assert.equal(t.$(".ex-plate-hint").textContent, "45 + 35 + 5 + 2,5 por lado");
  // sin barra (búlgara con mancuernas) no hay discos
  t.openCard(1);
  assert.equal(t.$("#sheet .ex-sheet").dataset.ex, "A_1_w0", "la búlgara está abierta");
  assert.ok(t.$("#sheet .weight-input"));
  assert.equal(t.$("#sheet .ex-plate-hint"), null);
  assert.deepEqual(t.errors, []);
});

test("polea o máquina de pila (unit kg, step 5): arranca en kg y el − / + va de a 5", async () => {
  const routine = JSON.parse(JSON.stringify(FIXTURE));
  Object.assign(routine.days[0].exercises[1], { unit: "kg", step: 5 });
  const t = await boot({ routine });
  t.goTo(0, "A"); t.openCard(1);
  const card = () => t.$("#sheet .ex-sheet");
  t.setup();
  assert.ok(card().querySelector('.ex-unit-btn[data-unit="kg"]').classList.contains("active"), "kg por defecto en ese ejercicio");
  assert.equal(card().querySelector(".weight-box .unit").textContent, "kg");
  t.type("#sheet .weight-input", "12");
  t.click("#sheet .step-up-btn");
  assert.equal(card().querySelector(".weight-input").value, "15", "fuera de la pila va al casillero siguiente");
  t.click("#sheet .step-up-btn");
  assert.equal(card().querySelector(".weight-input").value, "20");
  t.click("#sheet .step-down-btn");
  assert.equal(card().querySelector(".weight-input").value, "15");
  // en lb vuelve al paso de 5 lb
  t.click('#sheet .ex-unit-btn[data-unit="lb"]');
  assert.equal(card().querySelector(".weight-input").value, "33");
  t.click("#sheet .step-up-btn");
  assert.equal(card().querySelector(".weight-input").value, "35", "va al siguiente peso posible de 5 en 5 lb");
  // los demás ejercicios siguen en lb
  t.openCard(0); t.setup();
  assert.ok(t.$('#sheet .ex-unit-btn[data-unit="lb"]').classList.contains("active"));
  assert.deepEqual(t.errors, []);
});
const G_parse = (s) => Number(String(s).replace(",", "."));

test("equipo editable en la tarjeta (sirve para la alternativa) y RPE real", async () => {
  const t = await boot();
  const change = (sel, value) => { const el = t.$(sel); el.value = value; el.dispatchEvent(new t.w.Event("change", { bubbles: true })); };
  t.goTo(0, "A"); t.openCard(0); t.setup();
  assert.equal(t.$(".equip-select").value, "barbell", "hip thrust con barra: Barra");
  assert.ok(t.$(".ex-plates-row"), "con barra hay discos");
  // la alternativa con mancuerna: deduce Mancuernas y no muestra discos
  t.tool(".alt-btn"); t.click(".use-alt-btn");
  t.openCard(0);
  if (!t.$(".ex-sheet")) t.openCard(0);
  t.setup();
  assert.equal(t.$(".equip-select").value, "dumbbell");
  assert.equal(t.$(".ex-plates-row"), null);
  // la cambio a mano a Barra (y queda recordado para ese nombre)
  change(".equip-select", "barbell");
  assert.equal(t.$(".equip-select").value, "barbell");
  assert.ok(t.$(".ex-plates-row"));
  assert.equal(JSON.parse(t.w.localStorage.getItem("gluteo_equip"))["hip thrust con mancuerna en banco"], "barbell");
  // a polea: pasa a kg
  change(".equip-select", "cable");
  assert.equal(t.$(".weight-box .unit").textContent, "kg");
  // RPE real: se marca y se guarda
  t.type(".weight-input", "20");
  t.click('.rpe-btn[data-v="9"]');
  assert.ok(t.$('.rpe-btn[data-v="9"]').classList.contains("active"));
  t.click(".save-entry-btn");
  assert.equal(t.data().A_0_w0.rpe, 9);
  assert.deepEqual(t.errors, []);
});

test("mancuernas: anoto el peso de una, elijo 1 o 2 y muestra el total", async () => {
  const routine = JSON.parse(JSON.stringify(FIXTURE));
  routine.days[0].exercises[1].name = "Press militar con mancuernas";
  const t = await boot({ routine });
  t.goTo(0, "A"); t.openCard(1);
  const card = () => t.$("#sheet .ex-sheet");
  assert.match(card().querySelector(".weight-row .reg-label").textContent, /De una/);
  t.setup();
  assert.equal(card().querySelector(".equip-select").value, "dumbbell");
  assert.ok(card().querySelector('.db-count-btn[data-n="2"]').classList.contains("active"), "con mancuernas: 2 por defecto");
  t.type("#sheet .weight-input", "25");
  assert.equal(card().querySelector(".db-total").textContent, " · total 50 lb");
  // el + va al siguiente par que existe: 35 → 40 → 50
  t.type("#sheet .weight-input", "40");
  t.click("#sheet .step-up-btn");
  assert.equal(card().querySelector(".weight-input").value, "50");
  assert.equal(card().querySelector(".db-total").textContent, " · total 100 lb");
  // con una sola mancuerna no hay total aparte
  t.click('#sheet .db-count-btn[data-n="1"]');
  assert.equal(card().querySelector(".db-total").textContent, "");
  t.click('#sheet .db-count-btn[data-n="2"]');
  t.type("#sheet .weight-input", "25");
  t.click("#sheet .save-entry-btn");
  const rec = t.data().A_1_w0;
  assert.equal(rec.weight, "25"); assert.equal(rec.dbCount, 2);
  assert.match(t.$$(".card")[1].querySelector(".ex-weight").textContent, /25 lb c\/u · total 50 lb/);
  // historial: c/u y total
  t.click('.tab[data-tab="historial"]');
  const item = t.$$(".hist-item").find((b) => /Press militar con mancuernas/.test(b.textContent));
  assert.match(item.textContent, /25 lb c\/u/);
  t.click(item);
  assert.match(t.$(".sess-row").textContent, /25 lb c\/u · total 50/);
  assert.deepEqual(t.errors, []);
});

test("desde la tarjeta: progresión e historial del ejercicio, y volver a la rutina", async () => {
  const t = await boot();
  t.goTo(0, "A"); t.openCard(0); t.type(".weight-input", "200"); t.click(".save-entry-btn");
  t.goTo(1, "A"); t.openCard(0); t.type(".weight-input", "215"); t.click(".save-entry-btn");
  t.goTo(2, "A"); t.openCard(0); t.type(".weight-input", "210"); t.click(".save-entry-btn");
  t.openCard(0);
  t.click('.ex-tab[data-tab="hist"]');
  assert.match(t.$("#sheet .hist-max").textContent, /215/, "máximo en la pestaña Historial");
  assert.equal(t.$$("#sheet .pg-dot").length, 3, "gráfico en la hoja");
  t.click(".ex-hist-btn");
  assert.ok(t.$(".tab.active[data-tab='historial']"), "pasa a la pestaña Historial");
  assert.match(t.$(".page-title").textContent, /Hip thrust con barra libre/);
  // gráfico: 3 sesiones, 2 récords (200 y 215); arranca mostrando el último récord
  assert.equal(t.$$(".pg-dot").length, 3);
  assert.equal(t.$$(".pg-dot.is-pr").length, 2);
  assert.match(t.$(".pg-cap").textContent, /^215 lb .*S2.*récord/);
  assert.ok(t.$('.pg-dot[data-i="1"]').classList.contains("sel"));
  // tocar un punto muestra su detalle
  t.$('.pg-hit[data-i="2"]').dispatchEvent(new t.w.MouseEvent("click", { bubbles: true })); // SVG: jsdom no tiene .click()
  assert.match(t.$(".pg-cap").textContent, /^210 lb .*S3/);
  assert.ok(t.$('.pg-dot[data-i="2"]').classList.contains("sel"));
  // récords del último hacia atrás
  assert.match(t.$$(".pr-row")[0].textContent, /215/);
  assert.match(t.$$(".pr-row")[1].textContent, /200/);
  // volver: a la rutina, con la tarjeta abierta
  assert.match(t.$(".hist-back-btn").textContent, /Rutina/);
  t.click(".hist-back-btn");
  assert.ok(t.$(".tab.active[data-tab='rutina']"));
  assert.equal(t.$("#sheet .ex-sheet").dataset.ex, "A_0_w2", "vuelve con el detalle abierto");
  assert.ok(t.$('.ex-tab.active[data-tab="hist"]'), "en la pestaña Historial");
  assert.deepEqual(t.errors, []);
});

test("completar el último ejercicio del día: anillo lleno, confeti y aviso", async () => {
  const t = await boot();
  t.goTo(0, "A");
  t.openCard(0); t.type(".weight-input", "200"); t.type(".reps-same-input", "8"); t.click(".save-done-btn");
  t.openCard(1); t.type("#sheet .weight-input", "30"); t.type("#sheet .reps-same-input", "10"); t.click("#sheet .save-done-btn");
  assert.equal(t.$(".hero .ring").dataset.done, "2");
  assert.equal(t.$$(".confetti").length, 0, "todavía no");
  t.click(t.$$(".done-btn")[2]); // plancha (sin peso): se completa directo
  assert.equal(t.$(".hero .ring").dataset.done, "3");
  assert.equal(t.$$(".confetti").length, 1, "confeti al completar el día");
  assert.ok(t.$$(".confetti i").length > 10);
  await new Promise((r) => setTimeout(r, 5));
  assert.match(t.toast(), /Día completo/);
  assert.deepEqual(t.errors, []);
});

test("calculadora de discos suelta (encabezado): por lado → total y total → discos", async () => {
  const t = await boot();
  t.click(".calc-top-btn");
  assert.ok(!t.$("#sheet").hidden);
  assert.match(t.$("#sheet").textContent, /Calculadora de discos/);
  assert.equal(t.$("#sheet .use-calc-btn"), null, "sin ejercicio no hay \"Usar este peso\"");
  // total → qué discos van de cada lado (barra de mujer por defecto)
  t.type("#sheet .calc-value-input", "175");
  assert.match(t.$("#sheet .calc-result").textContent, /Por lado: 70 lb · discos: 45 \+ 25/);
  t.click('#sheet .calc-bar-btn[data-bar="men"]');
  assert.match(t.$("#sheet .calc-result").textContent, /Por lado: 65 lb · discos: 45 \+ 10 \+ 10/);
  // por lado → total
  t.click('#sheet .calc-mode-btn[data-mode="perSide"]');
  assert.equal(t.$("#sheet .calc-value-input").value, "65");
  t.type("#sheet .calc-value-input", "90");
  assert.match(t.$("#sheet .calc-result").textContent, /Total: 225 lb/);
  // en kg usa la barra en kg y no inventa discos en libras
  t.click('#sheet .calc-unit-btn[data-unit="kg"]');
  assert.match(t.$("#sheet .calc-bar-btn").textContent, /Mujer 15/);
  t.type("#sheet .calc-value-input", "40");
  assert.match(t.$("#sheet .calc-result").textContent, /^Total: 100 kg$/);
  // máquina cargada con discos, sin barra (elevación de talones): "Otra" con 0 → 120 total = 60 por lado
  t.click('#sheet .calc-unit-btn[data-unit="lb"]');
  t.click('#sheet .calc-bar-btn[data-bar="custom"]');
  t.type("#sheet .calc-custom-input", "0");
  t.click('#sheet .calc-mode-btn[data-mode="total"]');
  t.type("#sheet .calc-value-input", "120");
  assert.match(t.$("#sheet .calc-result").textContent, /^Por lado: 60 lb · discos: 35 \+ 25$/);
  t.type("#sheet .calc-value-input", "40");
  // se cierra y al reabrir conserva lo último
  t.click(".close-settings-btn");
  assert.ok(t.$("#sheet").hidden);
  t.click(".calc-top-btn");
  assert.equal(t.$("#sheet .calc-value-input").value, "40");
  assert.deepEqual(t.errors, []);
});

test("ajustes: tema, unidad, export y respaldo", async () => {
  const t = await boot();
  t.click(".settings-btn");
  assert.ok(!t.$("#sheet").hidden);
  t.click('.theme-btn[data-theme="dark"]');
  assert.equal(t.w.document.documentElement.getAttribute("data-theme"), "dark");
  assert.equal(t.w.localStorage.getItem("gluteo_theme"), '"dark"');
  t.click('.unit-btn[data-unit="kg"]');
  assert.equal(t.w.localStorage.getItem("gluteo_unit"), '"kg"');
  t.click(".export-cycle-btn");
  t.click(".backup-btn");
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(t.downloads.length, 2);
  assert.match(t.downloads.names[0], /^gluteo-ciclo-9-\d{4}-\d{2}-\d{2}\.json$/);
  assert.match(t.downloads.names[1], /^gluteo-respaldo-/);
  const text = await new Promise((resolve) => {
    const fr = new t.w.FileReader(); fr.onload = () => resolve(fr.result); fr.readAsText(t.downloads[1]);
  });
  const backup = JSON.parse(text);
  assert.equal(backup.type, "gluteo-backup");
  assert.ok(t.w.localStorage.getItem("gluteo_last_backup"));
  t.click(".close-settings-btn");
  assert.ok(t.$("#sheet").hidden);
  assert.deepEqual(t.errors, []);
});

test("los datos persisten al reabrir la app", async () => {
  const t1 = await boot();
  t1.goTo(0, "A"); t1.openCard(0); t1.type(".weight-input", "215"); t1.click(".save-entry-btn");
  const storage = {};
  for (let i = 0; i < t1.w.localStorage.length; i++) {
    const k = t1.w.localStorage.key(i);
    storage[k] = t1.w.localStorage.getItem(k);
  }
  const t2 = await boot({ storage, routine: null });   // sin red: usa lo guardado
  t2.goTo(0, "A");
  assert.match(t2.$(".ex-weight").textContent, /215 lb/);
});

test("todos los #id que usa app.js existen en index.html (trampa §6.3 #3)", () => {
  const js = read("js/app.js"), html = read("index.html");
  const ids = [...js.matchAll(/\$\("#([\w-]+)"\)/g)].map((m) => m[1]);
  assert.ok(ids.length > 0);
  for (const id of ids) assert.match(html, new RegExp(`id="${id}"`), `falta id="${id}"`);
});

test("cada data-action del HTML generado tiene manejador", () => {
  const js = read("js/app.js") + read("index.html");
  const used = new Set([...js.matchAll(/data-action="([\w-]+)"/g)].map((m) => m[1]));
  const actionsBlock = read("js/app.js").split("const actions = {")[1];
  for (const a of used) {
    const re = new RegExp(`(^|\\n)\\s*(async\\s+)?("${a}"|${a.replace(/-/g, "_")})\\s*\\(`);
    assert.match(actionsBlock, re, `falta el manejador de data-action="${a}"`);
  }
});

test("peso con − / + y aviso de nuevo récord", async () => {
  const t = await boot();
  t.goTo(0, "A"); t.openCard(1);
  t.click(".step-up-btn");
  assert.equal(t.$(".weight-input").value, "5", "sin sugerencia arranca en 0 + 5");
  t.type(".weight-input", "200");
  t.click(".step-up-btn"); t.click(".step-up-btn"); t.click(".step-down-btn");
  assert.equal(t.$(".weight-input").value, "205");
  t.click(".save-entry-btn");
  assert.equal(t.data().A_1_w0.weight, "205");
  assert.match(t.toast(), /Guardado/, "la primera marca no es récord");
  t.goTo(1, "A"); t.openCard(1);
  t.click(".step-up-btn");
  assert.equal(t.$(".weight-input").value, "205", "con sugerencia, el primer toque usa la sugerencia");
  t.click(".step-up-btn");
  t.click(".save-entry-btn");
  assert.match(t.toast(), /Nuevo récord! 210 lb/);
  assert.ok(t.$("#toast").classList.contains("pr"));
  assert.ok(t.$$(".card")[1].classList.contains("fx-pr"));
  assert.deepEqual(t.errors, []);
});

test("lb/kg por ejercicio: convierte, guarda la unidad y muestra la equivalencia", async () => {
  const t = await boot();
  t.goTo(0, "A"); t.openCard(0); t.setup();
  assert.ok(t.$('.ex-unit-btn[data-unit="lb"]').classList.contains("active"), "lb por defecto");
  t.type(".weight-input", "215");
  assert.match(t.$(".conv-hint").textContent, /≈ 98 kg/, "equivalencia redondeada a entero");
  t.click('.ex-unit-btn[data-unit="kg"]');
  assert.equal(t.$(".weight-input").value, "98");
  assert.equal(t.$(".weight-box .unit").textContent, "kg");
  assert.match(t.toast(), /Convertido: 98 kg/);
  t.click(".step-up-btn");
  assert.equal(t.$(".weight-input").value, "100", "barra en kg: al siguiente múltiplo de 2,5");
  t.type(".weight-input", "100");
  t.click(".save-entry-btn");
  const d = t.data();
  assert.equal(d.A_0_w0.unit, "kg");
  assert.equal(d.A_0_w0.weight, "100");
  assert.equal(d.unit_A_0, "kg");
  assert.match(t.$(".ex-weight").textContent, /100 kg · ≈ 220 lb/);
  // la semana siguiente queda en kg y la sugerencia también
  t.goTo(1, "A");
  assert.match(t.$(".ex-sug").textContent, /107,5 kg/);
  // otro ejercicio sigue en lb
  t.openCard(1); t.setup();
  assert.ok(t.$('#sheet .ex-unit-btn[data-unit="lb"]').classList.contains("active"));
  // la calculadora usa la barra en kg
  t.openCard(0); t.click(".calc-toggle-btn");
  assert.match(t.$(".calc-bar-btn").textContent, /Mujer 15/);
  assert.deepEqual(t.errors, []);
});

test("descanso visible en la tarjeta plegada", async () => {
  const t = await boot();
  t.goTo(0, "A");
  assert.match(t.$$(".card")[0].querySelector(".ex-rest").textContent, /90-120s/);
});

test("fechas: inicio del ciclo, día calculado y fecha editada (día E en viernes)", async () => {
  const t = await boot();
  const change = (sel, value) => { const el = t.$(sel); el.value = value; el.dispatchEvent(new t.w.Event("change", { bubbles: true })); };
  t.goTo(0, "A");
  assert.match(t.$(".date-chip").textContent, /Poner fecha/);
  t.click(".settings-btn");
  change(".cycle-start-input", "2026-09-07");                 // lunes
  assert.equal(t.data().meta.startDate, "2026-09-07");
  t.click(".close-settings-btn");
  t.goTo(1, "B");
  assert.equal(t.$(".day-date-input").value, "2026-09-15", "martes de la semana 2");
  change(".day-date-input", "2026-09-18");                    // lo hizo el viernes
  assert.equal(t.data().meta.dayDates.B_w1, "2026-09-18");
  assert.ok(t.$(".date-chip .edited-dot"));
  t.openCard(0); t.type(".weight-input", "40"); t.click(".save-entry-btn");
  t.click('.tab[data-tab="historial"]');
  t.click(t.$$(".hist-item").find((b) => /Press inclinado/.test(b.textContent)));
  assert.match(t.$(".sess-date").textContent, /18/, "la sesión usa la fecha real del día");
  // volver a la fecha planificada quita el override
  t.click('.tab[data-tab="rutina"]'); t.goTo(1, "B");
  change(".day-date-input", "2026-09-15");
  assert.equal(t.data().meta.dayDates.B_w1, undefined);
  assert.deepEqual(t.errors, []);
});

test("día no completado con motivo, y deshacer", async () => {
  const t = await boot();
  t.goTo(2, "A");
  t.click(".skip-btn");
  t.click('.skip-chip[data-reason="Viaje"]');
  assert.equal(t.$(".skip-input").value, "Viaje");
  t.type(".skip-input", "Viaje de trabajo");
  t.click(".save-skip-btn");
  const st = t.data().meta.dayStatus.A_w2;
  assert.equal(st.status, "skipped"); assert.equal(st.reason, "Viaje de trabajo");
  assert.ok(t.$(".hero").classList.contains("skipped"));
  assert.match(t.$(".skip-state").textContent, /No completado · Viaje de trabajo/);
  assert.ok(t.$('.day-btn[data-day="A"]').classList.contains("skipped"));
  t.goTo(1, "A");
  assert.ok(!t.$(".hero").classList.contains("skipped"), "solo esa semana");
  t.goTo(2, "A"); t.click(".undo-skip-btn");
  assert.equal(t.data().meta.dayStatus.A_w2, undefined);
  assert.deepEqual(t.errors, []);
});

test("ciclos publicados: se cargan desde Ajustes sin cambiar el activo", async () => {
  const old = structuredClone(FIXTURE); old.cycle = 8; old.name = "Ciclo viejo";
  const t = await boot({ published: [old, FIXTURE] });
  t.click(".settings-btn");
  await new Promise((r) => setTimeout(r, 20));
  const btn = t.$('.remote-cycle-btn[data-cycle="8"]');
  assert.ok(btn, "aparece el ciclo 8 para cargar");
  assert.equal(t.$('.remote-cycle-btn[data-cycle="9"]'), null, "el ya cargado no se ofrece");
  t.click(btn);
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(JSON.parse(t.w.localStorage.getItem("gluteo_rutinas"))[8].name, "Ciclo viejo");
  assert.equal(t.$("#cycleChip").textContent, "Ciclo 9", "sigue el ciclo activo");
  t.click('.cycle-btn[data-cycle="8"]');
  assert.equal(t.$("#cycleChip").textContent, "Ciclo 8");
  assert.deepEqual(t.errors, []);
});

test("cerrar ciclo: verifica, exporta, guarda el historial y borra el ciclo", async () => {
  const t = await boot();
  t.goTo(0, "A"); t.openCard(0); t.type(".weight-input", "215"); t.click(".save-entry-btn");
  t.goTo(2, "A"); t.openCard(0); t.type(".weight-input", "235"); t.click(".save-entry-btn");
  t.click(".settings-btn");
  t.click(".close-cycle-btn");
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(t.downloads.names.length, 1, "descarga el export antes de borrar");
  assert.match(t.downloads.names[0], /gluteo-ciclo-9-/);
  const hist = JSON.parse(t.w.localStorage.getItem("gluteo_historial"));
  assert.equal(hist.cycles[0].cycle, 9);
  assert.equal(hist.sessions.length, 2);
  assert.equal(t.w.localStorage.getItem("gluteo_tracker_ciclo-9"), null, "el ciclo se borró del celular");
  assert.equal(JSON.parse(t.w.localStorage.getItem("gluteo_rutinas"))[9], undefined);
  assert.match(t.$("#root").textContent, /Ciclo cerrado/);
  t.click('.tab[data-tab="historial"]');
  const item = t.$$(".hist-item").find((b) => /Hip thrust/.test(b.textContent));
  assert.match(item.textContent, /235 lb/, "el máximo sigue en el historial");
  t.click(item);
  assert.equal(t.$$(".pr-row").length, 2);
  // al reabrir, aunque el servidor siga publicando ciclo-actual = 9, no vuelve
  const storage = {};
  for (let i = 0; i < t.w.localStorage.length; i++) { const k = t.w.localStorage.key(i); storage[k] = t.w.localStorage.getItem(k); }
  const t2 = await boot({ storage, published: [FIXTURE] });
  assert.equal(JSON.parse(t2.w.localStorage.getItem("gluteo_rutinas"))[9], undefined);
  t2.click(".settings-btn");
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(t2.$('.remote-cycle-btn[data-cycle="9"]'), null);
  assert.match(t2.$("#sheet").textContent, /Ciclos cerrados \(en el historial\): 9/);
  assert.deepEqual(t.errors, []); assert.deepEqual(t2.errors, []);
});

test("las sugerencias del ciclo nuevo usan el historial del ciclo cerrado (S1 contra S1)", async () => {
  const t = await boot();
  t.goTo(0, "A"); t.openCard(0);
  t.$$(".rep-input").forEach((el) => { el.value = "10"; el.dispatchEvent(new t.w.Event("input", { bubbles: true })); });
  t.type(".weight-input", "200"); t.click(".save-entry-btn");
  t.click(".settings-btn"); t.click(".close-cycle-btn");
  await new Promise((r) => setTimeout(r, 30));
  const storage = {};
  for (let i = 0; i < t.w.localStorage.length; i++) { const k = t.w.localStorage.key(i); storage[k] = t.w.localStorage.getItem(k); }
  const next = structuredClone(FIXTURE); next.cycle = 10; next.name = "Ciclo nuevo";
  const t2 = await boot({ storage, routine: next });
  t2.goTo(0, "A");
  assert.match(t2.$$(".card")[0].querySelector(".ex-sug").textContent, /210 lb/, "S1 anterior 200 + 5%");
  assert.deepEqual(t2.errors, []);
});

test("protocolo: es solo descriptivo; mismo nombre = mismo récord y sugerencia", async () => {
  const cur = structuredClone(FIXTURE);
  cur.days[0].exercises[0].name = "Hip thrust con barra libre";
  cur.days[0].exercises[0].protocol = "Pausa 2 s arriba en cada rep";
  const old = structuredClone(FIXTURE); old.cycle = 8; old.name = "Viejo";
  old.days[0].exercises[0].name = "Hip thrust con barra libre";          // sin protocolo
  const storage = {
    gluteo_rutinas: JSON.stringify({ 8: old }),
    "gluteo_tracker_ciclo-8": JSON.stringify({ A_0_w0: { weight: "300", reps: ["8"], unit: "lb" } }),
  };
  const t = await boot({ storage, routine: cur });
  t.goTo(0, "A");
  const card = t.$$(".card")[0];
  assert.match(card.querySelector(".ex-max").textContent, /300/, "el récord del ciclo anterior se ve aunque cambie el protocolo");
  assert.match(card.querySelector(".ex-sug").textContent, /300 lb.*Más reps/, "S1 anterior: 300 × 8, el rango pide hasta 10 → mismo peso, más reps");
  // y el historial los muestra juntos, con el protocolo en cada sesión
  t.openCard(0);
  t.click('.ex-tab[data-tab="how"]');
  assert.match(t.$("#sheet .how-card.proto").textContent, /Pausa 2 s/, "el protocolo está en Cómo se hace");
  t.click('.ex-tab[data-tab="reg"]');
  t.type(".weight-input", "215"); t.click(".save-entry-btn");
  t.click('.tab[data-tab="historial"]');
  const items = t.$$(".hist-item").filter((b) => /Hip thrust con barra libre/.test(b.textContent));
  assert.equal(items.length, 1, "un solo ejercicio en el historial");
  t.click(items[0]);
  assert.equal(t.$$(".sess-row").length, 2);
  assert.match(t.$("#root").textContent, /Pausa 2 s arriba en cada rep/);
  assert.deepEqual(t.errors, []);
});

test("un ciclo ya cargado se actualiza si su JSON cambió en el servidor", async () => {
  const old = structuredClone(FIXTURE); old.cycle = 8; old.name = "Viejo";
  const fixed = structuredClone(old); fixed.days[0].exercises[1].name = "Sentadilla búlgara corregida";
  const t = await boot({ storage: { gluteo_rutinas: JSON.stringify({ 8: old }) }, published: [fixed, FIXTURE] });
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(JSON.parse(t.w.localStorage.getItem("gluteo_rutinas"))[8].days[0].exercises[1].name, "Sentadilla búlgara corregida");
  assert.deepEqual(t.errors, []);
});

test("si elegí un ciclo anterior, al reabrir la app sigue en ese ciclo y con sus datos", async () => {
  const old = structuredClone(FIXTURE); old.cycle = 8; old.name = "Ciclo viejo";
  const storage = {
    gluteo_rutinas: JSON.stringify({ 8: old, 9: FIXTURE }),
    gluteo_ciclo_activo: "8",
    "gluteo_tracker_ciclo-8": JSON.stringify({ A_0_w0: { weight: "215", reps: ["8"], unit: "lb", completed: true } }),
  };
  const t = await boot({ storage });                    // el servidor publica el 9 como vigente
  assert.equal(t.$("#cycleChip").textContent, "Ciclo 8", "no salta al ciclo vigente");
  t.goTo(0, "A");
  assert.match(t.$(".ex-weight").textContent, /215 lb/);
  assert.deepEqual(t.errors, []);
});

test("un ciclo vigente NUEVO (que el celular no tenía) sí se abre solo", async () => {
  const old = structuredClone(FIXTURE); old.cycle = 8; old.name = "Ciclo viejo";
  const t = await boot({ storage: { gluteo_rutinas: JSON.stringify({ 8: old }), gluteo_ciclo_activo: "8" } });
  assert.equal(t.$("#cycleChip").textContent, "Ciclo 9");
  assert.match(t.toast(), /Ciclo 9 cargado/);
});

test("cada ciclo recuerda su semana, y un ciclo ya terminado abre en la última semana con datos", async () => {
  const old = structuredClone(FIXTURE); old.cycle = 8; old.name = "Ciclo viejo";
  const storage = {
    gluteo_rutinas: JSON.stringify({ 8: old, 9: FIXTURE }),
    gluteo_ciclo_activo: "9",
    gluteo_last_week: JSON.stringify({ cycle: 9, week: 2 }),          // formato viejo: una sola semana
    "gluteo_tracker_ciclo-8": JSON.stringify({
      meta: { startDate: "2026-09-01" },                                 // terminó hace rato
      A_0_w0: { weight: "215", reps: ["8"], unit: "lb" },
      B_0_w0: { weight: "40", reps: ["10"], unit: "lb" },
    }),
  };
  const t = await boot({ storage });
  assert.equal(t.$("#cycleChip").textContent, "Ciclo 9");
  assert.ok(t.$('.week-btn[data-week="2"]').classList.contains("active"), "migra la semana guardada en formato viejo");
  t.click(".settings-btn");
  t.click('.cycle-btn[data-cycle="8"]');
  assert.ok(t.$("#sheet").hidden, "elegir un ciclo cierra Ajustes");
  assert.ok(t.$('.week-btn[data-week="0"]').classList.contains("active"), "S1 (la última con datos), no S4 vacía");
  t.goTo(1, "A");
  t.click(".settings-btn"); t.click('.cycle-btn[data-cycle="9"]');
  assert.ok(t.$('.week-btn[data-week="2"]').classList.contains("active"), "el ciclo 9 sigue en su semana");
  t.click(".settings-btn"); t.click('.cycle-btn[data-cycle="8"]');
  assert.ok(t.$('.week-btn[data-week="1"]').classList.contains("active"), "el ciclo 8 recuerda la suya");
  assert.deepEqual(t.errors, []);
});

test("aviso de navegador: en el celular fuera de la app anclada", async () => {
  const t = await boot();
  assert.equal(t.$(".banner.warn"), null, "en escritorio no molesta");
  const t2 = await boot();
  Object.defineProperty(t2.w.navigator, "maxTouchPoints", { value: 5, configurable: true });
  t2.goTo(1, "A");
  assert.match(t2.$(".banner.warn").textContent, /Estás en el navegador/);
  Object.defineProperty(t2.w.navigator, "standalone", { value: true, configurable: true });
  t2.goTo(0, "A");
  assert.equal(t2.$(".banner.warn"), null, "en la app anclada no aparece");
});

test("'Guardar y marcar listo' completa; 'Solo guardar' no; la tarjeta queda marcada", async () => {
  const t = await boot();
  t.goTo(0, "A"); t.openCard(1);
  t.type(".reps-same-input", "10"); t.type(".weight-input", "40");
  assert.match(t.$(".save-done-btn").textContent, /Guardar y marcar listo/);
  t.click(".save-done-btn");
  const rec = t.data().A_1_w0;
  assert.equal(rec.completed, true);
  assert.deepEqual(rec.reps, ["10", "10", "10"]);
  assert.match(t.toast(), /Guardado y listo/);
  const card = t.$$(".card")[1];
  assert.ok(card.classList.contains("fx-saved"), "la tarjeta guardada se resalta");
  assert.equal(card.querySelector(".done-btn").getAttribute("aria-pressed"), "true");
  assert.match(card.querySelector(".cs-reg").textContent, /40 lb.*reps 3×10/);
  t.openCard(0); t.type(".weight-input", "200"); t.click(".save-entry-btn");
  assert.equal(t.data().A_0_w0.completed, false);
  assert.deepEqual(t.errors, []);
});

test("historial: unir dos ejercicios (ciclo abierto y ciclo cerrado)", async () => {
  const old = structuredClone(FIXTURE); old.cycle = 8; old.name = "Viejo";
  const hist = { version: 1, cycles: [{ cycle: 7, name: "Cerrado" }], skipped: [],
    sessions: [{ cycle: 7, week: 0, weekShort: "S1", day: "D", exercise: "Remo con agarre V", type: "upper", pattern: null, weight: 80, unit: "lb", reps: ["12"], date: "2026-08-01" }] };
  const storage = {
    gluteo_rutinas: JSON.stringify({ 8: old }),
    gluteo_historial: JSON.stringify(hist),
    "gluteo_tracker_ciclo-8": JSON.stringify({ ovr_B_0: { name: "Remo con agarre V" }, B_0_w0: { weight: "90", reps: ["10"], unit: "lb" } }),
  };
  const t = await boot({ storage });
  t.click('.tab[data-tab="historial"]');
  const item = () => t.$$(".hist-item").find((b) => /Remo con agarre V/.test(b.textContent));
  t.click(item());
  assert.equal(t.$$(".sess-row").length, 2, "ciclo 8 abierto + ciclo 7 cerrado");
  t.click(".merge-btn");
  t.type(".merge-search", "press");
  const target = t.$$(".merge-target-btn").find((b) => /Press inclinado/.test(b.textContent));
  assert.ok(target);
  t.click(target);
  assert.match(t.$(".page-title").textContent, /Press inclinado con mancuernas/);
  assert.equal(item(), undefined, "ya no aparece por separado");
  assert.equal(t.$$(".sess-row").length, 2, "sus marcas pasaron al elegido");
  assert.equal(JSON.parse(t.w.localStorage.getItem("gluteo_tracker_ciclo-8")).ovr_B_0.name, null, "volvió al nombre original de la rutina");
  const h = JSON.parse(t.w.localStorage.getItem("gluteo_historial"));
  assert.equal(h.sessions[0].exercise, "Press inclinado con mancuernas");
  assert.equal(h.sessions[0].originalExercise, "Remo con agarre V");
  assert.deepEqual(t.errors, []);
});

test("dos alternativas: se elige cuál y su peso queda bajo ese nombre", async () => {
  const r = structuredClone(FIXTURE);
  r.days[0].exercises[0].alt = ["Hip thrust con mancuerna en banco", "Hip thrust en máquina"];
  const t = await boot({ routine: r });
  t.goTo(0, "A"); t.openCard(0); t.tool(".alt-btn");
  const opts = t.$$(".alt-opt");
  assert.equal(opts.length, 2);
  t.click(opts[1].querySelector(".use-alt-btn"));
  assert.equal(t.data().A_0_w0.altIdx, 1);
  assert.match(t.$(".ex-name").textContent, /Hip thrust en máquina · alternativa/);
  t.type(".weight-input", "150"); t.click(".save-entry-btn");             // la tarjeta sigue abierta
  assert.equal(t.data().A_0_w0.altIdx, 1, "guardar conserva cuál alternativa");
  t.click('.tab[data-tab="historial"]');
  assert.ok(t.$$(".hist-item").some((b) => /Hip thrust en máquina/.test(b.textContent) && /150 lb/.test(b.textContent)));
  t.click('.tab[data-tab="rutina"]'); t.goTo(1, "A"); t.openCard(0); t.tool(".alt-btn");
  t.click(t.$$(".alt-opt")[0].querySelector(".use-alt-cycle-btn"));
  assert.equal(t.data().ovr_A_0.name, "Hip thrust con mancuerna en banco");
  assert.deepEqual(t.errors, []);
});

test("historial: orden alfabético agrupado por letra (como contactos)", async () => {
  const t = await boot();
  t.click('.tab[data-tab="historial"]');
  const letters = t.$$(".hist-sec").map((x) => x.textContent);
  assert.deepEqual(letters, ["H", "P", "S"]);
  const names = t.$$(".hist-item .ex-name").map((e) => e.textContent);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" })));
  assert.equal(t.$$(".hist-group").length, 3, "cada letra en su propio grupo (para que la letra quede fija mientras se recorre)");
  t.click('.hist-filter-btn[data-filter="upper"]');
  assert.deepEqual(t.$$(".hist-sec").map((x) => x.textContent), ["P"]);
  assert.deepEqual(t.errors, []);
});

test("peso por serie (pirámide): un solo ejercicio, cada serie con su peso y reps", async () => {
  const r = structuredClone(FIXTURE);
  r.days[0].exercises[0] = {
    pattern: "Thrust/Bridge (pirámide)", name: "Hip thrust pirámide", alt: null, rest: "120-180s",
    fixedLoad: true, perSetWeight: true, setLabels: ["Serie de 15", "Serie de 10", "Serie de 5", "Serie de 20 + banda"],
    targets: ["4x15/10/5/20 @RPE9", "4x16-18/11-12/6/21-22 @RPE9", "4x17-19/12-13/7/22-23 @RPE9", "4x18-20/13-14/8/23-24 @RPE9"], sets: [4, 4, 4, 4],
  };
  const t = await boot({ routine: r });
  t.goTo(0, "A"); t.openCard(0);
  assert.equal(t.$$(".set-weight-input").length, 4);
  assert.match(t.$(".reg-sets").textContent, /Serie de 20 \+ banda/);
  t.click(".save-entry-btn");
  assert.match(t.toast(), /peso de cada serie/);
  const fill = (sel, vals) => t.$$(sel).forEach((el, i) => { el.value = vals[i]; el.dispatchEvent(new t.w.Event("input", { bubbles: true })); });
  fill(".set-weight-input", ["200", "230", "250", "145"]);
  fill(".rep-input", ["15", "10", "5", "20"]);
  t.click(".save-done-btn");
  const rec = t.data().A_0_w0;
  assert.deepEqual(rec.setWeights, ["200", "230", "250", "145"]);
  assert.equal(rec.weight, "250"); assert.equal(rec.completed, true);
  assert.match(t.$$(".card")[0].querySelector(".ex-weight").textContent, /250 lbs*series: 200 · 230 · 250 · 145/);
  assert.match(t.$$(".card")[0].querySelector(".ex-max").textContent, /250.*×5/, "récord = serie más pesada con sus reps");
  // semana 2: sugiere los mismos 4 pesos
  t.goTo(1, "A");
  assert.match(t.$$(".card")[0].querySelector(".ex-sug").textContent, /250 lb.*series: 200 · 230 · 250 · 145.*Más reps/);
  t.openCard(0); t.click(".use-sug-btn");
  assert.deepEqual(t.$$(".set-weight-input").map((e) => e.value), ["200", "230", "250", "145"]);
  t.click('.tab[data-tab="historial"]');
  t.click(t.$$(".hist-item").find((b) => /Hip thrust pirámide/.test(b.textContent)));
  assert.match(t.$(".sess-w").textContent, /200·230·250·145/);
  assert.deepEqual(t.errors, []);
});

test("no lo hice: un ejercicio se marca como no hecho con motivo y se puede deshacer", async () => {
  const t = await boot();
  t.goTo(0, "A"); t.openCard(1);
  t.tool(".skip-ex-btn");
  t.click('.skip-ex-chip[data-reason="Sin tiempo"]');
  assert.equal(t.$(".skip-ex-input").value, "Sin tiempo");
  t.click(".save-skip-ex-btn");
  const rec = t.data().A_1_w0;
  assert.equal(rec.skipped, true); assert.equal(rec.skipReason, "Sin tiempo"); assert.equal(rec.completed, false);
  const card = t.$$(".card")[1];
  assert.ok(card.classList.contains("skipped"));
  assert.match(card.querySelector(".cs-skip").textContent, /No hecho\s*Sin tiempo/);
  assert.match(t.$('.day-btn[data-day="A"] small').textContent, /1\/3/, "cuenta como listo para el día");
  t.openCard(1); t.click(".undo-skip-ex-btn");
  assert.equal(t.data().A_1_w0.skipped, undefined);
  // cargar peso después también lo saca de "no hecho"
  t.tool(".skip-ex-btn"); t.click(".save-skip-ex-btn");                 // después de deshacer la tarjeta sigue abierta
  t.openCard(1); t.type(".reps-same-input", "10"); t.type(".weight-input", "40"); t.click(".save-entry-btn");
  assert.equal(t.data().A_1_w0.skipped, undefined);
  assert.deepEqual(t.errors, []);
});

test("discos por lado en la pirámide, con barra de 35 o 45", async () => {
  const r = structuredClone(FIXTURE);
  r.days[0].exercises[0] = { pattern: "Thrust/Bridge (pirámide)", name: "Hip thrust pirámide", alt: null, rest: "120-180s", fixedLoad: true, perSetWeight: true,
    setLabels: ["Serie de 15", "Serie de 10", "Serie de 5", "Serie de 20 + banda"], targets: ["4x15/10/5/20", "4x15/10/5/20", "4x15/10/5/20", "4x15/10/5/20"], sets: [4, 4, 4, 4] };
  const t = await boot({ routine: r });
  t.goTo(0, "A"); t.openCard(0);
  const w = t.$$(".set-weight-input")[2];
  w.value = "260"; w.dispatchEvent(new t.w.Event("input", { bubbles: true }));
  assert.match(t.$$(".plate-hint")[2].textContent, /Por lado 112,5 → 45 \+ 45 \+ 10 \+ 10 \+ 2,5/);
  t.click('.calc-bar-btn[data-bar="men"]');
  assert.match(t.$$(".plate-hint")[2].textContent, /Por lado 107,5 → 45 \+ 35 \+ 25 \+ 2,5/);
  const w2 = t.$$(".set-weight-input")[2];                           // el render reemplazó los campos
  w2.value = "201"; w2.dispatchEvent(new t.w.Event("input", { bubbles: true }));
  assert.match(t.$$(".plate-hint")[2].textContent, /faltan 0,5/);
  assert.deepEqual(t.errors, []);
});

test("lista compacta: el círculo no completa con peso sin reps; abre el detalle para registrar", async () => {
  const t = await boot();
  t.goTo(0, "A");
  assert.ok(t.$$(".card.row")[0].querySelector(".row-side"), "fila compacta con sugerido y máximo");
  assert.equal(t.$("#root .weight-input"), null, "el formulario no está en la lista");
  t.openCard(0);
  t.type(".weight-input", "200");
  t.click(".save-done-btn");                       // marcar listo sin reps: no
  assert.match(t.toast(), /Anotá las reps/);
  assert.deepEqual(t.data(), {});
  t.click(".save-entry-btn");                      // solo guardar con peso: sí
  assert.equal(t.data().A_0_w0.weight, "200");
  assert.equal(t.$("#sheet").hidden, true, "al guardar, la hoja se cierra");
  t.click(t.$$(".done-btn")[0]);                    // peso sin reps: no completa, abre el detalle
  assert.equal(t.data().A_0_w0.completed, false);
  assert.equal(t.$("#sheet .ex-sheet").dataset.ex, "A_0_w0");
  assert.match(t.toast(), /Anotá el peso y las reps/);
  t.type(".reps-same-input", "10");
  t.click(".save-done-btn");
  assert.equal(t.data().A_0_w0.completed, true);
  assert.deepEqual(t.data().A_0_w0.reps, ["10", "10", "10", "10"]);
  assert.ok(t.$$(".card.row")[0].classList.contains("done"));
  assert.deepEqual(t.errors, []);
});

test("hoja de detalle: pestañas Registrar · Cómo se hace · Historial, y se cierra", async () => {
  const routine = JSON.parse(JSON.stringify(FIXTURE));
  Object.assign(routine.days[0].exercises[0], { protocol: "Pausa 2 s arriba", how: ["Espalda alta en el banco", "Aguantá 2 s arriba"], avoid: "Arquear la zona lumbar" });
  const t = await boot({ routine });
  t.goTo(0, "A"); t.openCard(0);
  assert.ok(t.$('.ex-tab.active[data-tab="reg"]'), "abre en Registrar");
  t.click('.ex-tab[data-tab="how"]');
  assert.equal(t.$$("#sheet .how-steps li").length, 2);
  assert.match(t.$("#sheet .how-card.avoid").textContent, /Arquear/);
  assert.match(t.$("#sheet .how-card.proto").textContent, /Pausa 2 s/);
  t.click('.ex-tab[data-tab="hist"]');
  assert.match(t.$("#sheet .ex-pane").textContent, /Todavía no hay registros/);
  t.click('.ex-tab[data-tab="reg"]');
  t.type(".weight-input", "180");
  t.click('.ex-tab[data-tab="how"]'); t.click('.ex-tab[data-tab="reg"]');
  assert.equal(t.$(".weight-input").value, "180", "el borrador sobrevive al cambiar de pestaña");
  t.click("#sheet .close-settings-btn");
  assert.equal(t.$("#sheet").hidden, true);
  t.openCard(0);
  assert.equal(t.$(".weight-input").value, "180", "y también al cerrar y volver a abrir");
  assert.deepEqual(t.errors, []);
});

test("foco y calidad: estrella en la fila, chip en la hoja y la calidad no apura el peso", async () => {
  const routine = structuredClone(FIXTURE);
  routine.days[0].exercises[1].focus = true;          // búlgara = foco; el hip thrust queda en calidad
  const t = await boot({ routine });
  t.goTo(0, "A");
  const rows = t.$$(".card");
  assert.ok(rows[1].querySelector(".focus-star"), "la fila del foco lleva estrella");
  assert.ok(!rows[0].querySelector(".focus-star"), "la de calidad no");
  t.openCard(1);
  assert.ok(t.$('#sheet .ex-chip[data-mode="focus"]'), "chip Foco en la hoja");
  t.click(".close-settings-btn");
  t.openCard(0);
  assert.ok(t.$('#sheet .ex-chip[data-mode="quality"]'), "chip Calidad en la hoja");
  // Hip thrust S1: 215 × 9·9·8·8 (rango 8-10, no llegó al techo). El target de S2 dice (+peso), pero en calidad no sube.
  t.type(".weight-input", "215");
  t.$(".reps-same-check").checked = false;
  t.$(".reps-same-check").dispatchEvent(new t.w.Event("change", { bubbles: true }));
  ["9", "9", "8", "8"].forEach((v, i) => { const el = t.$$(".rep-input")[i]; el.value = v; el.dispatchEvent(new t.w.Event("input", { bubbles: true })); });
  t.click(".save-entry-btn");
  t.goTo(1, "A");
  assert.match(t.$$(".card")[0].querySelector(".cs-sug").textContent, /215 lb.*Más reps/);
  t.openCard(0); t.click(".ins-goal-btn");
  assert.match(t.$(".sug .why").textContent, /buscá 10 en todas antes de subir/);
  assert.match(t.$(".sug .ins-rec").textContent, /Con 215 lb × 10 superás tu récord/);
  assert.deepEqual(t.errors, []);
});

test("en casa: todo el día o un ejercicio; cuenta para el día, no para récords ni historial", async () => {
  const routine = structuredClone(FIXTURE);
  routine.days[0].exercises[0].home = "Hip thrust con mancuerna en casa";
  const t = await boot({ routine });
  t.goTo(0, "A"); t.openCard(0); t.type(".weight-input", "215"); t.type(".reps-same-input", "10"); t.click(".save-done-btn");

  // S2: "Entreno en casa" pasa todo el día a casa
  t.goTo(1, "A");
  t.click(".home-day-btn");
  let d = t.data();
  assert.equal(d.A_0_w1.home, true);
  assert.equal(d.A_0_w1.homeName, "Hip thrust con mancuerna en casa", "usa lo sugerido en la rutina");
  assert.equal(d.A_1_w1.homeName, "Sentadilla búlgara", "sin sugerencia: el mismo ejercicio");
  assert.equal(d.A_2_w1.home, true);
  assert.match(t.$(".home-note").textContent, /no cambia tus récords/);
  assert.match(t.$(".home-day-btn").textContent, /En casa ✓/);
  // el día en casa se destaca: tarjeta turquesa con "En casa" y casita en la tira de días
  assert.ok(t.$(".hero.home .home-day-btn.on"), "tarjeta del día en casa (turquesa, chip En casa ✓)");
  assert.ok(t.$('.day-btn.home[data-day="A"] .day-home'), "casita en la tira de días");
  assert.equal(t.$('.day-btn[data-day="B"]').classList.contains("home"), false);
  const row = () => t.$$(".card")[0];
  assert.ok(row().classList.contains("home"));
  assert.match(row().querySelector(".ex-name").textContent, /Hip thrust con mancuerna en casa/);
  assert.match(row().querySelector(".row-max").textContent, /Casa/);
  assert.equal(row().querySelector(".cs-sug"), null, "en casa no hay sugerencia");

  // se completa directo, sin peso ni reps
  t.click(t.$$(".done-btn")[1]);
  assert.equal(t.data().A_1_w1.completed, true);

  // con peso de casa: se guarda, pero no es récord ni referencia
  t.openCard(0);
  assert.ok(t.$(".home-box"));
  assert.equal(t.$(".use-sug-btn"), null);
  t.click(".more-btn");
  assert.equal(t.$(".alt-btn"), null, "en casa no se ofrece la alternativa del gimnasio");
  assert.ok(t.$(".skip-ex-btn"));
  t.click(".more-btn");
  t.type(".weight-input", "300"); t.type(".reps-same-input", "15");
  t.click(".save-done-btn");
  d = t.data();
  assert.equal(d.A_0_w1.weight, "300");
  assert.equal(d.A_0_w1.home, true);
  assert.equal(d.A_0_w1.completed, true);
  assert.match(t.$('.day-btn[data-day="A"] small').textContent, /2\/3/);

  t.goTo(2, "A");
  assert.match(t.$$(".card")[0].querySelector(".row-max").textContent, /215/);
  assert.doesNotMatch(t.$$(".card")[0].querySelector(".row-side").textContent, /300/);
  t.click('.tab[data-tab="historial"]');
  const items = t.$$(".hist-item").map((x) => x.textContent);
  assert.ok(items.some((x) => /Hip thrust con barra libre/.test(x) && /215 lb/.test(x)));
  assert.ok(!items.some((x) => /en casa|300 lb/.test(x)), "lo de casa no aparece en el historial");

  // volver al gimnasio borra lo de casa
  t.click('.tab[data-tab="rutina"]');
  t.goTo(1, "A");
  t.click(".home-day-btn");
  d = t.data();
  assert.equal(d.A_0_w1, undefined);
  assert.equal(d.A_2_w1, undefined);
  assert.equal(t.$(".hero.home"), null, "de vuelta en el gym, la tarjeta vuelve a su color");
  assert.equal(t.$(".day-btn.home"), null);

  // un solo ejercicio en casa, con nombre propio
  t.openCard(1);
  t.tool(".home-btn");
  t.type(".home-name-input", "Sentadilla búlgara con mancuernas de casa");
  t.click(".use-home-btn");
  assert.equal(t.data().A_1_w1.homeName, "Sentadilla búlgara con mancuernas de casa");
  assert.match(t.$("#sheet h2").textContent, /de casa/);
  t.click(".undo-home-btn");
  assert.equal(t.data().A_1_w1, undefined);
  assert.deepEqual(t.errors, []);
});

test("series de aproximación en el primer ejercicio con barra: se arman sobre el peso escrito", async () => {
  const t = await boot();
  t.goTo(0, "A"); t.openCard(0);
  assert.ok(t.$(".ramp-pill").hidden && !t.$(".ramp-pop"), "sin peso todavía, la pastilla no se ve");
  t.click(".ramp-pill");                                     // aunque se abra, sin peso las series siguen ocultas
  assert.ok(t.$(".ramp-pop").hidden);
  t.click(".ramp-pill");
  t.type(".weight-input", "245");
  assert.ok(!t.$(".ramp-pill").hidden, "al escribir el peso aparece");
  assert.equal(t.$("[data-ramp-sum]").textContent, "125 → 175", "la pastilla resume la escalera");
  t.click(".ramp-pill");
  assert.ok(t.$(".ramp-pill.on") && t.$(".ramp-pop"), "al tocarla se despliega");
  const rows = () => t.$$(".ramp-list li").map((li) => li.textContent.replace(/\s+/g, " ").trim());
  assert.deepEqual(rows(), ["1 125 lb × 6 45 por lado", "2 175 lb × 3 45 + 25 por lado", "245 lb series de trabajo"]);
  // abierta, sigue abierta después de un re-render (cambiar la barra)
  t.setup(); t.click('.calc-bar-btn[data-bar="men"]');      // con la barra de 45 cambia la escalera
  assert.ok(t.$(".ramp-pop"));
  assert.match(rows()[0], /por lado/);
  // el segundo ejercicio (búlgara) no la lleva: solo el primero de cada día
  t.click(".close-settings-btn"); t.openCard(1);
  assert.equal(t.$(".ramp-pill"), null);
  // el primero del día B va con mancuernas: también lleva aproximación, en pesos de mancuerna (23/12/2026)
  t.click(".close-settings-btn"); t.goTo(0, "B"); t.openCard(0);
  t.type(".weight-input", "20");
  assert.equal(t.$("[data-ramp-sum]").textContent, "10 → 15");
  t.click(".ramp-pill");
  assert.deepEqual(rows(), ["1 10 lb × 6", "2 15 lb × 3", "20 lb series de trabajo"]);
  t.click(".close-settings-btn"); t.goTo(0, "A"); t.openCard(1);
  // en S2 sale sobre el peso sugerido, sin escribir nada
  t.click(".close-settings-btn"); t.openCard(0); t.click(".save-entry-btn");
  t.goTo(1, "A"); t.openCard(0);
  if (!t.$(".ramp-pop")) t.click(".ramp-pill");
  assert.match(t.$(".ramp-work").textContent, new RegExp(`${t.$(".use-sug-btn").dataset.value} lb`));
  assert.deepEqual(t.errors, []);
});

test("deslizar hacia los lados cambia de día (no con la hoja abierta ni en los campos)", async () => {
  const t = await boot();
  t.goTo(0, "A");
  const swipe = (dx, dy = 0, target = t.$(".hero")) => {
    const ev = (type, x, y) => {
      const e = new t.w.Event(type, { bubbles: true });
      const touch = [{ clientX: x, clientY: y }];
      Object.defineProperty(e, type === "touchend" ? "changedTouches" : "touches", { value: touch });
      if (type === "touchend") Object.defineProperty(e, "touches", { value: [] });
      target.dispatchEvent(e);
    };
    ev("touchstart", 200, 300); ev("touchend", 200 + dx, 300 + dy);
  };
  const active = () => t.$(".day-btn.active").dataset.day;
  swipe(-120);
  assert.equal(active(), "B", "a la izquierda: día siguiente");
  swipe(-120);
  assert.equal(active(), "B", "en el último día no pasa nada");
  swipe(120);
  assert.equal(active(), "A", "a la derecha: día anterior");
  swipe(-40);
  assert.equal(active(), "A", "gesto corto: nada");
  swipe(-100, 120);
  assert.equal(active(), "A", "gesto más vertical que horizontal (scroll): nada");
  t.openCard(0);
  swipe(-120, 0, t.$(".weight-input"));
  assert.equal(active(), "A", "con la hoja abierta: nada");
  assert.deepEqual(t.errors, []);
});

test("cambio entre días: hago hoy la zancada del miércoles y la búlgara pasa a ese día", async () => {
  const routine = structuredClone(FIXTURE);
  routine.days.push({ ...structuredClone(routine.days[0]), key: "C", label: "Mié · C", dayName: "Miércoles", weekday: 3,
    exercises: [{ ...structuredClone(routine.days[0].exercises[1]), name: "Zancada reversa en Smith", pattern: "Squat/Lunge (unilateral)", alt: null }, structuredClone(routine.days[0].exercises[2])] });
  const t = await boot({ routine });
  t.goTo(0, "A");
  // el hip thrust no tiene con quién cambiarse (no hay otro thrust esa semana)
  t.openCard(0); t.click(".more-btn");
  assert.equal(t.$(".swap-btn"), null);
  t.click(".close-settings-btn");

  t.openCard(1);
  t.tool(".swap-btn");
  const opts = t.$$(".swap-box .alt-name").map((x) => x.textContent);
  assert.deepEqual(opts, ["Zancada reversa en Smith · Miércoles"], "solo el mismo músculo");
  t.click(".do-swap-btn");
  assert.match(t.$("#sheet h2").textContent, /Zancada reversa en Smith/, "la hoja pasa al ejercicio de hoy");
  assert.match(t.$(".swap-box").textContent, /Del miércoles · intercambiado/);
  const row = () => t.$$(".card")[1];
  assert.match(row().querySelector(".ex-name").textContent, /Zancada reversa en Smith/);
  assert.match(row().querySelector(".swap-tag").textContent, /del miércoles/);

  // registro: queda bajo la zancada (su espacio C_0) y cuenta para el lunes
  t.type(".weight-input", "100"); t.type(".reps-same-input", "10"); t.click(".save-done-btn");
  assert.equal(t.data().C_0_w0.weight, "100");
  assert.equal(t.data().A_1_w0, undefined);
  assert.match(t.$('.day-btn[data-day="A"] small').textContent, /1\/3/);
  assert.match(t.$('.day-btn[data-day="C"] small').textContent, /0\/2/);
  // la fila sigue abriendo la zancada, también desde el círculo
  t.openCard(1);
  assert.match(t.$("#sheet h2").textContent, /Zancada/);
  t.click(".close-settings-btn");

  // el miércoles: la búlgara pendiente, marcada como del lunes
  t.click('.day-btn[data-day="C"]');
  assert.match(t.$$(".card")[0].querySelector(".ex-name").textContent, /Sentadilla búlgara/);
  assert.match(t.$$(".card")[0].querySelector(".swap-tag").textContent, /del lunes/);

  // deshacer: cada uno vuelve a su día (lo registrado sigue en su ejercicio)
  t.openCard(0);
  t.click(".undo-swap-btn");
  assert.deepEqual(t.data().meta.swaps, {});
  assert.match(t.$$(".card")[0].querySelector(".ex-name").textContent, /Zancada reversa en Smith/);
  assert.match(t.$('.day-btn[data-day="C"] small').textContent, /1\/2/);
  assert.deepEqual(t.errors, []);
});

test("hoja estilo C: sugerido en una línea, porqué al tocarlo, equipo con lápiz y check", async () => {
  const t = await boot();
  t.goTo(0, "A"); t.openCard(0); t.type(".weight-input", "215"); t.type(".reps-same-input", "10"); t.click(".save-entry-btn");
  t.goTo(1, "A"); t.openCard(0);
  assert.ok(t.$(".sug .sug-top .use-sug-btn"), "el sugerido y Usar en una línea");
  assert.equal(t.$(".sug .why"), null, "el porqué arranca escondido");
  assert.match(t.$(".sug-meta").textContent, /Récord 215 × 10/, "el récord a la vista en la línea chica");
  assert.match(t.$(".sug-meta").textContent, /→/, "y la aproximación");
  t.click(".ins-goal-btn");
  assert.match(t.$(".sug .why").textContent, /S1/);
  // equipo y unidad: una línea con lápiz; el panel se abre con el lápiz y se cierra con el check
  assert.equal(t.$(".setup-panel"), null);
  assert.equal(t.$(".setup-sum").textContent, "Barra de 35 lb · lb");
  assert.match(t.$(".setup-btn").getAttribute("aria-label"), /Editar/);
  t.setup();
  assert.ok(t.$(".setup-panel .equip-select") && t.$(".setup-btn.on"), "abierto: desplegable de equipo y check");
  t.click('.calc-bar-btn[data-bar="men"]');
  assert.equal(t.$(".setup-sum").textContent, "Barra de 45 lb · lb", "el resumen sigue lo elegido");
  assert.ok(t.$(".setup-panel") && t.$(".sug .why"), "abiertos, siguen abiertos tras re-render");
  t.type(".weight-input", "225");
  assert.equal(t.$(".ex-plate-hint").textContent, "45 + 45 por lado", "los discos, como subtítulo de Peso");
  t.click(".setup-btn.on");
  assert.equal(t.$(".setup-panel"), null, "el check lo cierra");
  assert.deepEqual(t.errors, []);
});
