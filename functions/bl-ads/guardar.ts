// Brandloop · pauta: guardar los números de una marca cifrados con la llave de ESA marca, la misma que usan los demás agentes.
// Sin la llave de la marca no se guarda nada: nunca en claro.
const te = new TextEncoder();
const ub64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64 = (u: Uint8Array) => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
type Leer = (p: string) => Promise<any>; type Poner = (p: string, d: unknown) => Promise<void>;

async function llave(db: any, get: Leer, cid: string) {
  const { data } = await db.from("bl_agent_secret").select("data").eq("id", "rsa").maybeSingle(), jwk = data?.data?.priv, w = ((await get("vault/agentkeys")) || {})[cid]?.w; if (!jwk || !w) return null;
  const priv = await crypto.subtle.importKey("jwk", jwk, { name: "RSA-OAEP", hash: "SHA-256" }, false, ["decrypt"]);
  return crypto.subtle.importKey("raw", new Uint8Array(await crypto.subtle.decrypt({ name: "RSA-OAEP" }, priv, ub64(w))), { name: "AES-GCM" }, false, ["encrypt"]);
}
export async function guardarSecreto(db: any, get: Leer, put: Poner, cid: string, doc: string, d: unknown): Promise<boolean> {
  const k = await llave(db, get, cid); if (!k) return false; const aad = `clients/${cid}/docs`, iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: te.encode(aad) }, k, te.encode(JSON.stringify(d)))), out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
  await put(`${aad}/${doc}`, { e: b64(out) }); return true;
}
