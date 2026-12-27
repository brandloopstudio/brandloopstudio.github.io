// Mundo y agente de viaje: datos completos y enlaces bien armados.  node --test pruebas/viaje.test.mjs
import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";import vm from "node:vm";
const lee=f=>JSON.parse(readFileSync(new URL("../app/data/"+f,import.meta.url)));
const R=lee("viaje/requisitos.json"),L=lee("mundo/lugares.json"),A=lee("mundo/aeropuertos.json").a,F=lee("mundo/fronteras.json");
test("cada destino dice si hace falta visa para cada pasaporte, con enlace y fecha",()=>{for(const k in R.paises){assert.ok(L.paises[k],k);for(const x of R.paises[k]){assert.match(x.u,/^https:\/\//);assert.match(x.v,/^\d{4}-\d{2}-\d{2}$/);assert.ok(["obligatorio","recomendado"].includes(x.n))}
  for(const p in R.pasaportes)if(p!==k&&(p==="US"||k!=="NI"))assert.ok(R.paises[k].some(x=>x.p.includes(p)),k+" sin dato propio para "+p)}});
test("los países con datos de viaje tienen dibujo y aeropuerto",()=>{for(const k in R.paises){assert.ok(F.paises[k],k);assert.ok(A.some(a=>a[1]===k),k)}});
test("los enlaces llevan ruta y fechas",()=>{const w={},c={window:w,document:{currentScript:{src:"https://x/app/vistas/viaje.js"},addEventListener(){}},location:{href:"https://x/"},fetch(){}};vm.runInNewContext(readFileSync(new URL("../app/vistas/viaje.js",import.meta.url),"utf8"),c);
  const E=w.BLViaje.enlaces("GUA",{c:"NYC",metro:true},"2027-06-08","2027-06-11").map(x=>x[2]);assert.equal(E.length,3);assert.ok(E[0].includes("Flights%20to%20NYC%20from%20GUA%20on%202027-06-08%20through%202027-06-11"));assert.ok(E[1].endsWith("/gua/nyca/270608/270611/"));assert.ok(E[2].includes("GUA-NYC/2027-06-08"));
  assert.equal(w.BLViaje.enlaces("GUA",{c:"MAD"},"2027-06-08","").length,0)});
test("todo destino tiene paisaje, y la misma ciudad sale siempre igual",()=>{const w={};vm.runInNewContext(readFileSync(new URL("../app/vistas/paisajes.js",import.meta.url),"utf8"),{window:w});const D=w.BLPaisaje.de;
  for(const k in L.paises){const x=D({nombre:L.paises[k][0],iso:k});assert.ok(w.BLPaisaje.tipos.includes(x.tipo));assert.ok(!/NaN|undefined/.test(x.svg),k)}
  assert.equal(D({nombre:"Managua",iso:"NI"}).svg,D({nombre:"Managua",iso:"NI"}).svg);assert.equal(D({nombre:"Managua",iso:"NI"}).tipo,"volcanes");assert.equal(D({nombre:"X",iso:"ZW"}).tipo,"colinas")});
const carga=()=>{const w={},c={window:w,document:{currentScript:{src:"https://x/app/vistas/viaje.js"},addEventListener(){}},location:{href:"https://x/"},fetch(){}};vm.runInNewContext(readFileSync(new URL("../app/vistas/viaje.js",import.meta.url),"utf8"),c);return w.BLViaje};
test("cualquier pasaporte: solo se afirma lo que está en una lista oficial",()=>{const V=carga(),t=(iso,pas,o)=>{const L=V.requisitos(R,iso,pas,o||"XX");return L&&L.map(x=>x.t)};
  assert.ok(t("US","ES")[0].includes("ESTA"));assert.equal(t("US","CA")[0],"Sin visa");assert.ok(t("US","IN")[0].startsWith("Visa de visitante"));
  assert.ok(t("ES","CU")[0]==="Necesitas visa");assert.equal(t("ES","FR")[0],"Entras libremente");
  assert.equal(t("FR","CU")[0],"Necesitas visa");assert.equal(t("IT","GT")[0],"Sin visa para viajes cortos");assert.equal(t("IE","GT"),null);for(const k of R.visas.US.falta)assert.equal(t("US",k),null);assert.equal(t("SV","FR"),null);
  assert.ok(!t("MX","CA").some(x=>/escala/.test(x)));assert.ok(!t("MX","US").some(x=>/escala/.test(x)));assert.ok(t("PA","CO").some(x=>/escala/.test(x)));
  for(const k in L.paises)for(const d in R.paises){if(k===d)continue;const q=V.requisitos(R,d,k,"XX");if(q)for(const x of q){assert.ok(x.t&&x.d&&x.c&&x.u&&x.f,k+d);assert.doesNotMatch(x.t+x.d,/undefined/)}}});
test("hospedaje con destino y fechas, cerca de la sede si se conoce",()=>{const V=carga(),N={nombre:"Nueva York",pais:"Estados Unidos"},f=(p,e)=>V.hospedaje(p,e,"2027-06-08","2027-06-11");
  const a=f(N,{venue:"Javits Center (Nueva York)"});assert.ok(a[0][2].includes("ss=Javits%20Center%2C%20Nueva%20York"));assert.ok(a[0][2].includes("checkin=2027-06-08&checkout=2027-06-11"));assert.equal(a[0][3],"Cerca de Javits Center");assert.ok(a[1][2].includes("/s/Nueva-York--Estados-Unidos/homes?checkin=2027-06-08"));
  assert.equal(f(N,{venue:"Por confirmar"})[0][3],"En Nueva York");assert.equal(V.hospedaje(N,{},"2027-06-08","2027-06-08").length,0)});
