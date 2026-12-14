// Revisión de almacenamiento (solo lectura): qué archivos del bucket "assets" usa alguna marca.
// Abre cada marca solo con su propia llave y devuelve únicamente nombres de archivo, nunca contenido.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
const db = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
const AGENT_KEY = Deno.env.get("AGENT_KEY") || "";
const td = new TextDecoder(), te = new TextEncoder();
const ub64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const RSA = { name: "RSA-OAEP", hash: "SHA-256" };
const RE = /\d{13}-[a-z0-9]{6}\.[a-z0-9]{2,5}/gi;
Deno.serve(async (req) => {
  if (!AGENT_KEY || req.headers.get("x-agent-key") !== AGENT_KEY) return new Response("no", { status: 401 });
  const used = new Set(); const stats = {};
  const { data: sec } = await db.from("bl_agent_secret").select("data").eq("id", "rsa").maybeSingle();
  const priv = await crypto.subtle.importKey("jwk", sec.data.priv, RSA, false, ["decrypt"]);
  const vault = (await db.from("docs").select("data").eq("path", "vault/agentkeys").maybeSingle()).data?.data || {};
  let from = 0;
  const keys = {};
  for (;;) {
    const { data } = await db.from("docs").select("path,parent,data").range(from, from + 499); if (!data || !data.length) break; from += 500;
    for (const r of data) {
      if (!r.data?.e) { for (const m of JSON.stringify(r.data).match(RE) || []) used.add(m); continue; }
      const cid = r.path.split("/")[1]; const s = (stats[cid] ||= { ok: 0, fail: 0 });
      try {
        if (!(cid in keys)) { const w = vault[cid]?.w; keys[cid] = w ? await crypto.subtle.importKey("raw", new Uint8Array(await crypto.subtle.decrypt(RSA, priv, ub64(w))), { name: "AES-GCM" }, false, ["decrypt"]) : null; }
        if (!keys[cid]) { s.fail++; continue; }
        const u = ub64(r.data.e);
        const txt = td.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12), additionalData: te.encode(r.parent) }, keys[cid], u.slice(12)));
        for (const m of txt.match(RE) || []) used.add(m); s.ok++;
      } catch (_) { s.fail++; }
    }
  }
  await db.from("docs").upsert({ path: "agent/storage_check", parent: "agent", data: { at: Date.now(), stats, used: [...used] } });
  return new Response(JSON.stringify({ stats, used: used.size }), { headers: { "content-type": "application/json" } });
});
