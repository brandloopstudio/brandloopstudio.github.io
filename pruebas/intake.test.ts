// Pruebas de lo que bl-intake guarda aparte (functions/bl-intake/datos.ts). Correr: node --test pruebas/intake.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { estructura } from "../functions/bl-intake/datos.ts";

// lo que manda el formulario versión 3 hoy (solo respuestas en texto + países con nombre)
const R = [
  { g: "La empresa", p: "Nombre", r: "Aseguradora Prueba Regional" },
  { g: "La empresa", p: "Países donde opera (el primero es el principal)", r: ["Guatemala", "El Salvador"] },
  { g: "La empresa", p: "Moneda", r: "GTQ" },
  { g: "Redes", p: "Instagram", r: "https://www.instagram.com/aseguradoraprueba" },
  { g: "Redes", p: "Facebook", r: "www.facebook.com/aseguradoraprueba" },
  { g: "Qué vende", p: "producto 1", r: ["Seguro de auto", "Categoría: Daños", "Es el que más ganancia deja", "Valor de la póliza: GTQ 4500"] },
  { g: "Qué vende", p: "producto 2", r: ["Seguro de viaje", "Es el que más cuesta vender", "Valor por cliente: varía o no lo sabe"] },
];

test("lee países, moneda, productos y redes de las respuestas del formulario v3", () => {
  const e = estructura({ modo: "agencia" }, R);
  assert.deepEqual(e.paises, ["Guatemala", "El Salvador"]);
  assert.equal(e.moneda, "GTQ");
  assert.deepEqual(e.productos, [
    { nombre: "Seguro de auto", categoria: "Daños", mas_ganancia: true, mas_dificil: false, valor: "4500", valor_no_sabe: false },
    { nombre: "Seguro de viaje", categoria: "", mas_ganancia: false, mas_dificil: true, valor: "", valor_no_sabe: true },
  ]);
  assert.deepEqual(e.redes, ["https://www.instagram.com/aseguradoraprueba", "https://www.facebook.com/aseguradoraprueba"]);
  assert.equal(e.modo, "agencia");
});

test("los campos con forma mandan sobre las respuestas", () => {
  const e = estructura({ paises: ["Panamá"], moneda: "usd", productos: [{ nombre: "Vida", cat: "Personas", gana: true, valor: "30" }], redes: { li: "https://www.linkedin.com/company/x" }, modo: "marca" }, R);
  assert.deepEqual(e.paises, ["Panamá"]);
  assert.equal(e.moneda, "USD");
  assert.deepEqual(e.productos.map((p) => p.nombre), ["Vida"]);
  assert.equal(e.redes[0], "https://www.linkedin.com/company/x");
  assert.equal(e.modo, "marca");
});

test("no inventa: sin datos queda vacío", () => {
  assert.deepEqual(estructura({}, []), { paises: [], moneda: "", productos: [], redes: [], modo: "" });
  assert.equal(estructura({ moneda: "quetzales" }, []).moneda, "");
  assert.deepEqual(estructura({ redes: { ig: "aseguradoraprueba" } }, []).redes, [], "sin enlace no es red");
});
