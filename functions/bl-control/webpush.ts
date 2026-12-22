// Brandloop · avisos al teléfono (Web Push) sin librerías: VAPID (RFC 8292) + cifrado aes128gcm (RFC 8291) con WebCrypto.
const te = new TextEncoder();
export const b64u = (u: Uint8Array) => { let s = ""; for (const x of u) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
export const ub64u = (s: string) => { const t = s.replace(/-/g, "+").replace(/_/g, "/"); return Uint8Array.from(atob(t + "=".repeat((4 - (t.length % 4)) % 4)), (c) => c.charCodeAt(0)); };
const cat = (...a: Uint8Array[]) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
async function hmac(key: Uint8Array, data: Uint8Array) { const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return new Uint8Array(await crypto.subtle.sign("HMAC", k, data)); }
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number) { const prk = await hmac(salt, ikm); return (await hmac(prk, cat(info, new Uint8Array([1])))).slice(0, len); }

export type Vapid = { jwk: JsonWebKey; pub: string };
export async function nuevaVapid(): Promise<Vapid> {
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
  const jwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
  return { jwk, pub: b64u(cat(new Uint8Array([4]), ub64u(jwk.x!), ub64u(jwk.y!))) };
}
async function jwt(v: Vapid, aud: string, sub: string) {
  const key = await crypto.subtle.importKey("jwk", { ...v.jwk, key_ops: ["sign"] }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const h = b64u(te.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const p = b64u(te.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub })));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, te.encode(h + "." + p)));
  return `${h}.${p}.${b64u(sig)}`;
}
export async function cifrar(payload: Uint8Array, p256dh: string, auth: string) {
  const ua = ub64u(p256dh), sec = ub64u(auth);
  const uaKey = await crypto.subtle.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const kp = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
  const as = new Uint8Array(await crypto.subtle.exportKey("raw", kp.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, kp.privateKey, 256));
  const ikm = await hkdf(sec, shared, cat(te.encode("WebPush: info\0"), ua, as), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  const k = await crypto.subtle.importKey("raw", cek, { name: "AES-GCM" }, false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, k, cat(payload, new Uint8Array([2]))));
  const rs = new Uint8Array(4); new DataView(rs.buffer).setUint32(0, 4096);
  return cat(salt, rs, new Uint8Array([as.length]), as, ct);
}
export type Sub = { endpoint: string; keys: { p256dh: string; auth: string } };
/** Envía un aviso. Devuelve el código HTTP del servicio de avisos (201 = entregado; 404/410 = suscripción vencida). */
export async function enviar(v: Vapid, s: Sub, msg: unknown, opt: { ttl?: number; urgencia?: "very-low" | "low" | "normal" | "high"; tema?: string; sub?: string } = {}) {
  const body = await cifrar(te.encode(JSON.stringify(msg)), s.keys.p256dh, s.keys.auth);
  const aud = new URL(s.endpoint).origin;
  const h: Record<string, string> = { TTL: String(opt.ttl ?? 86400), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", Urgency: opt.urgencia || "normal",
    Authorization: `vapid t=${await jwt(v, aud, opt.sub || "https://brandloopstudio.github.io/")}, k=${v.pub}` };
  if (opt.tema) h.Topic = opt.tema.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32);
  const r = await fetch(s.endpoint, { method: "POST", headers: h, body });
  await r.text().catch(() => "");
  return r.status;
}
