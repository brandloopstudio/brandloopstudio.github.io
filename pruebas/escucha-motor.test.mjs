// Prueba del motor de escucha social (functions/bl-escucha/index.ts) de punta a punta, sin red: base en memoria,
// cifrado real con una llave de marca de prueba, y respuestas simuladas de Google Noticias, Claude y Meta.
// Marca inventada «Marca Prueba» (cid prueba). Correr:  node --test pruebas/escucha-motor.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path"; import { tmpdir } from "node:os"; import { fileURLToPath, pathToFileURL } from "node:url";
const R = join(dirname(fileURLToPath(import.meta.url)), "../functions/"), T = mkdtempSync(join(tmpdir(), "escucha-"));
mkdirSync(join(T, "bl-escucha")); mkdirSync(join(T, "_shared"));
writeFileSync(join(T, "bl-escucha/index.mjs"), stripTypeScriptTypes(readFileSync(R + "bl-escucha/index.ts", "utf8")).replace('"npm:@supabase/supabase-js@2.45.4"', '"../fake-sb.mjs"').replace('"../_shared/revision.ts"', '"../_shared/revision.mjs"').replace('"../_shared/paises.ts"', '"../_shared/paises.mjs"').replace('"./nucleo.ts"', '"./nucleo.mjs"'));
writeFileSync(join(T, "bl-escucha/nucleo.mjs"), stripTypeScriptTypes(readFileSync(R + "bl-escucha/nucleo.ts", "utf8")));
writeFileSync(join(T, "_shared/paises.mjs"), stripTypeScriptTypes(readFileSync(R + "_shared/paises.ts", "utf8")));
writeFileSync(join(T, "_shared/revision.mjs"), stripTypeScriptTypes(readFileSync(R + "_shared/revision.ts", "utf8")));
writeFileSync(join(T, "fake-sb.mjs"), 'export const DOCS = globalThis.__DOCS;\nfunction q(table){ const st={table,f:[],like:null};\n  const api={ select(){return api}, eq(k,v){st.f.push([k,v]);return api}, like(k,v){st.like=[k,v];return api},\n    maybeSingle: async()=>{ if(table==="bl_agent_secret") return {data:globalThis.__SECRET}; if(table==="members") return {data:globalThis.__MEMBER}; const p=st.f.find(x=>x[0]==="path"); const d=DOCS.get(p[1]); return {data:d?{data:structuredClone(d)}:null} },\n    upsert: async(row)=>{ DOCS.set(row.path,structuredClone(row.data)); return {error:null} },\n    then(res){ let rows=[...DOCS.entries()].map(([path,data])=>({path,data:structuredClone(data),parent:path.split("/").slice(0,-1).join("/")}));\n      for(const [k,v] of st.f) rows=rows.filter(r=>r[k]===v); if(st.like){const pre=st.like[1].replace("%","");rows=rows.filter(r=>r.path.startsWith(pre))}\n      res({data:rows}) } };\n  return api }\nexport function createClient(){ return { from:q, auth:{ getUser: async()=>({data:{user:globalThis.__USER||null}}) } } }\n');
const te=new TextEncoder(),td=new TextDecoder();const b64=u=>Buffer.from(u).toString("base64");const ub64=s=>new Uint8Array(Buffer.from(s,"base64"));
globalThis.__DOCS=new Map(); const DOCS=globalThis.__DOCS;
const rsa=await crypto.subtle.generateKey({name:"RSA-OAEP",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["encrypt","decrypt"]);
globalThis.__SECRET={data:{priv:await crypto.subtle.exportKey("jwk",rsa.privateKey)}};
const aes=await crypto.subtle.generateKey({name:"AES-GCM",length:256},true,["encrypt","decrypt"]);const raw=new Uint8Array(await crypto.subtle.exportKey("raw",aes));
DOCS.set("vault/agentkeys",{prueba:{w:b64(new Uint8Array(await crypto.subtle.encrypt({name:"RSA-OAEP"},rsa.publicKey,raw)))}});
const enc=async(o,aad)=>{const iv=crypto.getRandomValues(new Uint8Array(12));const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:te.encode(aad)},aes,te.encode(JSON.stringify(o))));const out=new Uint8Array(12+ct.length);out.set(iv);out.set(ct,12);return b64(out)};
const dec=async(s,aad)=>{const u=ub64(s);return JSON.parse(td.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:u.slice(0,12),additionalData:te.encode(aad)},aes,u.slice(12))))};
DOCS.set("clients/prueba",{name:"Marca Prueba",countries:["Guatemala","El Salvador"],e:await enc({industry:"seguros",website:"https://prueba.example",escucha:{claves:["MPrueba"],excluir:["prueba de manejo"]}},"clients/prueba")});
DOCS.set("clients/prueba/competitors/c1",{name:"Rival Uno (Grupo X) – seguros",type:"directa",order:1});
DOCS.set("clients/prueba/competitors/c2",{name:"Excel y WhatsApp (sustituto)",type:"directa",order:2});
DOCS.set("clients/prueba/competitors/c3",{name:"Rival Dos",type:"indirecta",order:3});
DOCS.set("secrets/social/prueba",{meta:{page:"p1",pages:[{id:"p1",name:"Marca Prueba GT",token:"TOK",ig:"ig1",igUser:"marcaprueba"}]}});
const day=n=>new Date(Date.now()-6*3600e3-n*864e5);
const rss=(items)=>`<rss><channel>${items.map(i=>`<item><title>${i.t} - ${i.m}</title><link>${i.u}</link><pubDate>${i.d.toUTCString()}</pubDate><source url="${i.s}">${i.m}</source></item>`).join("")}</channel></rss>`;
let calls={news:0,claude:0,meta:0};
globalThis.fetch=async(url,opt={})=>{url=String(url);
  if(url.includes("news.google.com")){calls.news++;const q=decodeURIComponent(new URL(url).searchParams.get("q"));
    if(q.includes("Rival Uno"))return new Response(rss([{t:"Rival Uno lanza seguro en Guatemala",m:"Prensa Libre",u:"https://n/r1",d:day(3),s:"https://www.prensalibre.com"}]));
    if(q.includes("Marca Prueba"))return new Response(rss([{t:"Marca Prueba abre sede en Guatemala",m:"Prensa Libre",u:"https://n/a",d:day(2),s:"https://www.prensalibre.com"},{t:"Quejas contra Marca Prueba",m:"Soy502",u:"https://n/b",d:day(1),s:"https://www.soy502.com"},{t:"Marca Prueba y la prueba de manejo",m:"X",u:"https://n/c",d:day(4),s:"https://x.gt"},{t:"Otra cosa sin nombre",m:"Y",u:"https://n/d",d:day(5),s:"https://y.gt"}]));
    return new Response(rss([]))}
  if(url.includes("graph.facebook.com")){calls.meta++;
    if(url.includes("/p1/posts"))return new Response(JSON.stringify({data:[{id:"post1",message:"Nuevo plan",permalink_url:"https://fb/post1",comments:{data:[{id:"cm1",message:"¿Cuánto cuesta? Nadie me responde",created_time:day(1).toISOString(),permalink_url:"https://fb/cm1"},{id:"cm2",message:"Excelente servicio",created_time:day(2).toISOString()}]}}]}));
    if(url.includes("/ig1/media"))return new Response(JSON.stringify({error:{message:"(#10) Requires instagram_manage_comments permission"}}),{status:400});
  }
  if(url.includes("api.anthropic.com")){calls.claude++;const b=JSON.parse(opt.body);
    if(b.tools)return new Response(JSON.stringify({content:[{type:"text",text:'{"items":[{"url":"https://www.tiktok.com/@x/video/1","fecha":"'+day(2).toISOString().slice(0,10)+'","autor":"x","texto":"Marca Prueba me atendió mal","es_comentario":false}]}'}],usage:{input_tokens:1000,output_tokens:200,server_tool_use:{web_search_requests:3}}}));
    const props=b.output_config.format.schema.properties;
    if(props.r){const lines=b.messages[0].content.split("\n\n");const r=lines.map((l,i)=>{const neg=/Quejas|mal|Nadie/.test(l);return {i,es_marca:true,pais:/Soy502|Prensa|COMENTARIO/.test(l)?"GT":"",sentimiento:neg?"negativo":"positivo",riesgo:neg?"medio":"bajo",asunto:neg?"quejas de servicio":"expansión",emocion:neg?"enojo":"confianza",resumen:"res "+i,responder:/Cuánto/.test(l)}});return new Response(JSON.stringify({content:[{type:"text",text:JSON.stringify({r})}],usage:{input_tokens:500,output_tokens:300}}))}
    const ids=[...b.messages[0].content.matchAll(/^(m[0-9a-f]{8})/gm)].map(x=>x[1]);
    return new Response(JSON.stringify({content:[{type:"text",text:JSON.stringify({hallazgos:[{titulo:"H",detalle:"d",evidencia:[ids[0],"inventado"]}],recomendaciones:[{texto:"R",estrategia:"e",evidencia:[ids[1]]}]})}],usage:{input_tokens:100,output_tokens:100}}))}
  throw new Error("fetch no esperado "+url)};
let handler;globalThis.Deno={env:{get:k=>({SUPABASE_URL:"x",SUPABASE_SERVICE_ROLE_KEY:"x",ANTHROPIC_API_KEY:"k",AGENT_KEY:"AK"})[k]},serve:f=>{handler=f}};
const realSleep=globalThis.setTimeout;globalThis.setTimeout=(f,ms)=>realSleep(f,0); // sin esperas reales
await import(pathToFileURL(join(T, "bl-escucha/index.mjs")).href);
const call=async(body,hdr={"x-agent-key":"AK"})=>(await handler(new Request("http://x/",{method:"POST",headers:hdr,body:JSON.stringify(body)}))).json();

test("corrida completa: prensa, redes, comentarios propios y competencia, cifrado con la llave de la marca", async () => {
  assert.deepEqual(await call({ cid: "prueba", mode: "correr" }), { ok: true, terminada: true });
  const out = await dec(DOCS.get("clients/prueba/docs/escucha").e, "clients/prueba/docs");
  assert.equal(out.v, 2);
  assert.ok(out.menciones.some((m) => m.origen === "propio" && m.c.responder), "comentario que espera respuesta");
  assert.ok(out.menciones.every((m) => !("calidad" in m)), "sin números de calidad inventados");
  assert.ok(out.menciones.every((m) => !m.autor), "no se guarda quién comentó");
  assert.equal(out.motivos["excluido"], 1); assert.equal(out.motivos["no nombra a la marca"], 1);
  assert.deepEqual(out.competencia.map((r) => r.nombre), ["Rival Uno"], "nombre limpio, sin sustitutos ni indirectas");
  assert.equal(out.sov.filas.find((f) => f.propia).pct, 66.7);
  assert.ok(out.hallazgos.every((h) => !h.evidencia.includes("inventado")), "la evidencia solo cita menciones reales");
  assert.equal(out.cobertura.facebook.estado, "revisado"); assert.equal(out.cobertura.instagram.estado, "sin_permiso");
  assert.deepEqual([...DOCS.keys()].filter((k) => k.startsWith("office/")), ["office/prueba/tasks/" + new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10).replace(/-/g, "") + "-sofia-al-todo"], "una sola entrega de alerta para la directora");
});
test("pulso: no repite menciones ni vuelve a buscar competencia", async () => {
  const antes = (await dec(DOCS.get("clients/prueba/docs/escucha").e, "clients/prueba/docs")).menciones.length;
  await call({ cid: "prueba", mode: "pulso" });
  const out = await dec(DOCS.get("clients/prueba/docs/escucha").e, "clients/prueba/docs");
  assert.equal(out.menciones.length, antes); assert.equal(out.ultima.tipo, "pulso");
});
test("aislamiento: la marca ve su estado pero no puede gastar; otra marca no entra", async () => {
  globalThis.__USER = { id: "u1" }; globalThis.__MEMBER = { uname: "cliente", role: "client", brands: ["prueba"] };
  assert.equal((await call({ cid: "prueba", mode: "correr" }, { authorization: "Bearer t" })).error.code, "forbidden");
  assert.equal((await call({ cid: "prueba", mode: "estado" }, { authorization: "Bearer t" })).corriendo, false);
  globalThis.__MEMBER = { uname: "otro", role: "client", brands: ["otra"] };
  assert.equal((await call({ cid: "prueba", mode: "estado" }, { authorization: "Bearer t" })).error.code, "forbidden");
});
