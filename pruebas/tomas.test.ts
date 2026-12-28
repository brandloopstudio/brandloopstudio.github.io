// node --experimental-strip-types pruebas/tomas.test.ts
// Reglas de bl-tomas y conversación con ImagineArt contra un servidor de mentira (no sale a internet ni gasta créditos).
import assert from "node:assert/strict";
import { argumentos, costo, inicioMes, limpiaAjustes, limpiaEscenas, limpiaFicha, modelo, nombreModelo, organizacion, piezas, promptFinal, saldoDe, segundos } from "../functions/bl-tomas/nucleo.ts";
import { descubre, leeRpc, pideTokens, registra, Respuesta, reto, Sesion, SinConexion, urlPermiso } from "../functions/bl-tomas/imagineart.ts";

// costos y topes
const img = modelo("seedream-5.5", "imagen"), kl = modelo("kling-3.0-pro", "clip");
assert.equal(costo(img, 0), 0.2); assert.equal(costo(kl, 5), 5); assert.equal(costo(kl, 5, 0.8), 4); assert.equal(modelo("inventado", "clip").id, "kling-3.0-pro");
assert.equal(segundos(kl, 99), 15); assert.equal(segundos(kl, "x"), 5); assert.equal(segundos(img, 8), 0);
assert.equal(limpiaAjustes({}).activo, false); assert.equal(limpiaAjustes({ activo: "true" }).activo, false); assert.equal(limpiaAjustes({ tope_marca: -5 }).tope_marca, 0);
assert.equal(inicioMes(Date.UTC(2027, 0, 1, 3)), "2026-12-01T06:00:00.000Z"); // 9 pm del 31 en Guatemala sigue siendo diciembre
// lo que entra
assert.equal(limpiaEscenas(Array(30).fill({ prompt: "a", tipo: "clip" })).length, 12); assert.deepEqual(limpiaEscenas([{ que: "", prompt: " " }]), []);
const f = limpiaFicha({ idea: { texto: "hola", enlace: "javascript:alert(1)", imagenes: ["http://x", "https://y/z.jpg"] }, adn: { colores: ["#FF0000", "rojo"] } });
assert.equal(f.idea.enlace, ""); assert.deepEqual(f.idea.imagenes, ["https://y/z.jpg"]); assert.deepEqual(f.adn.colores, ["#FF0000"]);
assert.match(promptFinal({ prompt: "A horse", nota: "de noche", con_imagen: true }), /^Edit the reference image[\s\S]*de noche[\s\S]*A horse[\s\S]*No text/); assert.match(promptFinal({ prompt: "A horse" }), /^A horse\nNo text/);
// nombres y campos que publica la herramienta
const esq = { required: ["prompt", "org_id", "model", "duration", "quality"], properties: { prompt: { type: "string" }, org_id: { type: "string" }, model: { anyOf: [{ type: "string", enum: ["Kling v3.0 Pro", "Seedream 5.5"] }, { type: "null" }] }, duration: { type: ["string", "null"] }, quality: { type: ["string", "null"] }, image_url: { anyOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] } } };
assert.equal(nombreModelo(img, esq), "Seedream 5.5"); assert.equal(nombreModelo(kl, esq), "Kling v3.0 Pro"); assert.equal(nombreModelo(kl, { properties: { model: { enum: ["Kling 4"] } } }), "");
assert.equal(nombreModelo(kl, { properties: { model: { type: "string", description: "One of: seedream-5.5, kling-3.0-pro, wan-3" } } }), "kling-3.0-pro");
assert.deepEqual(argumentos(esq, { prompt: "p", org_id: "o", model: "m", duration: 5, count: 1, image_url: "https://a" }), { prompt: "p", org_id: "o", model: "m", duration: "5", image_url: ["https://a"], quality: null });
assert.deepEqual(argumentos({ properties: { image_url: { type: "string" }, duration: { type: "integer" } } }, { image_url: "u", duration: "5" }), { image_url: "u", duration: 5 });
const id = "11111111-2222-3333-4444-555555555555"; assert.equal(piezas({ content: [{ type: "text", text: `queued ${id}` }] })[0].id, id);
assert.equal(organizacion({ structuredContent: { organizations: [{ id: "a", name: "A" }, { id: "b", name: "B", isPrimary: true }] } })!.id, "b"); assert.equal(organizacion({ content: [{ type: "text", text: `1. Mi cuenta — org_id: ${id}` }] })!.nombre, "Mi cuenta"); assert.equal(saldoDe({ structuredContent: { current: 153 } }), 153); assert.equal(saldoDe({}), null);

// permiso: PKCE, registro y renovación
const R = (b: unknown, h = {}, status = 200) => new Response(typeof b === "string" ? b : JSON.stringify(b), { status, headers: { "content-type": "application/json", ...h } });
assert.equal(await reto("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"), "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM"); // ejemplo del RFC 7636
const md = { authorization_endpoint: "https://imagine.art/mcp/authorize", token_endpoint: "https://auth.vyro.ai/t", registration_endpoint: "https://auth.vyro.ai/r" };
assert.equal((await descubre((async () => R(md)) as any)).token, "https://auth.vyro.ai/t"); await assert.rejects(descubre((async () => R({ ...md, token_endpoint: "https://auth.vyro.ai.malo.com/t" })) as any)); await assert.rejects(descubre((async () => R({ ...md, token_endpoint: "http://auth.vyro.ai/t" })) as any));
const cl = await registra("https://auth.vyro.ai/r", "https://x/vuelta", (async (_u: string, o: any) => { assert.equal(JSON.parse(o.body).redirect_uris[0], "https://x/vuelta"); return R({ client_id: "c1" }, {}, 201); }) as any);
const up = new URL(await urlPermiso(md.authorization_endpoint, cl, "st", "ver")); assert.equal(up.searchParams.get("code_challenge_method"), "S256"); assert.equal(up.searchParams.get("state"), "st"); assert.ok(!up.toString().includes("ver&"));
const t = await pideTokens("https://auth.vyro.ai/t", cl, { grant_type: "refresh_token", refresh_token: "r0" }, { access_token: "", refresh_token: "r0", vence: 0 }, (async () => R({ access_token: "a1", expires_in: 60 })) as any); assert.equal(t.refresh_token, "r0"); assert.ok(t.vence > Date.now());
await assert.rejects(pideTokens("https://auth.vyro.ai/t", cl, {}, undefined, (async () => R({ error: "invalid_grant" }, {}, 400)) as any), SinConexion);

// conversación MCP: sesión, JSON y eventos, permiso vencido y rechazos
const vistosH: any[] = []; const falso = (async (_u: string, o: any) => { const m = JSON.parse(o.body); vistosH.push([m.method, o.headers["mcp-session-id"] || ""]); if (o.headers.authorization !== "Bearer bueno") return R("", {}, 401);
  if (m.method === "initialize") return R({ jsonrpc: "2.0", id: m.id, result: { protocolVersion: "2025-06-18" } }, { "mcp-session-id": "s1" }); if (m.method.startsWith("notifications/")) return new Response(null, { status: 202 });
  if (m.method === "tools/list") return R({ jsonrpc: "2.0", id: m.id, result: m.params.cursor ? { tools: [{ name: "b" }] } : { tools: [{ name: "a" }], nextCursor: "2" } });
  if (m.params.name === "malo") return R({ jsonrpc: "2.0", id: m.id, result: { isError: true, content: [{ type: "text", text: "sin créditos" }] } });
  return R(`: ping\n\nevent: message\ndata: {"jsonrpc":"2.0","method":"notifications/progress"}\n\ndata: {"jsonrpc":"2.0","id":${m.id},"result":{"structuredContent":{"current":7}}}\n\n`, { "content-type": "text/event-stream" }); }) as any;
const s = await new Sesion("bueno", falso).abre(); assert.deepEqual((await s.herramientas()).map((x) => x.name), ["a", "b"]); assert.equal(saldoDe(await s.usa("get_balance", {})), 7); await assert.rejects(s.usa("malo", {}), Respuesta); assert.ok(vistosH.slice(1).every((x) => x[1] === "s1")); await assert.rejects(new Sesion("viejo", falso).abre(), SinConexion);
assert.equal(await leeRpc(R({ jsonrpc: "2.0", id: 9, result: 1 }), 3), null);
console.log("tomas: ok");
