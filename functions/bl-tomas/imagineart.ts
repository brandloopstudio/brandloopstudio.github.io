// Brandloop · conexión con ImagineArt por su servidor MCP oficial (https://mcp.imagine.art).
// Usa los créditos del plan de la cuenta que se conecta, no el saldo aparte de su API. Entra por OAuth 2.1 con PKCE:
// la directora da permiso una vez en imagine.art y aquí solo quedan los tokens, en la tabla privada bl_agent_secret/imagineart.
// Contrato: docs.imagine.art/integrations/imagine-mcp y el paquete oficial @imagineartofficial/mcp (28 dic 2026).
export const SERVIDOR = "https://mcp.imagine.art";
const HOSTS = [/(^|\.)imagine\.art$/, /(^|\.)vyro\.ai$/]; // el permiso solo puede vivir en ImagineArt o en Vyro, su empresa
const AS = "https://auth.vyro.ai/apis/v1/mcp";
const ALCANCE = "mcp:tools";
const PROTO = "2025-06-18";

export class SinConexion extends Error {}
export class Respuesta extends Error {}
const b64u = (u: Uint8Array) => btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const azar = (n = 32) => b64u(crypto.getRandomValues(new Uint8Array(n)));
export async function reto(v: string) { return b64u(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v)))); }
function seguro(u: string) { const x = new URL(u); if (x.protocol !== "https:" || !HOSTS.some((h) => h.test(x.hostname))) throw new Error("Dirección de permiso inesperada"); return u; }

export async function descubre(f = fetch) {
  const j = await (await f(`${AS}/.well-known/oauth-authorization-server`, { signal: AbortSignal.timeout(15000) })).json();
  return { authorize: seguro(j.authorization_endpoint), token: seguro(j.token_endpoint), registro: seguro(j.registration_endpoint) };
}
export async function registra(registro: string, vuelta: string, f = fetch) {
  const r = await f(registro, { method: "POST", headers: { "content-type": "application/json" }, signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ client_name: "Brandloop", client_uri: "https://brandloopstudio.github.io/", redirect_uris: [vuelta], grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], token_endpoint_auth_method: "none", scope: ALCANCE }) });
  const j = await r.json().catch(() => ({})); if (!r.ok || !j.client_id) throw new Error(`ImagineArt no registró a Brandloop (${r.status}) ${String(j.error_description || j.error || "").slice(0, 120)}`);
  return { client_id: String(j.client_id), client_secret: j.client_secret ? String(j.client_secret) : "", vuelta };
}
export async function urlPermiso(authorize: string, cliente: { client_id: string; vuelta: string }, state: string, verificador: string) {
  const u = new URL(authorize);
  for (const [k, v] of Object.entries({ response_type: "code", client_id: cliente.client_id, redirect_uri: cliente.vuelta, scope: ALCANCE, state, code_challenge: await reto(verificador), code_challenge_method: "S256", resource: SERVIDOR + "/" })) u.searchParams.set(k, v);
  return u.toString();
}
export type Tokens = { access_token: string; refresh_token: string; vence: number };
export async function pideTokens(token: string, cliente: { client_id: string; client_secret?: string }, datos: Record<string, string>, previo?: Tokens, f = fetch): Promise<Tokens> {
  const body = new URLSearchParams({ ...datos, client_id: cliente.client_id, resource: SERVIDOR + "/", ...(cliente.client_secret ? { client_secret: cliente.client_secret } : {}) });
  const r = await f(token, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" }, body, signal: AbortSignal.timeout(20000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) { if (r.status === 400 || r.status === 401) throw new SinConexion(String(j.error || r.status).slice(0, 80)); throw new Error(`ImagineArt no respondió al permiso (${r.status})`); }
  return { access_token: String(j.access_token), refresh_token: String(j.refresh_token || previo?.refresh_token || ""), vence: Date.now() + (Number(j.expires_in) || 3600) * 1000 };
}

/** Lee la respuesta de un servidor MCP: JSON directo o eventos (SSE). */
export async function leeRpc(r: Response, id: number): Promise<any> {
  const tx = await r.text(); const tipo = r.headers.get("content-type") || "";
  const ms: any[] = [];
  if (tipo.includes("text/event-stream")) { for (const ev of tx.split(/\r?\n\r?\n/)) { const d = ev.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trimStart()).join("\n"); if (d) try { ms.push(JSON.parse(d)); } catch { /* evento que no es JSON */ } } }
  else if (tx) { const j = JSON.parse(tx); ms.push(...(Array.isArray(j) ? j : [j])); }
  return ms.find((m) => m?.id === id) || null;
}
/** Una sesión corta con ImagineArt: saluda, llama y termina. */
export class Sesion {
  #sid = ""; #n = 0; #proto = PROTO; #token: string; #f: typeof fetch;
  constructor(token: string, f = fetch) { this.#token = token; this.#f = f; }
  async #post(body: unknown, ms: number) {
    const h: Record<string, string> = { authorization: `Bearer ${this.#token}`, "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": this.#proto };
    if (this.#sid) h["mcp-session-id"] = this.#sid;
    const r = await this.#f(SERVIDOR, { method: "POST", headers: h, body: JSON.stringify(body), signal: AbortSignal.timeout(ms), redirect: "error" });
    if (r.status === 401) { await r.body?.cancel(); throw new SinConexion("permiso vencido"); }
    if (!r.ok) throw new Error(`ImagineArt respondió ${r.status}: ${(await r.text()).slice(0, 160)}`);
    this.#sid = r.headers.get("mcp-session-id") || this.#sid; return r;
  }
  async pide(method: string, params: unknown = {}, ms = 60000) {
    const id = ++this.#n; const m = await leeRpc(await this.#post({ jsonrpc: "2.0", id, method, params }, ms), id);
    if (!m) throw new Error("ImagineArt no contestó"); if (m.error) throw new Respuesta(String(m.error.message || "error").slice(0, 300)); return m.result;
  }
  async abre() {
    const r = await this.pide("initialize", { protocolVersion: PROTO, capabilities: {}, clientInfo: { name: "brandloop", version: "1.0" } }, 20000);
    if (r?.protocolVersion) this.#proto = String(r.protocolVersion);
    const n = await this.#post({ jsonrpc: "2.0", method: "notifications/initialized" }, 20000); await n.body?.cancel(); return this;
  }
  async herramientas() { const t: any[] = []; let cursor: string | undefined; for (let i = 0; i < 10; i++) { const r = await this.pide("tools/list", cursor ? { cursor } : {}, 30000); t.push(...(r?.tools || [])); cursor = r?.nextCursor; if (!cursor) break; } return t; }
  async usa(name: string, args: Record<string, unknown>, ms = 60000) { const r = await this.pide("tools/call", { name, arguments: args }, ms); if (r?.isError) throw new Respuesta((r.content || []).filter((c: any) => c?.type === "text").map((c: any) => c.text).join(" ").slice(0, 300) || "ImagineArt rechazó el pedido"); return r; }
}
