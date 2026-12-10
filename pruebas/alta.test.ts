// Pruebas de la cadena de alta (functions/bl-alta/nucleo.ts) con una marca de prueba que no es cliente:
// «Aseguradora Prueba Regional» (cid prueba-alta). Base en memoria, cifrado AES-GCM real y respuestas con la
// misma forma que devuelven bl-research, bl-audit, bl-geo, bl-agent y bl-escucha.
// Correr:  node --test pruebas/alta.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import * as N from "../functions/bl-alta/nucleo.ts";

const CID = "prueba-alta";
const WEB = "https://aseguradora-prueba.example";

function hacerMundo(opc: { claves?: Partial<Record<N.Motor, boolean>>; tope?: number; fallar?: Record<string, string>; escucha404?: boolean } = {}) {
  const docs = new Map<string, any>();
  const llamadas: { fn: string; body: any; query?: string }[] = [];
  const alertas: string[] = [];
  let reloj = Date.UTC(2026, 11, 9, 15, 0, 0);
  const base: N.Base = {
    async get(p) { return docs.has(p) ? structuredClone(docs.get(p)) : null; },
    async put(p, d) { docs.set(p, structuredClone(d)); },
    async list(parent) { return [...docs.entries()].filter(([p]) => p.split("/").slice(0, -1).join("/") === parent).map(([path, data]) => ({ path, data: structuredClone(data) })); },
    async del(p) { docs.delete(p); },
  };
  const llaves = new Map<string, CryptoKey>();
  const llave = async (cid: string) => { if (!llaves.has(cid)) llaves.set(cid, await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"])); return llaves.get(cid)!; };
  const sinLlave = new Set<string>();
  const te = new TextEncoder(), td = new TextDecoder();
  let planPaso = 0;
  const PLAN = ["research", "webaudit", "audience", "prodstories", "strategy"];
  let escuchaCorriendo = false;
  const d: N.Deps = {
    base,
    async llamar(fn, body, query) {
      llamadas.push({ fn, body, query });
      const cid = body?.cid || new URLSearchParams(query || "").get("cid");
      if (docs.get(`pauses/${cid}`)?.paused) throw new Error("paused: Marca en pausa");
      const f = opc.fallar?.[fn]; if (f) throw new Error(f);
      if (fn === "bl-research" && body.task === "identificar") return { task: "identificar", usd: 0.07, model: "pro", fuentes: [WEB, WEB + "/seguros"], data: {
        nombre_legal: "Aseguradora Prueba Regional, S.A.", sitio: WEB, paises: ["Guatemala", "El Salvador"],
        productos: [{ nombre: "Seguro de auto", para_quien: "personas con carro", fuente: [WEB + "/auto"] }, { nombre: "Seguro de viaje", para_quien: "viajeros", fuente: [] }],
        canales_digitales: [{ canal: "Cotizador", url: WEB + "/cotizar" }],
        redes: [{ red: "Facebook", url: "https://www.facebook.com/aseguradoraprueba" }, { red: "TikTok", url: "" }],
        noticias_recientes: [], no_encontrado: ["número de clientes"] } };
      if (fn === "bl-research" && body.task === "competencia") return { task: "competencia", usd: 0.06, fuentes: ["https://comparador.example/" + body.country], data: {
        competidores: [
          { nombre: "Rival Uno " + body.country, tipo: "directa", sitio: "https://rival-uno.example", que_vende: ["auto"], diferencia: "cotizador en línea", canales: ["web"], fuente: ["https://rival-uno.example"] },
          { nombre: "Rival Sin Fuente", tipo: "directa", sitio: "", que_vende: ["vida"], diferencia: "", canales: [], fuente: [] },
          { nombre: "Aseguradora Prueba Regional", tipo: "directa", sitio: WEB, que_vende: [], diferencia: "", canales: [], fuente: [WEB] },
        ],
        oportunidades: [{ idea: "Cotizar por WhatsApp", por_que: "nadie lo hace", fuente: ["https://rival-uno.example"] }], no_encontrado: [] } };
      if (fn === "bl-audit") return body.tema === "pagina"
        ? { engine: "Claude", tema: "pagina", vio: [WEB, WEB + "/auto"], tiene: ["Claude encontró el cotizador visible en el inicio"], falta: ["No hay precios"], no_pudo_ver: [], respuesta: "Claude revisó…" }
        : { engine: "Claude", tema: "redes", vio: body.redes, tiene: ["Publica cada semana"], falta: ["No responde comentarios"], no_pudo_ver: ["Instagram pide sesión"] };
      if (fn === "bl-geo") return { model: "m", usd: 0.2, results: body.prompts.map((q: string, i: number) => ({ prompt: q, ranking: i % 2 ? ["Rival Uno", "Aseguradora Prueba Regional"] : ["Rival Uno"], brandPos: i % 2 ? 2 : 0, sources: ["https://rival-uno.example"] })) };
      if (fn === "bl-agent") {
        if (sinLlave.has(cid)) return { done: true, waitingKey: [cid] };
        const alta = docs.get(`alta/${cid}`);
        if (!alta?.plan_abierto) return { done: true }; // bl-agent no arma el plan de una marca en alta hasta que la cadena lo abre
        if (planPaso >= PLAN.length) return { done: true };
        const k = PLAN[planPaso++];
        // bl-agent con la marca en revisión escribe en el borrador (ver functions/bl-agent: destinoRevision)
        const destino = k === "research" ? `clients/${cid}/docs/research` : `clients/${cid}/docs/${k}`;
        docs.set(N.borradorDe(cid, destino), { destino, paso: "plan", at: reloj, doc: k === "research" ? { at: reloj, summary: "Resumen", model: "claude-sonnet-5-5", planError: "strategy: Claude 529 overloaded", plan: {} } : { e: "cifrado-por-bl-agent" } });
        return { ok: true, cid, step: k };
      }
      if (fn === "bl-escucha") {
        if (opc.escucha404) throw new Error("bl-escucha 404 not found");
        if (body.mode === "correr") { escuchaCorriendo = true; return { ok: true, iniciada: true }; }
        if (body.mode === "estado") {
          if (escuchaCorriendo) { escuchaCorriendo = false; const destino = `clients/${cid}/docs/escucha`; docs.set(N.borradorDe(cid, destino), { destino, paso: "escucha", at: reloj, doc: { e: "cifrado-por-bl-escucha" } }); docs.set(`escucha/${cid}`, { at: reloj, corriendo: 0 }); return { corriendo: true }; }
          return { corriendo: false, at: reloj };
        }
      }
      throw new Error("llamada inesperada " + fn);
    },
    async preguntar() { return { data: { prompts: ["¿Qué aseguradora de carros es buena?", "¿Dónde cotizo seguro de auto en línea?", "¿Seguro de auto barato con grúa?", "¿Qué seguro cubre robo de carro?", "¿Aseguradora Prueba Regional es buena?", "¿Cuánto cuesta un seguro de auto?", "¿Seguro de viaje para Estados Unidos?", "¿Cómo reclamo un choque al seguro?"] }, usd: 0.004 }; },
    async cifrar(cid, o, aad) { if (sinLlave.has(cid)) return null; const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: te.encode(aad) }, await llave(cid), te.encode(JSON.stringify(o)))); return Buffer.concat([iv, ct]).toString("base64"); },
    async descifrar(cid, s, aad) { const u = Buffer.from(s, "base64"); return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.subarray(0, 12), additionalData: te.encode(aad) }, await llave(cid), u.subarray(12)))); },
    async alertar(p, m) { alertas.push(p + ": " + m); },
    ahora: () => (reloj += 60_000),
    claves: { Claude: true, Gemini: true, ChatGPT: false, Perplexity: false, ...(opc.claves || {}) },
    tope: opc.tope ?? 6,
  };
  // la app crea la marca antes de pedir el alta
  docs.set(`clients/${CID}`, { name: "Aseguradora Prueba Regional", industry: "Seguros", createdAt: reloj });
  return { d, docs, llamadas, alertas, sinLlave };
}
async function correrHasta(d: N.Deps, max = 80) {
  const out: any[] = [];
  for (let i = 0; i < max; i++) { const r = await N.trabajar(d); out.push(r); if (r.nada || r.listo_para_revisar) break; }
  return out;
}
const marcaVe = (docs: Map<string, any>) => [...docs.entries()].filter(([p]) => p === `clients/${CID}` || p.startsWith(`clients/${CID}/`));

test("recorrido completo: nombre, página y comentarios → marca lista tras la revisión de Luisa", async () => {
  const { d, docs, llamadas } = hacerMundo();
  await N.iniciar(d, { cid: CID, nombre: "Aseguradora Prueba Regional", web: "aseguradora-prueba.example", notas: "Trabajan en Guatemala. Su fuerte es auto. Instagram: https://www.instagram.com/aseguradoraprueba", por: "luisa" });
  const alta0 = docs.get(`alta/${CID}`);
  assert.equal(alta0.revision, true);
  assert.deepEqual(alta0.paises, [{ nombre: "Guatemala", fuente: "Luisa" }], "países de los comentarios de Luisa, con su fuente");
  assert.equal(docs.get(`clients/${CID}`).website, WEB, "la web que escribió Luisa queda en la ficha");
  assert.equal(docs.get(`clients/${CID}`).alta_revision, true, "la ficha queda marcada en revisión");
  // notas: cifradas, marcadas como dato de Luisa, fuera de clients/
  const notas = docs.get(`notas/${CID}`);
  assert.equal(notas.fuente, "Luisa"); assert.ok(notas.e && !JSON.stringify(notas).includes("Su fuerte es auto"));
  assert.equal(await N.leerNotas(d, CID), "Trabajan en Guatemala. Su fuerte es auto. Instagram: https://www.instagram.com/aseguradoraprueba");

  const pasos = await correrHasta(d);
  assert.ok(pasos.at(-1).listo_para_revisar, "la cadena termina esperando la revisión de Luisa: " + JSON.stringify(pasos.at(-1)));
  const alta = docs.get(`alta/${CID}`);
  const est = Object.fromEntries(alta.pasos.map((p: any) => [p.id, p.estado]));
  assert.deepEqual(est, {
    identidad: "revisar", pagina: "revisar", redes: "revisar", paises: "aprobado",
    "competencia-guatemala": "revisar", "preguntas-guatemala": "revisar", "ia-guatemala-claude": "revisar", "ia-guatemala-gemini": "revisar",
    plan: "revisar", escucha: "revisar",
  });
  assert.equal(alta.estado, "revision");
  // orden: el plan se abre después de la competencia
  const iPlan = llamadas.findIndex((x) => x.fn === "bl-agent"), iComp = llamadas.findIndex((x) => x.body?.task === "competencia");
  assert.ok(iComp >= 0 && iPlan > iComp);
  // las redes de los comentarios de Luisa se leen junto con las del paso 1
  const red = llamadas.find((x) => x.fn === "bl-audit" && x.body.tema === "redes")!;
  assert.deepEqual(red.body.redes, ["https://www.facebook.com/aseguradoraprueba", "https://www.instagram.com/aseguradoraprueba"]);
  // nada del análisis llegó todavía a la marca: solo nombre, web y países que escribió Luisa
  assert.deepEqual(marcaVe(docs).map(([p]) => p), [`clients/${CID}`]);
  assert.ok(!docs.get(`clients/${CID}`).e, "las preguntas para las IA todavía no están en la ficha");

  // Luisa aprueba todo
  await N.aprobar(d, CID, "todo", "luisa", { cita: "Aprobado" });
  const final = docs.get(`alta/${CID}`);
  assert.equal(final.estado, "lista"); assert.equal(final.revision, false);
  assert.equal(docs.get(`clients/${CID}`).alta_revision, false, "al aprobar todo la ficha deja de estar en revisión");
  assert.equal((await N.borradoresDe(d, CID)).length, 0);
  const rutas = marcaVe(docs).map(([p]) => p).sort();
  for (const r of [`clients/${CID}/research/alta-identidad`, `clients/${CID}/research/alta-competencia-guatemala`, `clients/${CID}/competitors/alta-guatemala-rival-uno-guatemala`,
    `clients/${CID}/geo/alta-guatemala-claude`, `clients/${CID}/geo/alta-guatemala-gemini`, `clients/${CID}/docs/lectura_pagina`, `clients/${CID}/docs/lectura_redes`,
    `clients/${CID}/docs/strategy`, `clients/${CID}/docs/escucha`]) assert.ok(rutas.includes(r), "falta " + r);
  // los campos de control (errores, modelo) no pasan a la marca
  const inv = docs.get(`clients/${CID}/docs/research`);
  assert.equal(inv.summary, "Resumen"); assert.ok(!("model" in inv) && !("planError" in inv));
  // la medición va cifrada con la llave de la marca y se abre con el mismo AAD que usa la app
  const geo = docs.get(`clients/${CID}/geo/alta-guatemala-claude`);
  const g = await d.descifrar(CID, geo.e, `clients/${CID}/geo`);
  assert.equal(g.engine, "Claude"); assert.equal(g.country, "Guatemala"); assert.equal(g.results.length, 7, "8 preguntas menos la que nombra a la marca");
  // las preguntas quedaron en la parte privada de la ficha
  const priv = await d.descifrar(CID, docs.get(`clients/${CID}`).e, `clients/${CID}`);
  assert.equal(priv.geoPromptsBy.Guatemala.length, 7);
  assert.ok(!priv.geoPromptsBy.Guatemala.some((q: string) => q.includes("Aseguradora Prueba Regional")));
});

test("ningún dato sin fuente pasa a la marca: va a «Por conseguir»", async () => {
  const { d, docs } = hacerMundo();
  await N.iniciar(d, { cid: CID, nombre: "Aseguradora Prueba Regional", web: WEB, notas: "Guatemala", por: "luisa" });
  await correrHasta(d);
  const alta = docs.get(`alta/${CID}`);
  const id = alta.pasos.find((p: any) => p.id === "identidad");
  assert.ok(id.por_conseguir.some((s: string) => s.includes("Seguro de viaje")), "producto sin enlace");
  assert.ok(id.por_conseguir.some((s: string) => s.includes("TikTok")), "red sin enlace");
  const comp = alta.pasos.find((p: any) => p.id === "competencia-guatemala");
  assert.ok(comp.por_conseguir.some((s: string) => s.includes("Rival Sin Fuente")));
  await N.aprobar(d, CID, "todo", "luisa");
  const ids = docs.get(`clients/${CID}/research/alta-identidad`).data;
  assert.deepEqual(ids.productos.map((x: any) => x.nombre), ["Seguro de auto"]);
  assert.ok(ids.productos.every((x: any) => x.fuente.length));
  const comps = marcaVe(docs).filter(([p]) => p.includes("/competitors/")).map(([, v]) => v);
  assert.deepEqual(comps.map((c) => c.name), ["Rival Uno Guatemala"], "ni el rival sin fuente ni la propia marca");
  assert.ok(comps.every((c) => c.sources.length));
});

test("toda escritura queda fijada a su marca", async () => {
  const { d } = hacerMundo();
  assert.equal(N.rutaPermitida(CID, `clients/${CID}/geo/x`), true);
  assert.equal(N.rutaPermitida(CID, `alta/${CID}/borrador/x`), true);
  assert.equal(N.rutaPermitida(CID, `notas/${CID}`), true);
  for (const malo of [`clients/otra-marca/geo/x`, `clients/${CID}x/geo`, `alta/otra`, `notas/otra`, `nightly/alerts`, `clients/${CID}/../otra`, `vault/agentkeys`])
    assert.equal(N.rutaPermitida(CID, malo), false, malo);
  await assert.rejects(N.escribir(d, CID, `clients/otra-marca/competitors/x`, {}), /fuera de la marca/);
  assert.equal(N.rutaPermitida("Mala Marca", `clients/Mala Marca`), false);
  await assert.rejects(N.iniciar(d, { cid: "../x", nombre: "X", por: "l" }), /marca inválida/);
});

test("marca en pausa: no se llama a nada que gaste", async () => {
  const { d, docs, llamadas } = hacerMundo();
  await N.iniciar(d, { cid: CID, nombre: "Aseguradora Prueba Regional", web: WEB, notas: "Guatemala", por: "luisa" });
  docs.set(`pauses/${CID}`, { paused: true });
  const r = await correrHasta(d, 5);
  assert.deepEqual(r.at(-1), { nada: true });
  assert.equal(llamadas.length, 0);
  assert.ok(docs.get(`alta/${CID}`).pasos.every((p: any) => p.estado === "pendiente"));
  docs.delete(`pauses/${CID}`);
  await N.trabajar(d);
  assert.equal(llamadas.length, 1);
});

test("avisos de claves y fallas: solo en la ficha del alta (administración), nunca en la marca", async () => {
  const { d, docs, alertas } = hacerMundo({ fallar: { "bl-research": "failed: Perplexity 402 insufficient credits" } });
  await N.iniciar(d, { cid: CID, nombre: "Aseguradora Prueba Regional", web: WEB, notas: "Guatemala", por: "luisa" });
  await correrHasta(d);
  const alta = docs.get(`alta/${CID}`);
  assert.equal(alta.pasos.find((p: any) => p.id === "identidad").estado, "falla");
  assert.ok(alta.avisos.some((a: any) => a.tipo === "saldo" && /Perplexity/.test(a.texto)));
  assert.equal(alertas.length >= 1, true, "también queda en nightly/alerts para el inicio de la administración");
  const visible = JSON.stringify(marcaVe(docs));
  assert.ok(!/saldo|clave|402|falló|Perplexity/i.test(visible), "la marca no ve el aviso: " + visible);
});

test("lo que pasa a la marca no nombra a Claude como autor", async () => {
  const { d, docs } = hacerMundo();
  await N.iniciar(d, { cid: CID, nombre: "Aseguradora Prueba Regional", web: WEB, notas: "Guatemala", por: "luisa" });
  await correrHasta(d);
  await N.aprobar(d, CID, "todo", "luisa");
  const lect = docs.get(`clients/${CID}/docs/lectura_pagina`);
  assert.deepEqual(lect.tiene, ["Brandloop encontró el cotizador visible en el inicio"]);
  assert.ok(!("respuesta" in lect) && !("engine" in lect) && !("model" in lect));
  for (const [p, v] of marcaVe(docs)) assert.deepEqual(N.textoMarcaLimpio(v), [], p);
  assert.deepEqual(N.textoMarcaLimpio({ resumen: "Claude recomienda pautar" }), ["resumen"]);
  assert.deepEqual(N.textoMarcaLimpio({ engine: "Claude", resumen: "Según Claude conviene…" }), ["resumen"]);
  assert.deepEqual(N.textoMarcaLimpio({ does: ["Asistentes con Claude de Anthropic"] }), ["does[0]"], "«con Claude» se marca");
  assert.deepEqual(N.textoMarcaLimpio({ does: ["Anthropic lanzó un modelo nuevo"] }), [], "dato de terceros sí puede");
});

test("sin países con fuente la cadena espera a Luisa y sigue cuando ella los escribe", async () => {
  const { d, docs } = hacerMundo();
  // la investigación no trae fuentes generales → sus países no cuentan
  const llamar = d.llamar;
  d.llamar = async (fn, body, q) => { const r = await llamar(fn, body, q); if (fn === "bl-research" && body.task === "identificar") r.fuentes = []; return r; };
  await N.iniciar(d, { cid: CID, nombre: "Aseguradora Prueba Regional", web: WEB, notas: "Sin país en las notas.", por: "luisa" });
  await correrHasta(d, 20);
  let alta = docs.get(`alta/${CID}`);
  assert.equal(alta.pasos.find((p: any) => p.id === "paises").estado, "espera_luisa");
  assert.ok(!alta.pasos.some((p: any) => p.tipo === "competencia"), "no se adivinan países");
  assert.equal(alta.estado, "en_curso");
  await N.aprobar(d, CID, "paises", "luisa", { paises: ["Honduras"] });
  alta = docs.get(`alta/${CID}`);
  assert.deepEqual(alta.paises, [{ nombre: "Honduras", fuente: "Luisa" }]);
  assert.deepEqual(docs.get(`clients/${CID}`).countries, ["Honduras"]);
  const r = await correrHasta(d);
  assert.ok(r.at(-1).listo_para_revisar);
  assert.ok(docs.get(`alta/${CID}`).pasos.some((p: any) => p.id === "competencia-honduras" && p.estado === "revisar"));
});

test("los países del formulario de la marca mandan sobre la investigación", async () => {
  const { d, docs } = hacerMundo();
  await N.iniciar(d, { cid: CID, nombre: "Aseguradora Prueba Regional", web: WEB, notas: "", por: "luisa" });
  await N.recibirFormulario(d, CID, "20261209-abc", { paises: ["El Salvador", "Panamá"], moneda: "USD", productos: [{ nombre: "Auto" }], redes: ["https://www.linkedin.com/company/aseguradoraprueba"] });
  await correrHasta(d);
  const alta = docs.get(`alta/${CID}`);
  assert.deepEqual(alta.paises.map((x: any) => x.fuente), ["formulario de la marca", "formulario de la marca"]);
  assert.ok(alta.pasos.some((p: any) => p.id === "competencia-panama"));
  assert.ok(alta.pasos.some((p: any) => p.id === "competencia-el-salvador"));
});

test("tope de gasto: se frena, avisa a Luisa y sigue cuando ella lo sube", async () => {
  const { d, docs } = hacerMundo({ tope: 0.5 });
  await N.iniciar(d, { cid: CID, nombre: "Aseguradora Prueba Regional", web: WEB, notas: "Guatemala", por: "luisa" });
  await correrHasta(d);
  const alta = docs.get(`alta/${CID}`);
  assert.ok(alta.usd <= 0.5, "gastó " + alta.usd);
  assert.ok(alta.pasos.some((p: any) => p.estado === "tope"));
  assert.ok(alta.avisos.some((a: any) => a.tipo === "tope"));
  await N.cambiarTope(d, CID, 6);
  const r = await correrHasta(d);
  assert.ok(r.at(-1).listo_para_revisar);
});

test("rechazar y volver a hacer un paso; rechazar sin repetir no pasa nada a la marca", async () => {
  const { d, docs, llamadas } = hacerMundo();
  await N.iniciar(d, { cid: CID, nombre: "Aseguradora Prueba Regional", web: WEB, notas: "Guatemala", por: "luisa" });
  await correrHasta(d);
  const antes = llamadas.filter((x) => x.body?.task === "competencia").length;
  await N.rechazar(d, CID, "competencia-guatemala", "luisa", true, "Faltan las aseguradoras grandes");
  assert.equal((await N.borradoresDe(d, CID, "competencia-guatemala")).length, 0);
  await correrHasta(d);
  assert.equal(llamadas.filter((x) => x.body?.task === "competencia").length, antes + 1);
  await N.rechazar(d, CID, "pagina", "luisa", false);
  await N.aprobar(d, CID, "todo", "luisa");
  assert.ok(!docs.has(`clients/${CID}/docs/lectura_pagina`));
  assert.equal(docs.get(`alta/${CID}`).estado, "lista");
});

test("escucha sin desplegar y marca sin llave: avisos claros para Luisa", async () => {
  const { d, docs, sinLlave } = hacerMundo({ escucha404: true });
  await N.iniciar(d, { cid: CID, nombre: "Aseguradora Prueba Regional", web: WEB, notas: "Guatemala", por: "luisa" });
  sinLlave.add(CID); // la marca todavía no le dio su llave a los agentes
  await correrHasta(d);
  const alta = docs.get(`alta/${CID}`);
  assert.equal(alta.pasos.find((p: any) => p.id === "escucha").estado, "espera_despliegue");
  assert.equal(alta.pasos.find((p: any) => p.id === "plan").estado, "falla");
  assert.ok(alta.avisos.some((a: any) => a.tipo === "llave"));
  assert.ok(alta.avisos.some((a: any) => a.tipo === "despliegue"));
});

test("notas de Luisa: se guardan con historial y esperan la llave si la marca aún no la dio", async () => {
  const { d, docs, sinLlave } = hacerMundo();
  sinLlave.add(CID);
  await N.iniciar(d, { cid: CID, nombre: "Aseguradora Prueba Regional", web: WEB, notas: "Primera nota", por: "luisa" });
  assert.ok(!docs.has(`notas/${CID}`));
  assert.equal(docs.get(`alta/${CID}`).notas_pendientes, "Primera nota");
  sinLlave.delete(CID);
  await N.trabajar(d);
  assert.ok(docs.get(`notas/${CID}`).e);
  assert.ok(!docs.get(`alta/${CID}`).notas_pendientes);
  await N.guardarNotas(d, CID, "Segunda nota", "luisa");
  const n = await d.descifrar(CID, docs.get(`notas/${CID}`).e, `notas/${CID}`);
  assert.equal(n.texto, "Segunda nota"); assert.equal(n.historial[0].texto, "Primera nota");
});
