// Pruebas del núcleo de «Conexiones» (functions/bl-conexiones/nucleo.ts): estados y quién ve qué.
// Marca de prueba: «Ferretería Prueba» (cid prueba-conex), que no es cliente. Correr: node --test pruebas/conexiones.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { armarEstado, armarPersonas, stateOf, SOON } from "../functions/bl-conexiones/nucleo.ts";

const NOW = Date.UTC(2026, 11, 14, 18, 0, 0);
const DAY = 86400e3;
const listo = () => true, nada = () => false;
const admin = { role: "admin", uname: "luisa" }, duena = { role: "member", uname: "ferre" }, otra = { role: "member", uname: "colega" };
const item = (xs: any[], k: string) => xs.find((x) => x.key === k);

const social = {
  meta: { user: "x", by: "ferre", at: NOW - 5 * DAY, page: null, pages: [{ id: "p1", name: "Ferretería Prueba", token: "t", ig: "ig1", igUser: "ferreprueba" }, { id: "p2", name: "Otra página", token: "t2", ig: null }] },
  ads: { user: "y", by: "luisa", at: NOW - DAY, account: "a1", exp: NOW + 40 * DAY, accounts: [{ id: "a1", name: "Ferre Ads", currency: "GTQ" }, { id: "a9", name: "Cuenta de otra marca", currency: "USD" }] },
};

test("estados básicos", () => {
  assert.equal(stateOf(false, false, null, false, NOW), "sin_conectar");
  assert.equal(stateOf(true, false, null, false, NOW), "falta_elegir");
  assert.equal(stateOf(true, true, NOW + SOON - 1, false, NOW), "por_vencer");
  assert.equal(stateOf(true, true, NOW - 1, false, NOW), "reconectar");
  assert.equal(stateOf(true, true, null, true, NOW), "reconectar");
  assert.equal(stateOf(true, true, NOW + 30 * DAY, false, NOW), "conectada");
});

test("la dueña que conectó Meta ve sus páginas para elegir; Instagram espera a la página", () => {
  const xs = armarEstado(social, {}, duena, listo, nada, NOW);
  const fb = item(xs, "facebook");
  assert.equal(fb.state, "falta_elegir");
  assert.deepEqual(fb.options.map((o: any) => o.id), ["p1", "p2"]);
  assert.equal(item(xs, "instagram").state, "falta_elegir");
});

test("otra persona de la marca no ve la lista de cuentas de quien autorizó", () => {
  const xs = armarEstado(social, {}, otra, listo, nada, NOW);
  assert.deepEqual(item(xs, "facebook").options, []);
  assert.deepEqual(item(xs, "metaads").options, []);
});

test("la cuenta de anuncios elegida es la única que ve la marca; la directora ve todas", () => {
  const xs = armarEstado(social, {}, duena, listo, nada, NOW);
  const ads = item(xs, "metaads");
  assert.equal(ads.state, "conectada");
  assert.equal(ads.account.name, "Ferre Ads");
  assert.deepEqual(ads.options, []); // la autorizó la directora: la dueña no ve las cuentas de otras marcas
  const xa = armarEstado(social, {}, admin, listo, nada, NOW);
  assert.equal(item(xa, "metaads").options.length, 2);
});

test("Instagram queda conectado cuando la página elegida lo tiene", () => {
  const s = { ...social, meta: { ...social.meta, page: "p1" } };
  const xs = armarEstado(s, {}, duena, listo, nada, NOW);
  assert.equal(item(xs, "facebook").state, "conectada");
  assert.equal(item(xs, "instagram").state, "conectada");
  assert.equal(item(xs, "instagram").account.name, "@ferreprueba");
  const s2 = { ...social, meta: { ...social.meta, page: "p2" } };
  assert.equal(item(armarEstado(s2, {}, duena, listo, nada, NOW), "instagram").state, "sin_conectar");
});

test("sin app registrada: «pronto»; el motivo solo lo ve la directora", () => {
  const xs = armarEstado({}, {}, duena, nada, nada, NOW);
  for (const k of ["linkedin", "tiktok", "youtube", "analytics", "whatsapp"]) {
    assert.equal(item(xs, k).state, "pronto", k);
    assert.equal(item(xs, k).setup, "Próximamente", k);
  }
  const xa = armarEstado({}, {}, admin, nada, nada, NOW);
  assert.match(item(xa, "linkedin").setup, /LinkedIn/);
});

test("LinkedIn conectado: vencimiento, elegir y aviso de reconexión", () => {
  const conn = { linkedin: { tok: "sellado", by: "ferre", at: NOW, account: null, exp: NOW + 60 * DAY, accounts: [{ id: "123", name: "Ferretería Prueba" }] } };
  const xs = armarEstado({}, conn, duena, listo, listo, NOW);
  const li = item(xs, "linkedin");
  assert.equal(li.state, "falta_elegir");
  assert.equal(li.options.length, 1);
  assert.equal(JSON.stringify(li).includes("sellado"), false, "el permiso nunca sale");
  const c2 = { linkedin: { ...conn.linkedin, account: "123", exp: NOW + 3 * DAY } };
  assert.equal(item(armarEstado({}, c2, duena, listo, listo, NOW), "linkedin").state, "por_vencer");
  const c3 = { linkedin: { ...conn.linkedin, account: "123", bad: true } };
  assert.equal(item(armarEstado({}, c3, duena, listo, listo, NOW), "linkedin").state, "reconectar");
});

test("ningún permiso de Meta sale en el estado", () => {
  const xa = armarEstado(social, {}, admin, listo, listo, NOW);
  const txt = JSON.stringify(xa);
  assert.equal(txt.includes('"token"'), false);
  assert.equal(txt.includes('"user"'), false);
});

test("LinkedIn personal: una conexión por persona, aviso a los 10 días y nada de permisos", () => {
  const conn = { personas: { ceo1: { tok: "sellado", label: "Directora general", name: "Ana Prueba", at: NOW - 50 * DAY, by: "enlace:luisa", exp: NOW + 5 * DAY }, cto1: { tok: "sellado2", label: "CTO", name: "Beto Prueba", at: NOW, exp: NOW + 60 * DAY } } };
  const ps = armarPersonas(conn, duena, true, NOW);
  assert.equal(ps.length, 2);
  assert.equal(ps.find((p) => p.pid === "ceo1")!.state, "por_vencer");
  assert.equal(ps.find((p) => p.pid === "cto1")!.state, "conectada");
  assert.equal(ps.find((p) => p.pid === "cto1")!.account!.name, "Beto Prueba");
  assert.equal(JSON.stringify(ps).includes("sellado"), false);
  const vencido = armarPersonas({ personas: { x: { exp: NOW - 1 } } }, duena, true, NOW);
  assert.equal(vencido[0].state, "reconectar");
});
