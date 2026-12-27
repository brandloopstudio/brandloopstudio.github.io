// Pruebas del reparto de pauta (functions/bl-ads): el tope nunca se pasa, mover no sube el total y nada se toca sin permiso.
// Todo con campañas inventadas y un Meta de mentira. Correr: node --experimental-strip-types --test pruebas/pauta.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { comparar, comprometido, decidir, enPasado, entre, finDeMes, mas, peorCaso, porAzar, R, type Dia, type Unidad } from "../functions/bl-ads/reparto.ts";

const $ = (n: number) => "Q" + (n / 100).toLocaleString("en-US", { maximumFractionDigits: 2 });
const HOY = "2026-12-14"; // lunes
export const dias = (hoy: string, n: number, gasto: number, res: (i: number) => number, clics = 40, imp = 2000): Dia[] => Array.from({ length: n }, (_, i) => ({ f: mas(hoy, i - n), gasto, imp, clics, res: res(i) }));
export const U = (id: string, x: Partial<Unidad> = {}): Unidad => ({ id, nivel: "campaña", nombre: id, camp: id, campId: id, activa: true, diario: 5000, total: null, restante: null, inicio: null, fin: null, tipo: "lead", compartido: false, calendario: false, aprendiendo: false, dias: [], frec7: null, desde: null, maxHoy: null, movida: null, ...x });
const E = (us: Unidad[], x = {}) => ({ tope: 300000, gastado: 50000, hoy: HOY, minDiario: 800, unidades: us, dinero: $, ...x });
const mala = () => U("Formulario A", { dias: dias(HOY, 21, 5000, (i) => (i < 14 ? 1 : 0)) }), buena = () => U("Formulario B", { dias: dias(HOY, 21, 5000, () => 2) });

test("fechas: fin de mes, febrero y año nuevo", () => { assert.equal(finDeMes("2028-02-03"), "2028-02-29"); assert.equal(finDeMes("2026-12-31"), "2026-12-31"); assert.equal(entre("2026-12-31", mas("2026-12-31", 1)), 1); });

test("lo comprometido usa el peor caso de Meta: 175 % al día y 7 veces por semana", () => {
  // lunes 14 a sábado 19 = 6 días (tope semanal 7), domingo 20 a sábado 26 = 7, domingo 27 a jueves 31 = 5 días (tope semanal 7)
  assert.equal(peorCaso(U("a"), HOY), 5000 * 21);
  assert.equal(peorCaso(U("a"), "2026-12-31"), 8750); // el último día puede gastar 175 %
  assert.equal(peorCaso(U("a", { compartido: true }), "2026-12-31"), 10500); // 210 % con presupuesto compartido
  assert.equal(peorCaso(U("a", { activa: false }), HOY), 0);
  assert.equal(peorCaso(U("a", { diario: null, total: 90000, restante: 41000 }), HOY), 41000);
  assert.equal(peorCaso(U("a", { diario: null }), HOY), null);
  assert.equal(peorCaso(U("a", { calendario: true }), HOY), null);
  assert.equal(peorCaso(U("a", { fin: "2026-12-14" }), HOY), 8750);
  assert.equal(peorCaso(U("a", { inicio: "2027-01-02" }), HOY), 0);
});

test("bajar hoy no quita lo que Meta todavía puede gastar hoy con el presupuesto anterior", () => { assert.equal(peorCaso(U("a", { diario: 1000, maxHoy: 5000 }), "2026-12-31"), 8750); });

test("la que dejó de traer se para, la otra recibe hasta 20 % y lo demás no se gasta", () => {
  const p = decidir(E([mala(), buena()])); assert.equal(p.tipo, "mover"); assert.equal(p.pideSi, undefined); assert.equal(p.de, "Formulario A"); assert.equal(p.a, "Formulario B");
  const [d, r] = p.ajustes; assert.equal(d.pausar, true); assert.equal(r.despues! - r.antes!, 1000); assert.equal(p.monto, 1000); assert.equal(p.guarda, 4000);
  assert.match(p.paso, /ya no está generando leads: gastó Q350 en 7 días/); assert.match(p.porque, /trajo 28 leads a Q25 cada uno/); assert.match(p.hace, /^Parar «Formulario A» y pasarle Q10 al día/); assert.match(p.hecho!, /^Se paró «Formulario A»/);
  assert.ok(p.comprometidoDespues <= p.queda!);
  const q = decidir(E([{ ...mala(), activa: false }, buena()], { guardado: { lead: { monto: 4000, de: "Formulario A" } } })); assert.equal(q.tipo, "mover"); assert.equal(q.ajustes.length, 1); assert.equal(q.monto, 1000); assert.equal(q.guarda, 3000);
  assert.equal(decidir(E([mala(), buena()], { quietas: ["Formulario A"] })).tipo, "nada"); // la volvieron a encender hace poco
  const tres = decidir(E([mala(), { ...mala(), id: "C", nombre: "C", dias: mala().dias.map((x, i) => ({ ...x, clics: 40, res: i < 12 ? 1 : 0 })) }, buena()], { tope: 900000 })); assert.equal(tres.ajustes.filter((x) => x.pausar).length, 2); assert.match(tres.paso, /ya no están generando leads/);
});

test("nunca compara cosas distintas ni decide con pocos datos", () => {
  assert.equal(decidir(E([mala(), { ...buena(), tipo: "mensaje" }])).tipo, "parar");
  assert.equal(decidir(E([{ ...mala(), tipo: "otro" }, buena()])).tipo, "nada"); // una de alcance no se juzga por leads
  assert.equal(decidir(E([U("a", { dias: dias(HOY, 14, 300, () => 0) }), buena()])).tipo, "nada"); // gastó muy poco para juzgarla
  assert.equal(decidir(E([mala(), U("b", { dias: dias(HOY, 14, 5000, (i) => (i === 13 ? 2 : 0)) })])).tipo, "parar"); // 2 leads no alcanzan para recibir
  assert.equal(decidir(E([U("a", { dias: dias(HOY, 13, 5000, () => 0) })])).tipo, "nada"); assert.equal(decidir(E([U("a", { dias: dias(HOY, 14, 5000, () => 0) })])).tipo, "parar"); // nunca trajo: se le dan 14 días
  assert.equal(decidir(E([U("a", { dias: dias(HOY, 14, 5000, () => 2) }), buena()])).tipo, "nada");
  assert.ok(porAzar(4, 1000, 6, 1000) > 0.3); assert.ok(porAzar(0, 1000, 10, 1000) < 0.01);
});

test("una sola que dejó de traer se para; si la otra hoy no puede recibir, su dinero espera", () => {
  const p = decidir(E([mala()])); assert.equal(p.tipo, "parar"); assert.ok(p.ajustes[0].pausar); assert.equal(p.comprometidoDespues, 0); assert.match(p.hace, /solo con tu sí/); assert.match(p.porque, /única/);
  const q = decidir(E([mala(), { ...buena(), movida: mas(HOY, -1) }])); assert.equal(q.tipo, "parar"); assert.equal(q.a, "Formulario B"); assert.equal(q.guarda, 5000); assert.match(q.hace, /no se gastan hasta que «Formulario B» los pueda recibir/);
  assert.equal(decidir(E([buena()])).tipo, "nada");
});

test("la pantalla y el agente dicen lo mismo: usan la misma comparación", () => {
  const a = mala(), b = buena(), c = comparar(a, b, mas(HOY, -14), mas(HOY, -1), $), p = decidir(E([a, b]));
  assert.equal(c.estado, "una"); assert.equal(c.gana, "b"); assert.equal(c.ea.k, "seco"); assert.equal(c.ea.desde, mas(HOY, -8)); assert.equal(c.eb.k, "genera"); assert.equal(p.paso, c.paso); assert.ok(p.porque.includes(c.prueba));
  assert.equal(comparar(b, a, mas(HOY, -14), mas(HOY, -1), $).gana, "a"); // el orden no cambia al ganador
  assert.equal(comparar(a, { ...b, tipo: "mensaje" }, mas(HOY, -14), mas(HOY, -1), $).estado, "distinto");
  const nuevo = U("n", { dias: dias(HOY, 4, 1500, () => 1) }), e = comparar(nuevo, b, mas(HOY, -14), mas(HOY, -1), $); assert.equal(e.estado, "pronto"); assert.equal(e.falta[0].txt, "4 de 7 días");
  assert.equal(comparar(U("x", { dias: dias(HOY, 14, 5000, () => 2) }), b, mas(HOY, -14), mas(HOY, -1), $).estado, "ambas");
  const cmp = (x: Unidad, y: Unidad) => comparar(x, y, mas(HOY, -14), mas(HOY, -1), $), barata = U("barata", { dias: dias(HOY, 21, 5000, () => 3) }), doble = U("doble", { dias: dias(HOY, 21, 5000, (i) => i % 2) }), poco = U("poco", { dias: dias(HOY, 21, 5000, () => 2) });
  assert.equal(cmp(barata, poco).mejor, null); assert.equal(cmp(barata, doble).estado, "ambas"); assert.equal(cmp(barata, doble).mejor, "a"); assert.equal(cmp(barata, doble).gana, null); // generar las dos nunca da una ganadora
  const cansada = (id: string, n: number) => U(id, { dias: dias(HOY, 21, 5000, (i) => (i < n ? 1 : 0)).map((d, i) => ({ ...d, clics: i < 14 ? 40 : 15 })) });
  assert.equal(cmp(cansada("m1", 14), cansada("m2", 14)).estado, "ninguna"); assert.equal(cmp(U("m1", { dias: mala().dias }), U("m2", { dias: mala().dias })).estado, "duda"); // las dos en cero el mismo día y con los mismos clics: se revisa el registro
  const pa = cmp({ ...mala(), activa: false, parada: mas(HOY, -1) } as any, buena()); assert.equal(pa.estado, "una"); assert.equal(pa.gana, "b"); assert.equal(pa.ea.parada, mas(HOY, -1)); // ya parada, se sigue contando qué pasó
  const w = cmp(mala(), nuevo); assert.equal(w.estado, "una"); assert.equal(w.gana, null); assert.match(w.accion, /muy nueva/); // dejó de generar, pero la otra aún no puede recibir
});

test("descansa 3 días entre cambios de la misma campaña y no toca la que está en aprendizaje", () => {
  assert.notEqual(decidir(E([mala(), { ...buena(), movida: mas(HOY, -2) }])).tipo, "mover");
  assert.equal(decidir(E([mala(), { ...buena(), movida: mas(HOY, -3) }])).tipo, "mover");
  assert.notEqual(decidir(E([mala(), { ...buena(), aprendiendo: true }])).tipo, "mover");
});

test("respeta el mínimo de Meta y no baja de 110 % de lo gastado hoy", () => {
  const d = mala(); d.dias.push({ f: HOY, gasto: 4300, imp: 1, clics: 0, res: 0 });
  const cara = () => U("cara", { dias: dias(HOY, 21, 5000, (i) => i % 2) }), barata = () => U("barata", { dias: dias(HOY, 21, 5000, () => 3) }), c = cara(); c.dias.push(d.dias.at(-1)!);
  const p = decidir(E([c, barata()])); assert.ok(p.tipo !== "mover" || p.ajustes[0].despues! >= 4730);
  const s = decidir(E([cara(), barata()])); assert.equal(s.tipo, "mover"); assert.equal(s.pideSi, true); assert.ok(!s.ajustes.some((a) => a.pausar)); // las dos generan: solo se sugiere, y no se para ninguna
  assert.notEqual(decidir(E([{ ...cara(), diario: 800 }, barata()])).tipo, "mover");
});

test("al llegar al tope pausa todo, y a un centavo del tope ya no deja gastar", () => {
  for (const g of [300000, 300001, 999999]) { const p = decidir(E([mala(), buena()], { gastado: g })); assert.equal(p.tipo, "pausar_tope"); assert.ok(p.ajustes.every((a) => a.pausar)); }
  const p = decidir(E([mala(), buena()], { gastado: 299999 })); assert.equal(p.tipo, "bajar"); assert.ok(p.ajustes.every((a) => a.pausar)); assert.equal(p.comprometidoDespues, 0);
});

test("si los presupuestos puestos podrían pasarse, primero baja el ritmo", () => {
  const p = decidir(E([mala(), buena()], { gastado: 200000 })); assert.equal(p.tipo, "bajar"); assert.ok(p.comprometidoDespues <= p.queda!); assert.ok(p.ajustes.every((a) => a.pausar || a.despues! < a.antes!));
});

test("con presupuestos totales o subidas programadas que no se pueden asegurar, no mueve: avisa", () => {
  assert.equal(decidir(E([U("t", { diario: null, total: 400000, restante: 250000 }), buena()])).tipo, "revisar");
  assert.equal(decidir(E([{ ...mala(), calendario: true }, buena()])).tipo, "revisar");
});

test("números incompletos no provocan nada", () => { assert.equal(decidir(E([mala(), buena()], { gastado: NaN })).tipo, "nada"); assert.equal(decidir(E([])).tipo, "nada"); });

/* La prueba que importa: cientos de meses con un Meta que gasta SIEMPRE lo máximo que sus reglas le permiten. */
test("en 600 meses inventados, con Meta gastando el máximo cada día, nunca se pasa del tope", () => {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const ent = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
  let movidos = 0, bajados = 0, usado = 0, meses = 0, parados = 0;
  for (let c = 0; c < 600; c++) {
    const mes = `2027-${String(ent(1, 12)).padStart(2, "0")}-01`, fin = finDeMes(mes), n = ent(1, 5), codicia = c % 3 ? 1 : 0.5 + rnd() / 2;
    const tope = ent(30000, 900000), ini = mas(mes, c % 4 ? 0 : ent(0, 20));
    let us = Array.from({ length: n }, (_, i) => { const b = ent(1000, Math.max(1500, Math.round(tope / 12))), q = rnd() < 0.35 ? rnd() * 0.5 : rnd() * 3; return { ...U("c" + i, { diario: b, compartido: rnd() < 0.15, dias: dias(ini, 21, Math.round(b * 0.9), () => Math.floor(q + rnd())), tipo: rnd() < 0.8 ? "lead" as const : "mensaje" as const }), q }; });
    let gastado = 0; const guardado: Record<string, { monto: number; de: string }> = {}, sem = new Map(us.map((u) => [u.id, { tope: Infinity, van: 0 }]));
    for (let hoy = ini; hoy <= fin; hoy = mas(hoy, 1)) {
      const dom = new Date(hoy + "T00:00:00Z").getUTCDay() === 0;
      for (const u of us) { if (dom || hoy === ini) sem.set(u.id, { tope: (u.compartido ? 1.2 : 1) * 7 * u.diario!, van: 0 }); u.maxHoy = u.diario; }
      // el agente corre después de que Meta ya gastó una parte del día
      const antes = new Map<string, number>(), k = (u: Unidad) => (u.compartido ? 1.2 : 1);
      const gasta = (u: any, hastaDia: number) => { const w = sem.get(u.id)!, ya = antes.get(u.id) || 0; const g = Math.max(0, Math.floor(Math.min(hastaDia - ya, w.tope - w.van))); if (!u.activa || !g) return; w.van += g; gastado += g; antes.set(u.id, ya + g); const d = u.dias.find((x: Dia) => x.f === hoy); if (d) d.gasto += g; else u.dias.push({ f: hoy, gasto: g, imp: 2000, clics: 40, res: Math.floor(u.q + rnd()) }); };
      const parte = rnd(); for (const u of us) gasta(u, parte * R.picoDia * k(u) * u.diario!);
      if (gastado <= tope) {
        const p = decidir({ tope, gastado, hoy, minDiario: 800, unidades: us, dinero: $, guardado }), previo = us.reduce((t, u) => t + (u.activa ? u.diario! : 0), 0) + Object.values(guardado).reduce((t, x) => t + x.monto, 0);
        if (p.tipo === "mover") { movidos++; const a = p.ajustes.reduce((t, x) => t + x.antes!, 0), b = p.ajustes.reduce((t, x) => t + (x.despues ?? 0), 0); if (p.pideSi) assert.equal(a, b); }
        if (p.tipo === "parar") parados++;
        if (p.guarda != null && !p.pideSi) guardado[p.res!] = { monto: p.guarda, de: "x" };
        if (p.tipo === "bajar") bajados++;
        for (const a of p.ajustes) { const u = us.find((x) => x.id === a.id)!; if (a.pausar) u.activa = false; else { u.maxHoy = Math.max(u.maxHoy!, a.despues!); u.diario = a.despues; u.desde = hoy; if (p.tipo === "mover") u.movida = hoy; const sab = 6 - new Date(hoy + "T00:00:00Z").getUTCDay(); sem.set(u.id, { tope: (sab + 1 + 0.25) * k(u) * Math.max(u.maxHoy!, 0) , van: 0 }); } }
        if (p.tipo === "mover" || p.tipo === "parar") assert.ok(us.reduce((t, u) => t + (u.activa ? u.diario! : 0), 0) + Object.values(guardado).reduce((t, x) => t + x.monto, 0) <= previo); // lo que gastan más lo apartado nunca crece
        const cp = comprometido(us, hoy)!; assert.ok(gastado + cp <= tope || us.every((u) => !u.activa) , `mes ${mes} día ${hoy}: ${gastado}+${cp} > ${tope}`);
      }
      for (const u of us) gasta(u, codicia * R.picoDia * k(u) * u.maxHoy!);
      assert.ok(gastado <= tope, `mes ${mes} día ${hoy}: gastó ${gastado} de ${tope}`);
    }
    if (gastado <= tope) { meses++; usado += gastado / tope; }
  }
  assert.ok(movidos > 50 && bajados > 100, `movidos ${movidos}, bajados ${bajados}`); console.log(`  ${meses} meses sin pasarse · ${movidos} traspasos · ${parados} paradas · ${bajados} recortes · uso promedio del tope ${Math.round(usado / meses * 100)} %`);
});
