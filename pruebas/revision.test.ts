// Pruebas de la capa de revisión compartida (functions/_shared/revision.ts) que usan bl-agent y bl-escucha.
// Correr: node --test pruebas/revision.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { crearRevision, borradorDe } from "../functions/_shared/revision.ts";
import * as N from "../functions/bl-alta/nucleo.ts";

function base(inicial: Record<string, any>) {
  const docs = new Map(Object.entries(inicial));
  const parentOf = (p: string) => p.split("/").slice(0, -1).join("/");
  return { docs, raw: { async get(p: string) { return docs.get(p) ?? null; }, async put(p: string, d: any) { docs.set(p, d); }, async list(pa: string) { return [...docs.entries()].filter(([p]) => parentOf(p) === pa).map(([path, data]) => ({ path, data })); } } };
}

test("marca en revisión: lo que escribe el agente va al borrador; las lecturas lo ven", async () => {
  const { docs, raw } = base({ "alta/nueva": { revision: true, plan_abierto: true }, "clients/nueva": { name: "Nueva", countries: ["Guatemala"] }, "clients/nueva/competitors/k1": { name: "Real" } });
  const R = crearRevision(raw, "plan");
  await R.put("clients/nueva/docs/strategy", { e: "x" });
  await R.put("clients/nueva/competitors/k2", { name: "Nuevo" });
  await R.merge("clients/nueva", { trendTags: { es: ["#a"] } });
  assert.ok(!docs.has("clients/nueva/docs/strategy"));
  assert.deepEqual(docs.get("alta/nueva/borrador/docs~strategy").destino, "clients/nueva/docs/strategy");
  assert.deepEqual(docs.get("clients/nueva"), { name: "Nueva", countries: ["Guatemala"] }, "la ficha real no cambia");
  assert.deepEqual(docs.get("alta/nueva/borrador/_marca~plan").parche, { trendTags: { es: ["#a"] } });
  assert.deepEqual(await R.getDoc("clients/nueva/docs/strategy"), { e: "x" });
  assert.deepEqual((await R.getDoc("clients/nueva")).trendTags, { es: ["#a"] });
  assert.deepEqual((await R.listCol("clients/nueva/competitors")).map((x: any) => x.name).sort(), ["Nuevo", "Real"]);
  assert.equal(await R.hasRow("clients/nueva/docs/strategy"), true);
  await assert.rejects(R.put("clients/nueva", {}), /merge/);
  // el nombre del borrador es el mismo que usa bl-alta para aprobarlo
  assert.equal(borradorDe("clients/nueva/docs/strategy", "plan"), N.borradorDe("nueva", "clients/nueva/docs/strategy", "plan"));
  assert.equal(borradorDe("clients/nueva", "plan"), N.borradorDe("nueva", "clients/nueva", "plan"));
});

test("marca sin alta o ya aprobada: se escribe directo, como siempre", async () => {
  const { docs, raw } = base({ "alta/vieja": { revision: false }, "clients/vieja": { name: "Vieja" } });
  const R = crearRevision(raw, "plan");
  await R.put("clients/vieja/docs/strategy", { e: "y" });
  await R.put("clients/otra/docs/strategy", { e: "z" });
  await R.merge("clients/vieja", { trendTags: 1 });
  assert.deepEqual(docs.get("clients/vieja/docs/strategy"), { e: "y" });
  assert.deepEqual(docs.get("clients/otra/docs/strategy"), { e: "z" });
  assert.equal(docs.get("clients/vieja").trendTags, 1);
  assert.equal([...docs.keys()].filter((k) => k.includes("borrador")).length, 0);
});

test("una marca en revisión no ve ni recibe nada de otra marca", async () => {
  const { docs, raw } = base({ "alta/a": { revision: true }, "alta/b": { revision: true } });
  const R = crearRevision(raw, "plan");
  await R.put("clients/a/docs/x", { v: 1 });
  await R.put("clients/b/docs/x", { v: 2 });
  assert.deepEqual(docs.get("alta/a/borrador/docs~x").doc, { v: 1 });
  assert.deepEqual(docs.get("alta/b/borrador/docs~x").doc, { v: 2 });
  assert.deepEqual(await R.getDoc("clients/a/docs/x"), { v: 1 });
});

test("aprobar en bl-alta pasa a la marca lo que dejó el agente, con la ficha como parche", async () => {
  const { docs, raw } = base({ "clients/nueva": { name: "Nueva", countries: ["Guatemala"] } });
  const alta = { cid: "nueva", nombre: "Nueva", web: "", sector: "", estado: "revision", revision: true, plan_abierto: true, paises: [], usd: 0, tope: 6, avisos: [], datos: {}, creado: { por: "l", at: 0 }, tocado: 0,
    pasos: [{ id: "plan", tipo: "plan", titulo: "Plan", estado: "revisar", intentos: 0, usd: 0 }] };
  docs.set("alta/nueva", alta);
  const R = crearRevision(raw, "plan");
  await R.put("clients/nueva/docs/strategy", { e: "s" });
  await R.merge("clients/nueva", { trendTags: { es: ["#x"] } });
  const d: any = { base: { ...raw, async del(p: string) { docs.delete(p); } }, ahora: () => 1, async cifrar() { return "c"; }, async descifrar() { return {}; } };
  await N.aprobar(d, "nueva", "plan", "luisa");
  assert.deepEqual(docs.get("clients/nueva/docs/strategy"), { e: "s" });
  assert.equal(docs.get("clients/nueva").name, "Nueva");
  assert.deepEqual(docs.get("clients/nueva").trendTags, { es: ["#x"] });
  assert.deepEqual(docs.get("clients/nueva").countries, ["Guatemala"]);
  assert.equal(docs.get("alta/nueva").estado, "lista");
});
