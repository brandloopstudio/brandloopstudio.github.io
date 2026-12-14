// Reglas de composición de «¿Dónde mira la gente?»: 60 px de margen y titular y logo dentro del cuadro central.
// Correr:  node --test pruebas/composicion.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const a=readFileSync(new URL("../app/index.html",import.meta.url),"utf8");
const ini=a.indexOf("const MIR_M="),fin=a.indexOf("\n/* versiones ajustadas",ini);
const M=new Function(`function mirInter(a,b){const w=Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]),h=Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]);return w>0&&h>0?w*h:0}\n${a.slice(ini,fin)}\nreturn {mirGuia,mirRevisar,mirAcomodo,mirEscala,mirHueco};`)();
test("4:5 de 1080 × 1350: 60 px de margen y franjas de 135 px arriba y abajo",()=>{
  assert.deepEqual(M.mirGuia(1080,1350),{m:60,mo:80,sz:[0,135,1080,1080]});
  assert.deepEqual(M.mirGuia(1080,1440).sz,[0,180,1080,1080]);assert.equal(M.mirGuia(1080,1080).sz,null)});
test("marca lo que queda pegado al borde y el titular fuera del cuadro central",()=>{
  const r=M.mirRevisar([{rol:"logo",caja:[20,40,120,60]},{rol:"titular",caja:[100,1200,800,100]},{rol:"cta",caja:[400,1100,280,80]}],1080,1350);
  assert.deepEqual(r.filter(x=>x.tipo!=="hueco").map(x=>x.rol+":"+x.tipo),["logo:margen","logo:zona","titular:margen","titular:zona"])});
test("marca el texto encima de la imagen",()=>{const r=M.mirRevisar([{rol:"imagen",caja:[500,300,500,700]},{rol:"titular",caja:[100,400,700,200]},{rol:"cta",caja:[100,1000,300,80]}],1080,1350);assert.deepEqual(r.filter(x=>x.tipo!=="hueco").map(x=>x.rol+":"+x.tipo),["titular:encima"])});
test("al acomodar, todo queda dentro del margen y la zona segura",()=>{
  const els=[{rol:"logo",caja:[20,40,120,60]},{rol:"titular",caja:[30,1200,1040,100]}],fx=M.mirAcomodo(els,1080,1350);
  for(const f of fx)assert.deepEqual(M.mirRevisar([{rol:f.rol,caja:f.caja}],1080,1350),[],f.rol);
  assert.ok(fx.find(f=>f.rol==="titular").f<1)});
test("agrandar no saca nada del margen",()=>{const s=M.mirEscala([100,600,300,80],1.3,1080,1350,[],"cta");const w=300*s;assert.ok(s>1&&250-w/2>=60)});
test("marca el hueco grande: texto arriba y media pieza vacía",()=>{
  const vacio=[{rol:"logo",caja:[80,160,120,50]},{rol:"titular",caja:[80,240,920,180]}];
  const lleno=[...vacio,{rol:"imagen",caja:[80,460,920,740]}];
  assert.ok(M.mirHueco(vacio,1080,1350)>0.5);assert.ok(M.mirHueco(lleno,1080,1350)<0.2);
  assert.ok(M.mirRevisar(vacio,1080,1350).some(x=>x.tipo==="hueco"));assert.ok(!M.mirRevisar(lleno,1080,1350).some(x=>x.tipo==="hueco"))});
test("composicion.json trae un límite de huecos medido y razonable",()=>{
  const j=JSON.parse(readFileSync(new URL("../app/composicion.json",import.meta.url),"utf8"));
  assert.ok(j.piezas>=10);assert.ok(j.reglas.hueco_max>=0.05&&j.reglas.hueco_max<=0.3);
  assert.ok(!/Desliza →|numeración "01/.test(a.slice(a.indexOf("CARRUSEL:"),a.indexOf("CARRUSEL:")+400)),"el carrusel no pide textos chiquitos")});
