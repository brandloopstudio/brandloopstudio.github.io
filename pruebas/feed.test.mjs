// Vista del feed (app/feed.js): qué piezas entran, en qué orden, la revisión del feed y el orden de prueba.
// Correr:  node --test pruebas/feed.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const src=readFileSync(new URL("../app/feed.js",import.meta.url),"utf8");
const html=readFileSync(new URL("../app/index.html",import.meta.url),"utf8");
function arma(posts){
  const ctx={console,requestAnimationFrame:()=>0,document:{addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return []},createElement(){return {}},head:{appendChild(){}}}};
  ctx.window=ctx;vm.createContext(ctx);
  ctx.posts=posts;
  vm.runInContext(`var S={posts,organic:[{id:"sum_ig",text:"marca",m:{followers:1200,media:40}}],cid:"m",canWrite:true,view:"posts",postView:"feed"};
  var STATUS={draft:"Borrador",pending:"Por aprobar",approved:"Aprobado",changes:"Con cambios",published:"Publicado"};
  var esc=s=>String(s??"").replace(/[&<>"']/g,m=>"&#"+m.charCodeAt(0)+";");var client=()=>({id:"m",name:"Marca",color:"#111"});var logoFor=()=>null;
  var kindOf=f=>/video|reel/i.test(f||"")?"video":/carrusel/i.test(f||"")?"carousel":"static";var dzOf=p=>p&&p.design||null;var postV=id=>S.posts.find(x=>x.id===id);
  var render=()=>{};var toast=()=>{};var A={};var write=async f=>{await f();return true};var col=()=>({doc:id=>({update:async o=>Object.assign(S.posts.find(x=>x.id===id),o)})});`,ctx);
  vm.runInContext(src,ctx);return ctx;
}
const dz=(t,h=1350,n=1)=>({w:1080,h,bg:"dark",slides:Array.from({length:n},()=>`<div style="background:#000">${t}</div>`)});
const P=(id,date,o={})=>({id,date,status:"pending",format:"Post estático",title:id,channel:"Instagram",variants:[{network:"Instagram",copy:"ig "+id},{network:"LinkedIn",copy:"li "+id}],design:dz("<b>"+id+"</b><i>"+id+"</i>".repeat(id.length)),...o});
test("la grilla va de la más nueva a la más vieja y deja fuera historias y correos",()=>{
  const c=arma([P("a","2026-12-01"),P("b","2026-12-09"),P("c","2026-12-05"),P("h","2026-12-07",{format:"Historia"}),P("e","2026-12-08",{channel:"Email",format:"Correo",variants:[]})]);
  const L=c.window.__feed.pieces(c.S.posts,c.client());assert.equal(L.list.map(p=>p.id).join(),"b,c,a")});
test("las piezas sin fecha solo entran si se piden",()=>{
  const c=arma([P("a","2026-12-01"),P("s","")]);let L=c.window.__feed.pieces(c.S.posts,c.client());assert.equal(L.list.map(p=>p.id).join(),"a");assert.equal(L.undated,1);
  c.S.feed.undated=true;L=c.window.__feed.pieces(c.S.posts,c.client());assert.equal(L.list.map(p=>p.id).join(),"s,a")});
test("marca dos portadas seguidas con la misma plantilla aunque cambie el texto",()=>{
  const same=t=>dz(`<div style="position:absolute;left:80px"><h1>${t}</h1></div><img src="x">`);
  const c=arma([P("a","2026-12-03",{design:same("Uno")}),P("b","2026-12-02",{design:same("Otro título más largo")}),P("x","2026-12-01",{design:dz('<section><p>distinta</p></section>')})]);
  const L=c.window.__feed.pieces(c.S.posts,c.client());const r=c.window.__feed.review(L.list,c.client());
  const s=r.find(x=>x.k==="same");assert.ok(s);assert.deepEqual([...s.ids].sort(),["a","b"])});
test("avisa los días sin publicar y las piezas por aprobar",()=>{
  const c=arma([P("a","2026-12-01",{status:"published"}),P("b","2026-12-12")]);
  const r=c.window.__feed.review(c.window.__feed.pieces(c.S.posts,c.client()).list,c.client());
  assert.ok(r.some(x=>x.k==="gap"&&/11 días/.test(x.t)));assert.ok(r.some(x=>x.k==="pend"&&x.ids.includes("b")))});
test("probar otro orden no cambia nada hasta aplicarlo; al aplicar se reparten las mismas fechas",async()=>{
  const c=arma([P("a","2026-12-01"),P("b","2026-12-05"),P("d","2026-12-09")]);c.feedView(c.S.posts,c.client());
  c.A.feedMove({dataset:{id:"d",n:"2"}});assert.equal(c.S.feed.order.join(),"b,a,d");assert.equal(c.S.posts.find(p=>p.id==="d").date,"2026-12-09");
  await c.A.feedApply();assert.deepEqual(c.S.posts.map(p=>p.id+":"+p.date).sort(),["a:2026-12-05","b:2026-12-09","d:2026-12-01"]);assert.equal(c.S.feed.order,null)});
test("en el inicio cada red usa su propio texto",()=>{
  const c=arma([P("a","2026-12-01")]);c.window.__feed.st().net="li";c.window.__feed.st().mode="home";const h=c.feedView(c.S.posts,c.client());
  assert.ok(h.includes("li a")&&!h.includes("ig a"))});
test("la parrilla tiene el botón Feed y carga feed.js",()=>{
  assert.ok(html.includes('data-v="feed"'));assert.ok(html.includes('feedView(ps,c)'));assert.ok(/<script src="feed\.js\?v=\d+"><\/script>/.test(html))});
