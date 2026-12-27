// Mundo y agente de viaje: datos completos y enlaces bien armados.  node --test pruebas/viaje.test.mjs
import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";import vm from "node:vm";
const lee=f=>JSON.parse(readFileSync(new URL("../app/data/"+f,import.meta.url)));
const R=lee("viaje/requisitos.json"),L=lee("mundo/lugares.json"),A=lee("mundo/aeropuertos.json").a,F=lee("mundo/fronteras.json");
test("cada destino dice si hace falta visa para cada pasaporte, con enlace y fecha",()=>{for(const k in R.paises){assert.ok(L.paises[k],k);for(const x of R.paises[k]){assert.match(x.u,/^https:\/\//);assert.match(x.v,/^\d{4}-\d{2}-\d{2}$/);assert.ok(["obligatorio","recomendado"].includes(x.n))}
  for(const p in R.pasaportes)if(p!==k&&(R.cubre[p]?R.cubre[p].includes(k):k!=="NI"))assert.ok(R.paises[k].some(x=>x.p.includes(p)),k+" sin dato propio para "+p)}});
test("los países con datos de viaje tienen dibujo y aeropuerto",()=>{for(const k in R.paises){assert.ok(F.paises[k],k);assert.ok(A.some(a=>a[1]===k),k)}});
test("los enlaces llevan ruta y fechas",()=>{const w={},c={window:w,document:{currentScript:{src:"https://x/app/vistas/viaje.js"},addEventListener(){}},location:{href:"https://x/"},fetch(){}};vm.runInNewContext(readFileSync(new URL("../app/vistas/viaje.js",import.meta.url),"utf8"),c);
  const E=w.BLViaje.enlaces("GUA",{c:"NYC",metro:true},"2027-06-08","2027-06-11").map(x=>x[2]);assert.equal(E.length,3);assert.ok(E[0].includes("Flights%20to%20NYC%20from%20GUA%20on%202027-06-08%20through%202027-06-11"));assert.ok(E[1].endsWith("/gua/nyca/270608/270611/"));assert.ok(E[2].includes("GUA-NYC/2027-06-08"));
  assert.equal(w.BLViaje.enlaces("GUA",{c:"MAD"},"2027-06-08","").length,0)});
test("todo destino tiene paisaje, y la misma ciudad sale siempre igual",()=>{const w={};vm.runInNewContext(readFileSync(new URL("../app/vistas/paisajes.js",import.meta.url),"utf8"),{window:w});const D=w.BLPaisaje.de;
  for(const k in L.paises){const x=D({nombre:L.paises[k][0],iso:k});assert.ok(w.BLPaisaje.tipos.includes(x.tipo));assert.ok(!/NaN|undefined/.test(x.svg),k)}
  assert.equal(D({nombre:"Managua",iso:"NI"}).svg,D({nombre:"Managua",iso:"NI"}).svg);assert.equal(D({nombre:"Managua",iso:"NI"}).tipo,"volcanes");assert.equal(D({nombre:"X",iso:"ZW"}).tipo,"colinas")});
