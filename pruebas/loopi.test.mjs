// Prueba de Loopi (app/loopi.js): que encuentre la respuesta correcta en su guía para las dudas más comunes,
// que diga la ruta real del menú y que lo que escribe la IA salga escapado.
// Correr:  node --test pruebas/loopi.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const app=readFileSync(new URL("../app/index.html",import.meta.url),"utf8");
const lj=readFileSync(new URL("../app/loopi.js",import.meta.url),"utf8");
const gs=app.slice(app.indexOf("const GROUPS_ALL=["),app.indexOf("/* vista del dueño de la marca"));
const pre=`const window={};const document={getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},head:{appendChild(){}},body:{appendChild(){}}};
const localStorage={getItem:()=>null,setItem(){}};let ADM=true;const ofAdm=()=>ADM;const S={view:"posts",drafts:{}};const OFF=new Set();
${gs}
const navG=()=>GROUPS_ALL.map(g=>[g[0],g[1],g[2],g[3].filter(([k])=>!OFF.has(k))]).filter(g=>g[3].length);`;
const M=new Function(pre+lj+";return {L:window.__loopi,setAdm:v=>ADM=v,OFF,S};")();
const top=q=>(M.L.find(q)[0]||{t:{}}).t.id;
const casos=[
 ["¿dónde apruebo un post?","aprobar"],["como apruebo las piezas","aprobar"],["quiero pedir cambios a una publicación","cambios"],
 ["crear un post nuevo","nuevopost"],["dónde veo el calendario","cal"],["que es share of voice","sov"],
 ["dónde están los comentarios para responder","responder|escCom"],["cómo mido una pieza con eye tracking","medir"],
 ["dónde veo la competencia","comp"],["modo oscuro","tema"],["como cambio de marca","marca"],["qué hay de nuevo","novedades"],
 ["¿qué es el CAC?","cac"],["dónde está el logo de la marca","identity"],["apagar módulos","modulos"],["tutorial","recorrido"],
 ["dónde veo la pauta de meta","ads"],["chatgpt me recomienda?","geo"],["crear usuario para un cliente","access"],["que es un pr","pr"],["donde respondo comentarios de instagram","responder"],["no encuentro las tendencias","trends"],["donde veo los resultados de mis redes","organic"],["que hace la oficina de agentes","office"],["cuantas preguntas puedo hacer al dia","preguntas"]
];
test("encuentra la respuesta correcta para las dudas más comunes",()=>{const mal=casos.filter(([q,id])=>!id.split("|").includes(top(q))).map(([q,id])=>`${q} → ${top(q)} (esperaba ${id})`);assert.deepEqual(mal,[])});
test("los temas de la directora no salen para los clientes",()=>{M.setAdm(false);assert.notEqual(top("crear usuario para un cliente"),"access");assert.notEqual(top("que es un pr"),"pr");M.setAdm(true)});
test("dice la ruta real del menú y avisa si el módulo está apagado",()=>{const w=M.L.where("posts");assert.equal(w.g,"Social Media");assert.equal(w.l,"Parrilla diaria");assert.equal(w.ok,true);
  M.OFF.add("escCom");assert.equal(M.L.where("escCom").ok,false);M.OFF.delete("escCom")});
test("cada sección de la guía existe en el menú",()=>{const malas=M.L.T.filter(t=>t.v&&!M.L.where(t.v)).map(t=>t.id);assert.deepEqual(malas,[])});
test("lo que escribe la IA sale escapado y solo enlaza secciones que existen",()=>{const h=M.L.aiHTML('Ve a <img src=x onerror=alert(1)> [[ir:posts]] [[ir:inventada]]');
  assert.doesNotMatch(h,/<img src=x/);assert.match(h,/data-v="posts"/);assert.doesNotMatch(h,/inventada/)});
test("la guía para la IA no lleva datos de ninguna marca",()=>{const g=M.L.guideText();assert.ok(g.length>2000);assert.doesNotMatch(g,/BEX|Cyntia|IsiCare|Orbex/i)});
