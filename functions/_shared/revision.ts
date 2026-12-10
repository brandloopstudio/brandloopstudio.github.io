// Brandloop · Revisión de Luisa para clientes nuevos (bl-alta), compartida por bl-agent y bl-escucha.
// Mientras una marca está en alta (alta/<cid>.revision === true), lo que una función escribe para clients/<cid>
// queda en alta/<cid>/borrador (solo administración) con su ruta de destino; la marca no lo ve hasta que Luisa
// lo aprueba. Las lecturas ven primero el borrador, para que cada paso se arme sobre lo que ya se hizo.
// La ficha de la marca (clients/<cid>) se guarda como parche (`merge`), nunca entera.
export type Raw = {
  get(path: string): Promise<any | null>;
  put(path: string, data: unknown): Promise<void>;
  list(parent: string): Promise<{ path: string; data: any }[]>;
};
const parentOf = (p: string) => p.split("/").slice(0, -1).join("/");
export const cidDe = (path: string) => { const s = path.split("/"); return s[0] === "clients" && /^[a-z0-9-]{1,40}$/.test(s[1] || "") ? s[1] : ""; };
/** mismo nombre que usa bl-alta: clients/x/docs/strategy → alta/x/borrador/docs~strategy; la ficha → _marca~<paso> */
export const borradorDe = (path: string, paso: string) => { const cid = cidDe(path); return `alta/${cid}/borrador/${path === `clients/${cid}` ? "_marca~" + paso : path.slice(`clients/${cid}/`.length).replace(/\//g, "~")}`; };

export function crearRevision(raw: Raw, paso: string, ttlMs = 20_000, ahora = () => Date.now()) {
  const cache: Record<string, { v: any; t: number }> = {};
  async function altaDe(cid: string) {
    const c = cache[cid]; if (c && ahora() - c.t < ttlMs) return c.v;
    const v = await raw.get(`alta/${cid}`).catch(() => null);
    cache[cid] = { v, t: ahora() }; return v;
  }
  async function enRevision(path: string) { const cid = cidDe(path); return cid ? (await altaDe(cid))?.revision === true : false; }
  const esFicha = (path: string) => path === `clients/${cidDe(path)}`;
  return {
    altaDe, enRevision,
    async getDoc(path: string) {
      if (await enRevision(path)) {
        const b = await raw.get(borradorDe(path, paso));
        if (esFicha(path)) { const real = await raw.get(path); return real || b?.parche ? { ...(real || {}), ...(b?.parche || {}) } : null; }
        if (b && "doc" in b) return b.doc;
      }
      return raw.get(path);
    },
    async listCol(parent: string) {
      const filas = await raw.list(parent);
      const out = new Map<string, any>(filas.map((r) => [r.path.split("/").pop()!, { id: r.path.split("/").pop(), ...r.data }]));
      const cid = cidDe(parent + "/x");
      if (cid && await enRevision(parent + "/x")) {
        for (const r of await raw.list(`alta/${cid}/borrador`)) { const b = r.data; if (b?.destino && parentOf(b.destino) === parent && b.doc) { const id = b.destino.split("/").pop(); out.set(id, { id, ...b.doc }); } }
      }
      return [...out.values()];
    },
    async put(path: string, data: unknown) {
      if (await enRevision(path)) {
        if (esFicha(path)) throw new Error("La ficha de una marca en revisión se cambia con merge()");
        return raw.put(borradorDe(path, paso), { destino: path, paso, at: ahora(), doc: data });
      }
      return raw.put(path, data);
    },
    async merge(path: string, patch: Record<string, unknown>) {
      if (esFicha(path) && await enRevision(path)) {
        const b = (await raw.get(borradorDe(path, paso))) || {};
        return raw.put(borradorDe(path, paso), { destino: path, paso, at: ahora(), parche: { ...(b.parche || {}), ...patch } });
      }
      const cur = (await raw.get(path)) || {};
      return raw.put(path, { ...cur, ...patch }); // conserva el campo cifrado "e" tal cual
    },
    async hasRow(path: string) {
      if (await enRevision(path) && await raw.get(borradorDe(path, paso))) return true;
      return !!(await raw.get(path));
    },
  };
}
